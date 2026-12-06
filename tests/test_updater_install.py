import hashlib
import json
from pathlib import Path
import socket
import sys
import tempfile
import unittest
from unittest.mock import patch
from urllib.request import ProxyHandler, build_opener
import zipfile

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import updater as u
from updater_install import Install, Supervisor, Version

SERVER = (Path(__file__).resolve().parents[1] / "scripts/server.py").read_bytes()
OLD, NEW, BAD = "a" * 40, "b" * 40, "c" * 40


def free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


class ManagedInstallTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.install = Install.create(self.root / "managed")

    def stage(self, install, sha, content, server=SERVER):
        zip_path = self.root / (sha + ".zip")
        with zipfile.ZipFile(zip_path, "w") as z:
            for name in u.REQUIRED:
                z.writestr(name, server if name == "scripts/server.py" else content)
            z.writestr("dist/marker.txt", content)
        raw = zip_path.read_bytes()
        manifest = u.Manifest(sha, len(raw), hashlib.sha256(raw).hexdigest())
        path = u.stage_package(zip_path, manifest, sha, install.staging)
        return install.adopt(path, manifest)

    def fetch(self, s, path):
        opener = build_opener(ProxyHandler({}))
        with opener.open("http://127.0.0.1:%d/%s" % (s.port, path), timeout=3) as r:
            return r.read()

    def test_dedicated_root_only(self):
        repo = self.root / "repo"
        repo.mkdir()
        (repo / ".git").mkdir()
        (repo / "sentinel").write_text("untouched")
        with self.assertRaises(u.UpdateError):
            Install.create(repo / "runtime")
        with self.assertRaises(u.UpdateError):
            Install.create(self.install.root)
        self.assertEqual((repo / "sentinel").read_text(), "untouched")
        self.assertFalse((repo / "runtime").exists())

    def test_lock_and_invalid_state(self):
        with self.install as i:
            self.assertEqual(i.read(), (None, None))
            with self.assertRaises(u.UpdateError):
                with Install(i.root):
                    self.fail("second controller acquired lock")
            with self.assertRaises(u.UpdateError):
                i.save(Version(OLD, "../../escape"), None)
            self.assertEqual(i.read(), (None, None))
        with Install(self.install.root) as i:
            self.assertEqual(i.read(), (None, None))
        (self.install.root / "state.json").write_text('{"schema":1}')
        with self.assertRaises(u.UpdateError):
            with Install(self.install.root):
                self.fail("corrupted state accepted")

    def test_adoption_never_moves_external_payload(self):
        path = self.root / "update-external" / "payload"
        path.mkdir(parents=True)
        (path / "sentinel").write_text("outside")
        with self.install as i:
            with self.assertRaises(u.UpdateError):
                i.adopt(path, u.Manifest(OLD, 1, "a" * 64))
            self.assertEqual(i.read(), (None, None))
        self.assertEqual((path / "sentinel").read_text(), "outside")

    def test_real_server_switch_and_manual_rollback_same_origin(self):
        with self.install as i, Supervisor(i, free_port()) as s:
            old = self.stage(i, OLD, b"old")
            new = self.stage(i, NEW, b"new")
            s.activate(old)
            self.assertEqual(self.fetch(s, "marker.txt"), b"old")
            self.assertEqual(i.read(), (old, None))
            s.activate(new)
            self.assertEqual(self.fetch(s, "marker.txt"), b"new")
            health = json.loads(self.fetch(s, "health"))
            self.assertEqual(health["project_root"], str(i.path(new)))
            self.assertEqual(i.read(), (new, old))
            self.assertEqual((i.path(old) / "dist/marker.txt").read_bytes(), b"old")
            s.rollback()
            self.assertEqual(self.fetch(s, "marker.txt"), b"old")
            self.assertEqual(i.read(), (old, new))
        with Install(self.install.root) as i, Supervisor(i, free_port()) as s:
            self.assertEqual(s.start().commit, OLD)
            self.assertEqual(self.fetch(s, "marker.txt"), b"old")

    def test_bad_candidate_restarts_previous_without_pointer_change(self):
        with self.install as i, Supervisor(i, free_port()) as s:
            old = self.stage(i, OLD, b"old")
            bad = self.stage(i, BAD, b"bad", server=b"raise SystemExit(7)\n")
            s.activate(old)
            with self.assertRaisesRegex(u.UpdateError, "previous state retained"):
                s.activate(bad)
            self.assertEqual(i.read(), (old, None))
            self.assertEqual(s.running, old)
            self.assertEqual(self.fetch(s, "marker.txt"), b"old")

    def test_pointer_write_failure_recovers_old(self):
        with self.install as i, Supervisor(i, free_port()) as s:
            old = self.stage(i, OLD, b"old")
            new = self.stage(i, NEW, b"new")
            s.activate(old)
            with patch("updater_install.os.replace", side_effect=OSError("disk full")):
                with self.assertRaises(u.UpdateError):
                    s.activate(new)
            self.assertEqual(i.read(), (old, None))
            self.assertEqual(self.fetch(s, "marker.txt"), b"old")
            self.assertEqual(list(i.root.glob(".state-*")), [])

    def test_startup_recovery_uses_previous_healthy_slot(self):
        port = free_port()
        with self.install as i, Supervisor(i, port) as s:
            old = self.stage(i, OLD, b"old")
            new = self.stage(i, NEW, b"new")
            s.activate(old)
            s.activate(new)
            s.stop()
            (i.path(new) / "scripts/server.py").write_text("raise SystemExit(9)\n")
        with Install(self.install.root) as i, Supervisor(i, port) as s:
            self.assertEqual(s.start(), old)
            self.assertEqual(i.read(), (old, None))
            self.assertEqual(self.fetch(s, "marker.txt"), b"old")

    def test_unrelated_port_not_stopped_or_reused(self):
        with socket.socket() as other:
            other.bind(("127.0.0.1", 0))
            other.listen()
            with self.install as i, Supervisor(i, other.getsockname()[1]) as s:
                version = self.stage(i, OLD, b"old")
                with self.assertRaises(u.UpdateError):
                    s.activate(version)
                self.assertIsNone(s.child)
                self.assertEqual(i.read(), (None, None))
            with socket.create_connection(other.getsockname(), timeout=1):
                pass

    def test_child_exits_on_parent_pipe_eof(self):
        with self.install as i, Supervisor(i, free_port()) as s:
            old = self.stage(i, OLD, b"old")
            s.activate(old)
            child = s.child
            child.stdin.close()
            self.assertEqual(child.wait(timeout=5), 0)
            self.assertEqual(i.read(), (old, None))
            # stop remains safe even after the child exits on its own.
            s.stop()


    def test_ordinary_health_does_not_expose_child_probe(self):
        from http.client import HTTPConnection
        with self.install as i, Supervisor(i, free_port()) as s:
            old = self.stage(i, OLD, b"old")
            s.activate(old)
            for headers in [{}, {"X-Math-Managed-Probe": "wrong"}]:
                conn = HTTPConnection("127.0.0.1", s.port, timeout=3)
                try:
                    conn.request("GET", "/health", headers=headers)
                    response = conn.getresponse()
                    self.assertEqual(response.status, 200)
                    self.assertIsNone(response.getheader("X-Math-Managed-Child"))
                    self.assertEqual(json.loads(response.read())["project_root"],
                                     str(i.path(old)))
                finally:
                    conn.close()

    def test_failed_child_reports_startup_log(self):
        with self.install as i, Supervisor(i, free_port()) as s:
            broken = self.stage(i, BAD, b"broken",
                                server=b"print('fixture-startup-failure', flush=True)\nraise SystemExit(7)\n")
            with self.assertRaises(u.UpdateError) as error:
                s.activate(broken)
            self.assertIn("fixture-startup-failure", str(error.exception.__cause__))
            self.assertIn("fixture-startup-failure", s.last_child_log)
            self.assertIn("exited (code 7)", str(error.exception.__cause__))
            self.assertNotIn("Fatal Python error", s.last_child_log)
            self.assertEqual(i.read(), (None, None))



    def test_managed_loopback_does_not_require_reverse_dns(self):
        # The real server module is loaded in the child process. If its
        # managed bind accidentally falls back to HTTPServer.server_bind,
        # this injected resolver failure must prevent activation.
        blocked_dns = b"\nimport socket\n\ndef forbidden_dns(*args, **kwargs):\n    raise RuntimeError('unexpected reverse DNS lookup')\n\nsocket.getfqdn = forbidden_dns\nsocket.gethostbyaddr = forbidden_dns\n"
        with self.install as i, Supervisor(i, free_port()) as s:
            version = self.stage(i, OLD, b"no-dns", server=SERVER + blocked_dns)
            s.activate(version)
            self.assertEqual(s.running, version)
            self.assertEqual(self.fetch(s, "marker.txt"), b"no-dns")



    def test_managed_startup_logs_utf8_under_legacy_code_page(self):
        # -I ignores inherited Python settings; the managed child must choose
        # UTF-8 explicitly, even on English-language Windows runners.
        import os
        fixture = SERVER + b"\nimport sys\nassert sys.flags.utf8_mode == 1\nassert sys.stdout.encoding.lower() == 'utf-8'\n"
        with self.install as i, Supervisor(i, free_port()) as s:
            old = self.stage(i, OLD, b"old", server=fixture)
            with patch.dict(os.environ, {"PYTHONIOENCODING": "cp1252", "PYTHONUTF8": "0"}):
                s.activate(old)
            self.assertEqual(self.fetch(s, "marker.txt"), b"old")
            s.stop()
            self.assertIn("数学探索已启动", s.last_child_log)
            self.assertNotIn("UnicodeEncodeError", s.last_child_log)

    def test_child_exception_reports_utf8_without_fatal_shutdown(self):
        with self.install as i, Supervisor(i, free_port()) as s:
            bad_server = "raise RuntimeError('中文启动故障')\n".encode("utf-8")
            bad = self.stage(i, BAD, b"bad", server=bad_server)
            with self.assertRaises(u.UpdateError) as error:
                s.activate(bad)
            self.assertIn("exited (code 1)", str(error.exception.__cause__))
            self.assertIn("RuntimeError: 中文启动故障", s.last_child_log)
            self.assertNotIn("Fatal Python error", s.last_child_log)
            self.assertEqual(i.read(), (None, None))


if __name__ == "__main__":
    unittest.main()
