"""Download an exact Required-verified main commit directly from GitHub (#516).

No Release, publication workflow, Git executable or repository credentials.
HTTPS and the immutable commit URL are the source trust boundary; the local
package digest protects staging integrity, not an independent signature.
"""
from dataclasses import dataclass
from copy import copy
import hashlib
import io
import json
from pathlib import Path
import shutil
import tempfile
import time
from urllib.error import HTTPError
from urllib.parse import urlsplit
from urllib.request import Request, HTTPRedirectHandler, build_opener, ProxyHandler
import zipfile

from updater import (Manifest, UpdateError, REPOSITORY, MAX_ARCHIVE, MAX_EXPANDED,
                     MAX_FILES, MAX_FILE, CHUNK, _hex, _path, _inventory, stage_package)

API = "https://api.github.com/repos/" + REPOSITORY
SOURCE = "https://codeload.github.com/" + REPOSITORY + "/zip/"
REQUIRED_WORKFLOW = ".github/workflows/pull-request-baseline.yml"
PACKAGE = "math-explorer.zip"
MANIFEST = "manifest.json"
MAX_JSON = 4 * 1024 * 1024


def _https_host(url):
    p = urlsplit(url)
    if (p.scheme != "https" or p.username is not None or p.password is not None
            or p.port not in (None, 443) or p.fragment):
        raise UpdateError("unsafe update URL")
    return p.hostname


class _Redirects(HTTPRedirectHandler):
    def __init__(self, allowed):
        super().__init__()
        self.allowed = allowed

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if _https_host(newurl) not in self.allowed:
            raise UpdateError("unexpected update redirect")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


class Transport:
    """Fixed endpoints; bounded response bytes and time checks per read."""
    def __init__(self):
        self.api = build_opener(ProxyHandler({}), _Redirects(set()))
        self.source = build_opener(ProxyHandler({}), _Redirects(set()))

    def _copy(self, opener, url, out, limit, deadline, hosts):
        if _https_host(url) not in hosts:
            raise UpdateError("unexpected update host")
        request = Request(url, headers={
            "User-Agent": "math-explorer-local-updater",
            "Accept-Encoding": "identity",
            "Accept": "application/vnd.github+json" if opener is self.api else "*/*",
        })
        end = time.monotonic() + deadline
        with opener.open(request, timeout=10) as response:
            if _https_host(response.geturl()) not in hosts or response.status != 200:
                raise UpdateError("unexpected update response")
            if response.headers.get("Content-Encoding", "identity").lower() != "identity":
                raise UpdateError("unexpected response encoding")
            declared = response.headers.get("Content-Length")
            if declared is not None and (not declared.isdecimal() or int(declared) > limit):
                raise UpdateError("update response too large")
            count = 0
            digest = hashlib.sha256()
            while True:
                if time.monotonic() > end:
                    raise UpdateError("update download deadline exceeded")
                block = response.read1(min(CHUNK, limit - count + 1))
                if not block:
                    break
                count += len(block)
                if count > limit:
                    raise UpdateError("update response too large")
                digest.update(block)
                out.write(block)
            if time.monotonic() > end:
                raise UpdateError("update download deadline exceeded")
            if declared is not None and count != int(declared):
                raise UpdateError("incomplete update response")
            return count, digest.hexdigest()

    def json(self, path, missing_ok=False):
        # Paths are assembled exclusively by the fixed resolver below.
        out = io.BytesIO()
        try:
            self._copy(self.api, API + path, out, MAX_JSON, 30, {"api.github.com"})
        except HTTPError as error:
            if missing_ok and error.code == 404:
                return None
            raise
        value = json.loads(out.getvalue())
        if not isinstance(value, dict):
            raise UpdateError("invalid GitHub API response")
        return value

    def archive(self, sha, out):
        if not _hex(sha, 40):
            raise UpdateError("invalid source commit")
        self._copy(self.source, SOURCE + sha, out, MAX_ARCHIVE, 300,
                   {"codeload.github.com"})


@dataclass(frozen=True)
class Candidate:
    status: str
    main: str
    reason: str = ""


def _main(transport):
    branch = transport.json("/branches/main")
    sha = branch.get("commit", {}).get("sha")
    if not _hex(sha, 40) or branch.get("name") != "main":
        raise UpdateError("invalid main response")
    return sha


