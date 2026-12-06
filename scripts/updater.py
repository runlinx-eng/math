"""Local updater staging primitives (issue #516). No network or activation.

Only a trusted release resolver may supply the verified SHA and manifest.
This module never edits a running installation or a browser profile.
"""
from dataclasses import dataclass
import hashlib
from pathlib import Path
import re
import shutil
import stat
import tempfile
import unicodedata
import zipfile

REPOSITORY = "runlinx-eng/math"
MAX_ARCHIVE = 256 * 1024 * 1024
MAX_EXPANDED = 1024 * 1024 * 1024
MAX_FILES = 30000
MAX_FILE = 128 * 1024 * 1024
CHUNK = 1024 * 1024
REQUIRED = {"dist/index.html", "dist/space.js", "dist/storage.js",
            "dist/sw.js", "dist/v2.html", "scripts/server.py"}


class UpdateError(ValueError):
    pass


def _hex(value, length):
    return isinstance(value, str) and re.fullmatch(r"[0-9a-f]{%d}" % length, value) is not None


@dataclass(frozen=True)
class Manifest:
    commit: str
    size: int
    sha256: str

    @classmethod
    def parse(cls, data):
        if (not isinstance(data, dict)
                or set(data) != {"schema", "repository", "commit", "size", "sha256"}
                or type(data["schema"]) is not int or data["schema"] != 1
                or data["repository"] != REPOSITORY):
            raise UpdateError("invalid manifest schema or repository")
        result = cls(data["commit"], data["size"], data["sha256"])
        result.validate()
        return result

    def validate(self):
        if (not _hex(self.commit, 40) or not _hex(self.sha256, 64)
                or type(self.size) is not int or not 0 < self.size <= MAX_ARCHIVE):
            raise UpdateError("invalid manifest commit, digest or size")


def version_status(installed, main, verified, manifest=None):
    """Compare exact SHA identities; verified is an external trust decision."""
    if not _hex(installed, 40) or not _hex(main, 40):
        raise UpdateError("invalid installed or main commit")
    if installed == main:
        return "current"
    if verified != main or manifest is None:
        return "waiting"
    manifest.validate()
    return "available" if manifest.commit == main else "waiting"


def _path(info):
    name = info.orig_filename
    parts = name.split("/")
    mode = stat.S_IFMT(info.external_attr >> 16)
    if (info.filename != name or info.is_dir() or info.external_attr & 0x10
            or mode not in (0, stat.S_IFREG) or info.flag_bits & 1
            or not (name == "scripts/server.py" or name.startswith("dist/"))):
        raise UpdateError("unexpected archive entry")
    for part in parts:
        base = unicodedata.normalize("NFKC", part.split(".")[0]).upper()
        if (not part or part in (".", "..") or part.endswith((" ", "."))
                or any(c in '\\:<>\"|?*' or ord(c) < 32 or ord(c) == 127 for c in part)
                or base in {"CON", "PRN", "AUX", "NUL", "CONIN$", "CONOUT$"}
                or re.fullmatch(r"(?:COM|LPT)[0-9]", base)):
            raise UpdateError("unsafe archive path")
    return parts


def _inventory(archive):
    entries = archive.infolist()
    if len(entries) > MAX_FILES:
        raise UpdateError("too many archive entries")
    # Check case/Unicode collisions at every path component, including parents.
    files, dirs, names, original = set(), set(), {}, set()
    total = 0
    for info in entries:
        parts = _path(info)
        total += info.file_size
        if info.file_size > MAX_FILE or total > MAX_EXPANDED:
            raise UpdateError("expanded size limit exceeded")
        for i in range(1, len(parts) + 1):
            raw = "/".join(parts[:i])
            key = unicodedata.normalize("NFD", raw.casefold())
            if names.setdefault(key, raw) != raw or key in files:
                raise UpdateError("duplicate or colliding archive path")
            if i == len(parts):
                if key in dirs:
                    raise UpdateError("file/directory collision")
                files.add(key)
                original.add(raw)
            else:
                dirs.add(key)
    if not REQUIRED <= original:
        raise UpdateError("missing required application files")
    return entries


def stage_package(source, manifest, expected_commit, staging_root):
    """Copy, verify and extract a ZIP into a fresh private directory.

    Caller owns the returned directory; nothing is installed or executed.
    staging_root must be a trusted, dedicated local directory.
    """
    manifest.validate()
    if manifest.commit != expected_commit or not _hex(expected_commit, 40):
        raise UpdateError("package commit does not match selected release")
    root = Path(staging_root)
    root.mkdir(parents=True, exist_ok=True)
    work = Path(tempfile.mkdtemp(prefix="update-", dir=root))
    try:
        copied = work / "package.zip"
        digest = hashlib.sha256()
        count = 0
        with Path(source).open("rb") as src, copied.open("xb") as dst:
            while block := src.read(CHUNK):
                count += len(block)
                if count > manifest.size:
                    raise UpdateError("archive exceeds declared size")
                digest.update(block)
                dst.write(block)
        if count != manifest.size or digest.hexdigest() != manifest.sha256:
            raise UpdateError("archive size or digest mismatch")
        payload = work / "payload"
        payload.mkdir()
        with zipfile.ZipFile(copied) as archive:
            entries = _inventory(archive)
            for info in entries:
                dest = payload.joinpath(*_path(info))
                dest.parent.mkdir(parents=True, exist_ok=True)
                count = 0
                with archive.open(info) as src, dest.open("xb") as dst:
                    while block := src.read(CHUNK):
                        count += len(block)
                        if count > info.file_size:
                            raise UpdateError("entry exceeds declared size")
                        dst.write(block)
                if count != info.file_size:
                    raise UpdateError("entry size mismatch")
        copied.unlink()
        return payload
    except BaseException:
        shutil.rmtree(work)
        raise
