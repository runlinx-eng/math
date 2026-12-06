"""Generate an unpublished local-update ZIP and manifest from an exact Git SHA."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import zipfile

from updater import (CHUNK, MAX_ARCHIVE, MAX_EXPANDED, MAX_FILES, MAX_FILE,
                     REPOSITORY, UpdateError, _hex, _inventory, Manifest,
                     stage_package)
from updater_remote import MANIFEST, PACKAGE


def git(repo, *args):
    return subprocess.check_output(["git", "-C", str(repo), *args], timeout=180)


def build(repo, sha, output):
    if not _hex(sha, 40) or git(repo, "rev-parse", sha + "^{commit}").decode().strip() != sha:
        raise UpdateError("build requires an exact commit SHA")
    output = Path(output).absolute()
    if output.exists():
        raise UpdateError("output directory already exists")
    output.parent.mkdir(parents=True, exist_ok=True)
    raw_tree = git(repo, "ls-tree", "-r", "-z", "--full-tree", sha, "--",
                   "dist", "scripts/server.py")
    expected = set()
    for entry in raw_tree.split(b"\0"):
        if not entry:
            continue
        head, name = entry.split(b"\t", 1)
        mode, kind, _ = head.split()
        if kind != b"blob" or mode not in (b"100644", b"100755"):
            raise UpdateError("non-regular tracked release file")
        expected.add(name.decode("utf-8"))
    if len(expected) > MAX_FILES:
        raise UpdateError("too many release files")
    with tempfile.TemporaryDirectory(prefix="math-release-", dir=output.parent) as tmp:
        work = Path(tmp)
        raw = work / "git.zip"
        subprocess.run(["git", "-C", str(repo), "archive", "--format=zip",
                        "--output=" + str(raw), sha, "--", "dist", "scripts/server.py"],
                       check=True, timeout=180)
        result = work / "candidate"
        result.mkdir()
        package = result / PACKAGE
        with zipfile.ZipFile(raw) as src, zipfile.ZipFile(package, "w", zipfile.ZIP_DEFLATED) as dst:
            names = set()
            total = 0
            for info in src.infolist():
                if info.is_dir():
                    continue
                name = info.filename
                total += info.file_size
                if (name not in expected or name in names or info.file_size > MAX_FILE
                        or total > MAX_EXPANDED):
                    raise UpdateError("unexpected or oversized tracked release file")
                names.add(name)
                with src.open(info) as a, dst.open(name, "w") as b:
                    shutil.copyfileobj(a, b, CHUNK)
            if names != expected:
                raise UpdateError("git archive omits tracked release files")
        with zipfile.ZipFile(package) as z:
            _inventory(z)
        size = package.stat().st_size
        if not 0 < size <= MAX_ARCHIVE:
            raise UpdateError("release package exceeds limit")
        digest = hashlib.sha256()
        with package.open("rb") as f:
            while block := f.read(CHUNK):
                digest.update(block)
        data = dict(schema=1, repository=REPOSITORY, commit=sha, size=size,
                    sha256=digest.hexdigest())
        (result / MANIFEST).write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
        # A real unpack smoke verifies every member CRC and the same staging contract.
        stage_package(package, Manifest.parse(data), sha, work / "stage")
        if output.exists():
            raise UpdateError("output directory already exists")
        result.rename(output)
        return data


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", type=Path, default=Path.cwd())
    parser.add_argument("--commit", required=True)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    print(json.dumps(build(args.repo, args.commit, args.output), indent=2))