def _ci_ok(transport, sha):
    path = ("/actions/workflows/pull-request-baseline.yml/runs"
            "?branch=main&event=push&head_sha=" + sha + "&per_page=100")
    result = transport.json(path)
    runs = result.get("workflow_runs")
    total = result.get("total_count")
    if not isinstance(runs, list) or type(total) is not int or total != len(runs):
        return False
    matching = [r for r in runs if
                r.get("head_sha") == sha and r.get("head_branch") == "main"
                and r.get("event") == "push"
                and r.get("path") == REQUIRED_WORKFLOW
                and r.get("repository", {}).get("full_name") == REPOSITORY
                and r.get("head_repository", {}).get("full_name") == REPOSITORY]
    if not matching or any(type(r.get("run_number")) is not int
                           or type(r.get("run_attempt")) is not int
                           or type(r.get("id")) is not int for r in matching):
        return False
    latest = max(matching, key=lambda r: (r["run_number"], r["run_attempt"]))
    if latest.get("status") != "completed" or latest.get("conclusion") != "success":
        return False
    # Explicitly require the actual Required job, not only the workflow's badge.
    jobs = transport.json("/actions/runs/%d/attempts/%d/jobs?per_page=100"
                          % (latest["id"], latest["run_attempt"]))
    items = jobs.get("jobs")
    if (not isinstance(items, list) or type(jobs.get("total_count")) is not int
            or jobs["total_count"] != len(items)):
        return False
    required = [j for j in items if j.get("name") == "required-checks"]
    return (len(required) == 1 and required[0].get("head_sha") == sha
            and required[0].get("status") == "completed"
            and required[0].get("conclusion") == "success")


def check_update(installed, transport=None):
    """None means an explicit first installation, not an update or downgrade."""
    if installed is not None and not _hex(installed, 40):
        raise UpdateError("invalid installed commit")
    t = transport if transport is not None else Transport()
    main = _main(t)
    if main == installed:
        return Candidate("current", main)
    if installed is not None:
        comparison = t.json("/compare/" + installed + "..." + main, missing_ok=True)
        if (not comparison or comparison.get("status") != "ahead"
                or comparison.get("merge_base_commit", {}).get("sha") != installed
                or comparison.get("base_commit", {}).get("sha") != installed):
            return Candidate("blocked", main, reason="not a forward update")
    if not _ci_ok(t, main):
        return Candidate("waiting", main, reason="main Required not verified")
    if _main(t) != main:
        return Candidate("waiting", main, reason="main changed during check")
    return Candidate("available", main)


def package_source(source, package, sha):
    """Select only the runtime files from GitHub's commit ZIP; never extract the repo."""
    if not _hex(sha, 40):
        raise UpdateError("invalid source commit")
    prefix = REPOSITORY.split("/")[-1] + "-" + sha + "/"
    with zipfile.ZipFile(source) as src, zipfile.ZipFile(package, "w", zipfile.ZIP_DEFLATED) as dst:
        entries = src.infolist()
        if len(entries) > MAX_FILES:
            raise UpdateError("too many source entries")
        total = 0
        seen = set()
        for info in entries:
            if info.filename != info.orig_filename or not info.filename.startswith(prefix):
                raise UpdateError("source archive does not match selected commit")
            name = info.filename[len(prefix):]
            if info.is_dir() or not (name.startswith("dist/") or name == "scripts/server.py"):
                continue
            member = copy(info)
            member.filename = member.orig_filename = name
            _path(member)
            total += info.file_size
            if (name in seen or info.file_size > MAX_FILE or total > MAX_EXPANDED):
                raise UpdateError("duplicate or oversized source entry")
            seen.add(name)
            with src.open(info) as a, dst.open(name, "w") as b:
                shutil.copyfileobj(a, b, CHUNK)
    with zipfile.ZipFile(package) as archive:
        _inventory(archive)
    size = package.stat().st_size
    with package.open("rb") as stream:
        digest = hashlib.file_digest(stream, "sha256").hexdigest()
    manifest = Manifest(sha, size, digest)
    manifest.validate()
    return manifest


def download_package(installed, candidate, folder, transport=None):
    """Download the selected source and build a local staging package."""
    t = transport if transport is not None else Transport()
    if candidate.status != "available" or check_update(installed, t) != candidate:
        raise UpdateError("selected main is no longer available")
    folder = Path(folder)
    folder.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="source-", dir=folder) as tmp:
        source = Path(tmp) / "source.zip"
        package = Path(tmp) / PACKAGE
        with source.open("xb") as out:
            t.archive(candidate.main, out)
        manifest = package_source(source, package, candidate.main)
        if check_update(installed, t) != candidate:
            raise UpdateError("main changed during download")
        data = dict(schema=1, repository=REPOSITORY, commit=manifest.commit,
                    size=manifest.size, sha256=manifest.sha256)
        if (folder / PACKAGE).exists() or (folder / MANIFEST).exists():
            raise UpdateError("package destination is not empty")
        package.rename(folder / PACKAGE)
        (folder / MANIFEST).write_text(json.dumps(data), encoding="utf-8")
        return manifest


def download_update(installed, candidate, staging_root, transport=None):
    """Stage an exact checked commit without modifying the active version."""
    root = Path(staging_root)
    root.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="download-", dir=root) as tmp:
        folder = Path(tmp)
        manifest = download_package(installed, candidate, folder, transport)
        return stage_package(folder / PACKAGE, manifest, candidate.main, root), manifest
