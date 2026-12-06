"""Managed local installation and supervisor candidate (#516).

Trusted controller only. No browser endpoint, network download or production
launcher calls this module yet. Keep the supervisor outside version payloads.
"""
from dataclasses import asdict, dataclass
import http.client
import json
import os
from pathlib import Path
import re
import stat
import subprocess
import sys
import tempfile
import time
import uuid

from updater import REQUIRED, UpdateError, _hex


APP = "local-math-explorer"
CHILD = Path(__file__).resolve().with_name("updater_child.py")
STATE_LIMIT = 8192


@dataclass(frozen=True)
class Version:
    commit: str
    slot: str

    def validate(self):
        if (not _hex(self.commit, 40) or not isinstance(self.slot, str)
                or re.fullmatch(self.commit + r"-[0-9a-f]{32}", self.slot) is None):
            raise UpdateError("invalid installed version identity")


def _record(raw):
    if raw is None:
        return None
    if not isinstance(raw, dict) or set(raw) != {"commit", "slot"}:
        raise UpdateError("invalid installed version record")
    record = Version(**raw)
    record.validate()
    return record


def _root(path):
    path = Path(path)
    if path.is_symlink():
        raise UpdateError("installation root must not be a symlink")
    root = path.resolve()
    if any((p / ".git").exists() or (p / ".git").is_symlink()
           for p in (root, *root.parents)):
        raise UpdateError("managed installation must be outside Git worktrees")
    return root


def _plain_dir(path):
    if path.is_symlink() or not path.is_dir():
        raise UpdateError("expected managed directory")
    return path


def _plain_file(path):
    if path.is_symlink() or not path.is_file():
        raise UpdateError("expected managed file")
    return path


def _state(active, previous):
    for v in (active, previous):
        if v is not None:
            v.validate()
    if (active is None and previous is not None
            or active is not None and active == previous):
        raise UpdateError("invalid active/previous state")
    return dict(schema=1, active=asdict(active) if active else None,
                previous=asdict(previous) if previous else None)


def _atomic_json(root, data):
    fd, filename = tempfile.mkstemp(prefix=".state-", dir=root)
    temp = Path(filename)
    try:
        with os.fdopen(fd, "wb") as out:
            out.write((json.dumps(data, sort_keys=True) + "\n").encode())
            out.flush()
            os.fsync(out.fileno())
        # Single state pointer; no replacement of files in the running payload.
        os.replace(temp, root / "state.json")
    except BaseException:
        temp.unlink(missing_ok=True)
        raise
    # Best effort directory flush on POSIX; atomic rename is not a guarantee
    # against arbitrary filesystem or power-loss failures on all platforms.
    if os.name == "posix":
        try:
            dfd = os.open(root, os.O_RDONLY | getattr(os, "O_DIRECTORY", 0))
            try:
                os.fsync(dfd)
            finally:
                os.close(dfd)
        except OSError:
            pass


