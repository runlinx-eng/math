#!/usr/bin/env python3
"""Local tutor A0: hardware probe and optional public-model metadata lock.

No model weights, learner records, packages, servers or product files are read
or written. Default mode is offline. Only --resolve-models makes HTTPS GETs.
"""
import argparse
import csv
import ctypes
from datetime import datetime, timezone
import importlib.metadata
import io
import json
import os
from pathlib import Path
import platform
import re
import shutil
import struct
import subprocess
import sys
import urllib.request

BASE = "Qwen/Qwen3.5-4B"
ADAPTER = "IITM-2026T3-DSAI-GROUP2/qwen3.5-4b-socratic-tutor"
MIB = 1024 ** 2
GIB = 1024 ** 3
PACKAGES = ("torch", "transformers", "accelerate", "peft", "bitsandbytes", "huggingface-hub", "safetensors")
MAX_METADATA = 2 * MIB
SHA40 = re.compile(r"[0-9a-f]{40}")
SHA64 = re.compile(r"[0-9a-f]{64}")


def now():
    return datetime.now(timezone.utc).isoformat()


def memory_total_mib():
    if os.name == "nt":
        class MemoryStatus(ctypes.Structure):
            _fields_ = [("length", ctypes.c_ulong), ("load", ctypes.c_ulong)] + [
                (name, ctypes.c_ulonglong) for name in (
                    "total_phys", "avail_phys", "total_page", "avail_page",
                    "total_virtual", "avail_virtual", "avail_extended_virtual")]
        status = MemoryStatus()
        status.length = ctypes.sizeof(status)
        if ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(status)):
            return status.total_phys // MIB
        return None
    try:
        return os.sysconf("SC_PHYS_PAGES") * os.sysconf("SC_PAGE_SIZE") // MIB
    except (AttributeError, ValueError, OSError):
        return None


def free_disk_mib(path):
    path = Path(path).expanduser().absolute()
    while not path.exists() and path.parent != path:
        path = path.parent
    return shutil.disk_usage(path).free // MIB


def positive_integer(value):
    return int(value) if re.fullmatch(r"[0-9]+", value) else None


def parse_gpu_csv(output, with_capability=True):
    devices = []
    for row in csv.reader(io.StringIO(output), skipinitialspace=True):
        row = [field.strip() for field in row]
        if not row or not any(row):
            continue
        if len(row) != (5 if with_capability else 4):
            raise ValueError("Unexpected nvidia-smi CSV fields")
        name, driver = row[:2]
        cap = row[2] if with_capability else None
        if cap is not None and not re.fullmatch(r"[0-9]+\.[0-9]+", cap):
            cap = None
        total, free = map(positive_integer, row[-2:])
        devices.append({"name": name, "driver": driver, "computeCapability": cap,
                        "totalMiB": total, "freeMiB": free})
    return devices


def gpu_probe():
    executable = shutil.which("nvidia-smi")
    if not executable:
        return {"status": "nvidia-smi-not-found", "devices": []}
    # Some drivers do not recognize compute_cap; retry without that column.
    for with_capability in (True, False):
        fields = "name,driver_version," + ("compute_cap," if with_capability else "") + "memory.total,memory.free"
        try:
            result = subprocess.run([executable, "--query-gpu=" + fields, "--format=csv,noheader,nounits"],
                                    capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=10)
            if result.returncode == 0:
                devices = parse_gpu_csv(result.stdout, with_capability)
                return {"status": "ok" if devices else "no-gpus", "devices": devices}
        except subprocess.TimeoutExpired:
            return {"status": "nvidia-smi-timeout", "devices": []}
        except (OSError, ValueError):
            return {"status": "nvidia-smi-unreadable", "devices": []}
    return {"status": "nvidia-smi-query-failed", "devices": []}


def installed_packages():
    packages = {}
    for name in PACKAGES:
        try:
            packages[name] = importlib.metadata.version(name)
        except importlib.metadata.PackageNotFoundError:
            packages[name] = None
    return packages


def capability_ok(value):
    if not value:
        return False
    return tuple(map(int, value.split("."))) >= (7, 5)


def assess(report):
    """Conservative pilot thresholds, not measured model requirements."""
    blockers = []
    if report["platform"]["system"] != "Windows" or report["platform"]["bits"] != 64 or report["platform"]["machine"].lower() not in ("amd64", "x86_64"):
        blockers.append("target-windows-x64-not-confirmed")
    if tuple(report["pythonVersion"][:2]) < (3, 10):
        blockers.append("python-3.10-or-newer-needed")
    if report["ramTotalMiB"] is None or report["ramTotalMiB"] < 24 * 1024:
        blockers.append("ram-below-24-gib-or-unknown")
    if report["cacheVolumeFreeMiB"] < 25 * 1024:
        blockers.append("cache-volume-below-25-gib-free")
    eligible = [i for i, gpu in enumerate(report["gpu"]["devices"])
                if capability_ok(gpu["computeCapability"]) and (gpu["totalMiB"] or 0) >= 7 * 1024
                and (gpu["freeMiB"] or 0) >= 5 * 1024]
    if not eligible:
        blockers.append("no-gpu-meets-pilot-compute-and-memory-thresholds")
    return {"status": "ready-to-attempt" if not blockers else "needs-attention",
            "blockers": blockers, "eligibleGpuIndices": eligible, "inferenceVerified": False}


