import hashlib
import http.client
import io
import json
from pathlib import Path
import sys
import tempfile
import threading
import unittest
import zipfile

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import updater as u
from updater_control import Controller, MaintenanceServer, bootstrap, CONTROLLER_FILES, verify_transition
from updater_install import Install, Supervisor
from updater_remote import MANIFEST, PACKAGE
from test_updater_install import SERVER, free_port
from test_updater_remote import FakeTransport, OLD, NEW


def package(content, server=SERVER):
    raw = io.BytesIO()
    with zipfile.ZipFile(raw, "w") as z:
        for name in sorted(u.REQUIRED):
            value = server if name == "scripts/server.py" else content
            if name == "dist/sw.js":
                value = "const CACHE = 'math-explorer-fixture-" + hashlib.sha256(content).hexdigest()[:12] + "';\n"
            z.writestr(name, value)
        z.writestr("dist/marker.txt", content)
    return raw.getvalue()


def manifest(raw, sha):
    return dict(schema=1, repository=u.REPOSITORY, commit=sha, size=len(raw),
                sha256=hashlib.sha256(raw).hexdigest())


class ControlTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.source = self.root / "package"
        self.source.mkdir()
        raw = package(b"old")
        (self.source / PACKAGE).write_bytes(raw)
        (self.source / MANIFEST).write_text(json.dumps(manifest(raw, OLD)), encoding="utf-8")
        self.managed = bootstrap(self.root / "managed", self.source, OLD)
        self.install = Install(self.managed)
        self.install.__enter__()
        self.addCleanup(self.install.__exit__, None, None, None)
        self.supervisor = Supervisor(self.install, free_port())
        self.addCleanup(self.supervisor.stop)
        self.supervisor.start()
        self.transport = FakeTransport()
        self.transport.package = package(b"new")
        self.transport.manifest = json.dumps(manifest(self.transport.package, NEW)).encode()
        self.controller = Controller(self.install, self.supervisor, self.transport)
        self.server = MaintenanceServer(self.controller)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.addCleanup(self.close_server)

    def close_server(self):
        self.server.shutdown()
        self.thread.join(timeout=3)
        self.server.server_close()

    def request(self, method, path, body=None, headers=None):
        conn = http.client.HTTPConnection("127.0.0.1", self.server.server_port, timeout=3)
        try:
            conn.request(method, path, body=body, headers=headers or {})
            r = conn.getresponse()
            return r.status, dict(r.getheaders()), r.read()
        finally:
            conn.close()

    def auth(self):
        return {"X-Math-Update-Token": self.server.token, "Origin": self.server.origin,
                "Content-Type": "application/json"}

    def submit(self, action, target=None, headers=None):
        return self.request("POST", "/action", json.dumps(dict(action=action, target=target)),
                            self.auth() if headers is None else headers)

    def state(self):
        status, _, raw = self.request("GET", "/state",
                                      headers={"X-Math-Update-Token": self.server.token})
        self.assertEqual(status, 200)
        return json.loads(raw)

    def marker(self):
        conn = http.client.HTTPConnection("127.0.0.1", self.supervisor.port, timeout=3)
        try:
            conn.request("GET", "/marker.txt")
            r = conn.getresponse()
            self.assertEqual(r.status, 200)
            return r.read()
        finally:
            conn.close()

    def test_bootstrap_is_independent_and_launches_actual_old_version(self):
        self.assertEqual(self.marker(), b"old")
        for name in CONTROLLER_FILES:
            self.assertTrue((self.managed / "controller" / name).is_file())
        self.assertTrue((self.managed / "启动数学探索.command").is_file())
        self.assertTrue((self.managed / "Start Math Explorer.cmd").is_file())
        self.assertEqual(self.state()["current"], OLD)
        self.assertEqual(self.transport.calls, [])
        self.assertEqual(self.transport.assets, [])

    def test_page_and_request_security(self):
        status, headers, raw = self.request("GET", "/")
        self.assertEqual(status, 200)
        self.assertIn("立即更新".encode(), raw)
        self.assertIn(self.server.token.encode(), raw)
        self.assertEqual(headers["Cache-Control"], "no-store")
        self.assertEqual(headers["X-Frame-Options"], "DENY")
        self.assertNotIn("Access-Control-Allow-Origin", headers)
        self.assertEqual(self.request("GET", "/state")[0], 404)
        self.assertEqual(self.request("GET", "/", headers={"Host":"example.test"})[0], 403)
        for header in [{}, dict(self.auth(), Origin="https://example.test"),
                       dict(self.auth(), **{"X-Math-Update-Token":"wrong"}),
                       dict(self.auth(), Host="example.test")]:
            self.assertEqual(self.submit("check", headers=header)[0], 403)
        self.assertEqual(self.request("GET", "/action")[0], 404)
        self.assertEqual(self.submit("execute")[0], 409)
        self.assertEqual(self.submit("check", "https://example.test")[0], 409)
        self.assertFalse(self.state()["busy"])
        self.assertEqual(self.transport.calls, [])

    def test_real_check_update_and_rollback_through_http(self):
        self.assertEqual(self.submit("update", NEW)[0], 409)
        self.assertEqual(self.submit("check")[0], 202)
        self.assertEqual(self.submit("check")[0], 409)
        self.assertTrue(self.state()["busy"])
        self.controller.run_one()
        self.assertTrue(self.state()["available"])
        self.assertEqual(self.submit("update", OLD)[0], 409)
        self.assertEqual(self.marker(), b"old")
        self.assertEqual(self.submit("update", NEW)[0], 202)
        self.controller.run_one()
        self.assertEqual(self.marker(), b"new")
        self.assertEqual(self.state()["current"], NEW)
        self.assertEqual(self.state()["previous"], OLD)
        self.assertIn("更新成功", self.state()["message"])
        self.assertEqual(self.submit("rollback", OLD)[0], 202)
        self.controller.run_one()
        self.assertEqual(self.marker(), b"old")
        self.assertEqual(self.state()["current"], OLD)
        self.assertIn("上一版本", self.state()["message"])

    def test_handoff_and_worker_response_match_active_slot(self):
        def get(path):
            conn = http.client.HTTPConnection("127.0.0.1", self.supervisor.port, timeout=3)
            try:
                conn.request("GET", path)
                r = conn.getresponse()
                return r.status, r.read()
            finally:
                conn.close()

        old_release = "math-explorer-fixture-" + hashlib.sha256(b"old").hexdigest()[:12]
        new_release = "math-explorer-fixture-" + hashlib.sha256(b"new").hexdigest()[:12]
        self.assertEqual(get("/health")[0], 200)
        self.assertEqual(get("/health?open=1&version=" + OLD)[0], 200)
        self.assertEqual(get("/health?open=1&version=" + NEW)[0], 409)
        self.assertEqual(get("/sw.js?release=" + old_release)[0], 200)
        self.assertEqual(get("/sw.js?release=" + new_release)[0], 409)
        self.assertEqual(get("/sw.js?release=" + old_release + "&release=" + new_release)[0], 409)
        self.assertEqual(self.submit("check")[0], 202)
        self.controller.run_one()
        self.assertEqual(self.submit("update", NEW)[0], 202)
        self.controller.run_one()
        self.assertEqual(get("/sw.js?release=" + old_release)[0], 409)
        self.assertEqual(get("/sw.js?release=" + new_release)[0], 200)
        self.assertEqual(get("/health?open=1&version=" + OLD)[0], 409)
        self.assertEqual(get("/health?open=1&version=" + NEW)[0], 200)
        self.assertEqual(self.submit("rollback", OLD)[0], 202)
        self.controller.run_one()
        self.assertEqual(get("/sw.js?release=" + new_release)[0], 409)
        self.assertEqual(get("/sw.js?release=" + old_release)[0], 200)
        self.assertEqual(get("/health?open=1&version=" + OLD)[0], 200)

    def test_identical_release_id_rejects_changed_dist(self):
        a, b = self.root / "a", self.root / "b"
        for directory in [a, b]:
            (directory / "dist").mkdir(parents=True)
            (directory / "dist/sw.js").write_text("const CACHE = 'math-explorer-fixture-same';\n")
            (directory / "dist/marker.txt").write_text("old")
        verify_transition(a, b)
        (b / "dist/marker.txt").write_text("new")
        with self.assertRaises(u.UpdateError):
            verify_transition(a, b)

    def test_download_and_candidate_startup_failure_keep_old_service(self):
        self.assertEqual(self.submit("check")[0], 202)
        self.controller.run_one()
        self.transport.bad_asset = True
        self.assertEqual(self.submit("update", NEW)[0], 202)
        self.controller.run_one()
        self.assertEqual(self.marker(), b"old")
        self.assertEqual(self.state()["current"], OLD)
        self.assertFalse(self.state()["available"])
        self.transport.bad_asset = False
        self.transport.package = package(b"broken", b"raise SystemExit(7)\n")
        self.transport.manifest = json.dumps(manifest(self.transport.package, NEW)).encode()
        self.assertEqual(self.submit("check")[0], 202)
        self.controller.run_one()
        self.assertEqual(self.submit("update", NEW)[0], 202)
        self.controller.run_one()
        self.assertEqual(self.marker(), b"old")
        self.assertEqual(self.state()["current"], OLD)
        self.assertTrue(self.state()["running"])
        self.assertIn("操作失败", self.state()["message"])


if __name__ == "__main__":
    unittest.main()