class Install:
    """One dedicated root, one process lock, immutable-by-convention slots."""
    @classmethod
    def create(cls, path):
        root = _root(path)
        root.mkdir(parents=True, exist_ok=True)
        if any(root.iterdir()):
            raise UpdateError("initialization requires an empty dedicated directory")
        (root / "versions").mkdir()
        (root / "staging").mkdir()
        (root / "controller.lock").write_bytes(b"\0")
        _atomic_json(root, _state(None, None))
        return cls(root)

    def __init__(self, path):
        self.root = _root(path)
        self.versions = self.root / "versions"
        self.staging = self.root / "staging"
        self.lock = None

    def __enter__(self):
        if self.lock is not None:
            raise UpdateError("installation already locked by this controller")
        _plain_dir(self.versions)
        _plain_dir(self.staging)
        _plain_file(self.root / "state.json")
        lock = _plain_file(self.root / "controller.lock").open("r+b")
        try:
            if os.name == "nt":
                import msvcrt
                msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
            else:
                import fcntl
                fcntl.flock(lock.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError as exc:
            lock.close()
            raise UpdateError("another controller owns this installation") from exc
        self.lock = lock
        try:
            self.read()
        except BaseException:
            self.__exit__(None, None, None)
            raise
        return self

    def __exit__(self, *args):
        if self.lock is not None:
            self.lock.close()
            self.lock = None

    def _locked(self):
        if self.lock is None:
            raise UpdateError("installation lock required")

    def read(self):
        self._locked()
        with _plain_file(self.root / "state.json").open("rb") as f:
            raw = f.read(STATE_LIMIT + 1)
        if len(raw) > STATE_LIMIT:
            raise UpdateError("installed state exceeds limit")
        try:
            data = json.loads(raw)
        except (ValueError, UnicodeError) as exc:
            raise UpdateError("invalid installed state") from exc
        if (not isinstance(data, dict)
                or set(data) != {"schema", "active", "previous"}
                or type(data["schema"]) is not int or data["schema"] != 1):
            raise UpdateError("invalid installed state schema")
        active, previous = _record(data["active"]), _record(data["previous"])
        _state(active, previous)
        return active, previous

    def save(self, active, previous):
        self._locked()
        _atomic_json(self.root, _state(active, previous))

    def path(self, record):
        self._locked()
        record.validate()
        root = _plain_dir(_plain_dir(self.versions) / record.slot)
        _plain_dir(root / "dist")
        _plain_dir(root / "scripts")
        for name in REQUIRED:
            _plain_file(root / name)
        return root

    def adopt(self, payload, manifest):
        """Move a trusted, verified staging result into a new unique slot.

        Caller must bind the Manifest to the result of stage_package/download_update.
        This is not a public input API or independent signature verification.
        """
        self._locked()
        manifest.validate()
        staging = _plain_dir(self.staging)
        path = Path(payload)
        if (path.name != "payload" or not path.parent.name.startswith("update-")
                or path.parent.parent.resolve() != staging
                or path.parent.is_symlink() or path.is_symlink()):
            raise UpdateError("only owned staged payloads can be adopted")
        path = _plain_dir(path).resolve()
        # Staging rejects these already; fail closed if it was modified locally.
        for item in path.rglob("*"):
            mode = item.lstat().st_mode
            if (not (stat.S_ISDIR(mode) or stat.S_ISREG(mode))
                    or item.is_symlink()):
                raise UpdateError("unexpected staged file type")
        for name in REQUIRED:
            _plain_file(path / name)
        record = Version(manifest.commit, manifest.commit + "-" + uuid.uuid4().hex)
        dest = _plain_dir(self.versions) / record.slot
        if dest.exists():
            raise UpdateError("version slot already exists")
        path.rename(dest)
        # The old directory and state are never touched by adoption.
        return record


class Supervisor:
    """Own only our child process, switch after exact-root/child health verification."""
    def __init__(self, install, port=43827, startup_timeout=12):
        if type(port) is not int or not 1 <= port <= 65535:
            raise UpdateError("invalid local port")
        self.install = install
        self.port = port
        self.startup_timeout = startup_timeout
        self.child = None
        self.running = None
        self._log = None
        self.last_child_log = ""

    def __enter__(self):
        return self

    def __exit__(self, *args):
        self.stop()

    def _launch(self, record):
        if self.child is not None:
            raise UpdateError("controller already owns a child")
        root = self.install.path(record)
        # Only the child binds the listener. A timed-out connection to an
        # unused port (observed on Windows) is not a valid availability test.
        probe = uuid.uuid4().hex
        self.last_child_log = ""
        self._log = tempfile.TemporaryFile(mode="w+b")
        try:
            self.child = subprocess.Popen(
                [sys.executable, "-I", "-u", "-X", "utf8", str(CHILD),
                 str(root / "scripts/server.py"), str(self.port), probe],
                cwd=root, stdin=subprocess.PIPE, stdout=self._log,
                stderr=subprocess.STDOUT, close_fds=True)
            end = time.monotonic() + self.startup_timeout
            last_error = "no response"
            while time.monotonic() < end:
                if self.child.poll() is not None:
                    raise UpdateError("candidate server exited (code %s)" % self.child.returncode)
                # Direct numeric loopback HTTP; no proxy, redirects or
                # inference from another process's ordinary /health response.
                conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=0.5)
                try:
                    conn.request("GET", "/health", headers={
                        "Connection": "close", "X-Math-Managed-Probe": probe})
                    response = conn.getresponse()
                    if (response.status != 200
                            or response.getheader("X-Math-Managed-Child") != probe):
                        raise UpdateError("listener is not the newly started child")
                    raw = response.read(STATE_LIMIT + 1)
                    data = json.loads(raw)
                    if (len(raw) > STATE_LIMIT or not isinstance(data, dict)
                            or data.get("app") != APP or data.get("version") != 1
                            or data.get("project_root") != str(root)):
                        raise UpdateError("health check belongs to another server")
                    if self.child.poll() is not None:
                        raise UpdateError("candidate server exited")
                    self.running = record
                    return
                except (OSError, http.client.HTTPException) as exc:
                    last_error = "%s: %s" % (type(exc).__name__, exc)
                finally:
                    conn.close()
                time.sleep(0.05)
            raise UpdateError("candidate server did not become healthy; last probe: " + last_error)
        except BaseException as exc:
            self.stop()
            if isinstance(exc, Exception):
                raise UpdateError("%s; child log: %s" %
                                  (exc, self.last_child_log or "(empty)")) from exc
            raise

    def stop(self):
        child = self.child
        if child is not None:
            # Closing the watchdog pipe also makes a child exit if the parent dies.
            if child.stdin is not None:
                child.stdin.close()
            try:
                child.wait(timeout=4)
            except subprocess.TimeoutExpired:
                child.terminate()
                try:
                    child.wait(timeout=3)
                except subprocess.TimeoutExpired:
                    child.kill()
                    child.wait(timeout=3)
            self.child = None
            self.running = None
        if self._log is not None:
            try:
                size = self._log.seek(0, os.SEEK_END)
                self._log.seek(max(0, size - 4096))
                self.last_child_log = self._log.read(4096).decode("utf-8", errors="replace")
            finally:
                self._log.close()
                self._log = None

    def start(self):
        active, previous = self.install.read()
        if active is None:
            raise UpdateError("no activated version")
        if self.child is not None:
            raise UpdateError("controller already started")
        try:
            self._launch(active)
            return active
        except Exception as failure:
            if previous is None:
                raise
            try:
                self._launch(previous)
                # The broken slot is retained for diagnosis, not offered as rollback.
                self.install.save(previous, None)
                return previous
            except Exception:
                self.stop()
                raise UpdateError("active version and startup recovery failed") from failure

    def activate(self, candidate):
        """Initial activation or switch. The caller must serialize requests."""
        active, previous = self.install.read()
        if self.running != active or (active is not None and self.child is None):
            raise UpdateError("active version not running under this controller")
        self.install.path(candidate)
        if candidate == active:
            if self.child.poll() is not None:
                raise UpdateError("active child is no longer running")
            return active
        # If stopping our own child fails, no new server is launched.
        self.stop()
        try:
            self._launch(candidate)
            self.install.save(candidate, active)
            return candidate
        except Exception as failure:
            self.stop()
            if active is not None:
                try:
                    self._launch(active)
                except Exception as recovery:
                    raise UpdateError("update failed and previous server could not restart") from recovery
            # The pointer is unchanged when launch or the atomic write fails.
            raise UpdateError("update failed; previous state retained") from failure

    def rollback(self):
        _, previous = self.install.read()
        if previous is None:
            raise UpdateError("no previous version to restore")
        return self.activate(previous)