def probe(cache_dir):
    report = {"schema": "math-local-tutor-a0-hardware/1", "timeUtc": now(),
              "platform": {"system": platform.system(), "release": platform.release(),
                           "machine": platform.machine(), "bits": struct.calcsize("P") * 8},
              "pythonVersion": list(sys.version_info[:3]), "ramTotalMiB": memory_total_mib(),
              "cacheVolumeFreeMiB": free_disk_mib(cache_dir), "gpu": gpu_probe(),
              "installedPackages": installed_packages()}
    report["assessment"] = assess(report)
    return report


def public_json(url):
    # All URLs are assembled from the two fixed public model IDs and verified SHA.
    request = urllib.request.Request(url, headers={"User-Agent": "math-local-tutor-a0/1", "Accept": "application/json"})
    with urllib.request.urlopen(request, timeout=20) as response:
        raw = response.read(MAX_METADATA + 1)
    if len(raw) > MAX_METADATA:
        raise ValueError("Metadata size limit exceeded")
    return json.loads(raw)


def weight_entry(sibling):
    name = sibling["rfilename"]
    lfs = sibling.get("lfs") or {}
    digest = lfs.get("sha256") or lfs.get("oid")
    digest = digest.removeprefix("sha256:") if isinstance(digest, str) else None
    size = sibling.get("size", lfs.get("size"))
    return {"name": name, "bytes": size if isinstance(size, int) and size >= 0 else None,
            "sha256": digest if digest and SHA64.fullmatch(digest) else None}


def locked_model(repo, info):
    revision = info.get("sha")
    if not isinstance(revision, str) or not SHA40.fullmatch(revision):
        raise ValueError("Full model revision unavailable: " + repo)
    if info.get("id", info.get("modelId")) != repo:
        raise ValueError("Unexpected model identity: " + repo)
    card = info.get("cardData") or {}
    license_name = card.get("license") if isinstance(card.get("license"), str) else None
    weights = [weight_entry(s) for s in info.get("siblings", []) if str(s.get("rfilename", "")).endswith(".safetensors") and "/" not in s["rfilename"]]
    if not weights:
        raise ValueError("No top-level safetensors manifest: " + repo)
    return {"id": repo, "revision": revision, "license": license_name, "weights": weights}


def resolve_models(fetch=public_json):
    base = locked_model(BASE, fetch("https://huggingface.co/api/models/" + BASE + "?blobs=true"))
    adapter = locked_model(ADAPTER, fetch("https://huggingface.co/api/models/" + ADAPTER + "?blobs=true"))
    config = fetch("https://huggingface.co/" + ADAPTER + "/raw/" + adapter["revision"] + "/adapter_config.json")
    if config.get("base_model_name_or_path") != BASE or config.get("peft_type") != "LORA" or config.get("task_type") != "CAUSAL_LM":
        raise ValueError("Adapter configuration differs from expected Qwen causal LM LoRA; review manually")
    if not any(w["name"] == "adapter_model.safetensors" for w in adapter["weights"]):
        raise ValueError("Expected adapter weight not found")
    return {"schema": "math-local-tutor-a0-model-lock/1", "timeUtc": now(), "base": base, "adapter": adapter,
            "adapterConfig": {"base_model_name_or_path": config["base_model_name_or_path"], "peft_type": config["peft_type"],
                              "task_type": config["task_type"], "r": config.get("r"), "lora_alpha": config.get("lora_alpha"),
                              "target_modules": config.get("target_modules")},
            "licenseReviewRequired": True, "weightsDownloaded": False, "inferenceVerified": False}


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache-dir", default=".", help="Intended model cache volume (default: current directory). No directory is created.")
    parser.add_argument("--resolve-models", action="store_true", help="Fetch only public metadata and exact revision IDs, no weights.")
    args = parser.parse_args(argv)
    try:
        result = resolve_models() if args.resolve_models else probe(args.cache_dir)
        print(json.dumps(result, ensure_ascii=True, indent=2))
        return 0 if args.resolve_models or result["assessment"]["status"] == "ready-to-attempt" else 2
    except Exception as exc:
        # Do not expose local user paths, environment secrets, or tracebacks in a shareable report.
        print(json.dumps({"schema": "math-local-tutor-a0-error/1", "errorType": type(exc).__name__,
                          "mode": "model-metadata" if args.resolve_models else "hardware", "inferenceVerified": False}, indent=2))
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
