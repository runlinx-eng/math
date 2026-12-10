import hashlib
import io
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
import zipfile

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import updater as u
import updater_remote as r
from build_local_update import build

OLD, NEW = "a" * 40, "b" * 40


class FakeTransport:
    def __init__(self):
        buffer = io.BytesIO()
        with zipfile.ZipFile(buffer, "w") as z:
            for path in sorted(u.REQUIRED):
                z.writestr(path, "new")
        self.package = buffer.getvalue()
        self.main = NEW
        self.forward = True
        self.run_status = "success"
        self.required_status = "success"
        self.newer_failed = False
        self.bad_asset = False
        self.bad_root = False
        self.bad_member = False
        self.change_during_download = False
        self.calls = []
        self.assets = []

    def json(self, path, missing_ok=False):
        self.calls.append(path)
        if path == "/branches/main":
            return {"name": "main", "commit": {"sha": self.main}}
        if path.startswith("/compare/"):
            return {"status": "ahead" if self.forward else "diverged",
                    "merge_base_commit": {"sha": OLD}, "base_commit": {"sha": OLD}}
        if path.startswith("/actions/workflows/"):
            run = dict(head_sha=NEW, head_branch="main", event="push",
                       path=r.REQUIRED_WORKFLOW, repository={"full_name": u.REPOSITORY},
                       head_repository={"full_name": u.REPOSITORY}, id=42,
                       run_number=9, run_attempt=1, status="completed",
                       conclusion=self.run_status)
            runs = [run]
            if self.newer_failed:
                runs.append(dict(run, id=43, run_number=10, conclusion="failure"))
            return {"total_count": len(runs), "workflow_runs": runs}
        if path == "/actions/runs/42/attempts/1/jobs?per_page=100":
            return {"total_count": 1, "jobs": [dict(name="required-checks",
                    head_sha=NEW, status="completed", conclusion=self.required_status)]}
        raise AssertionError(path)

    def archive(self, sha, out):
        assert sha == NEW
        self.assets.append(sha)
        if self.bad_asset:
            out.write(b"partial")
            raise OSError("connection lost")
        prefix = "math-" + (OLD if self.bad_root else sha) + "/"
        with zipfile.ZipFile(io.BytesIO(self.package)) as src, zipfile.ZipFile(out, "w") as z:
            z.writestr(prefix, b"")
            z.writestr(prefix + "README.md", b"not installed")
            for info in src.infolist():
                z.writestr(prefix + info.filename, src.read(info))
            if self.bad_member:
                z.writestr(prefix + "dist/../escaped.txt", b"bad")
        if self.change_during_download:
            self.main = "c" * 40


class RemoteTests(unittest.TestCase):
    def test_available_without_release_and_current(self):
        t = FakeTransport()
        c = r.check_update(OLD, t)
        self.assertEqual(c.status, "available")
        self.assertEqual(c.main, NEW)
        self.assertEqual(r.check_update(NEW, t).status, "current")
        self.assertEqual(t.assets, [])
        self.assertFalse(any("/release" in x for x in t.calls))

    def test_unverified_never_fetches_archive(self):
        for field, value in [("run_status", "failure"), ("required_status", "skipped"),
                             ("newer_failed", True)]:
            t = FakeTransport()
            setattr(t, field, value)
            self.assertEqual(r.check_update(OLD, t).status, "waiting")
            self.assertEqual(t.assets, [])

    def test_non_forward_blocked(self):
        t = FakeTransport()
        t.forward = False
        self.assertEqual(r.check_update(OLD, t).status, "blocked")
        self.assertEqual(t.assets, [])

    def test_wrong_commit_and_unsafe_member_rejected(self):
        for field in ("bad_root", "bad_member"):
            t = FakeTransport()
            setattr(t, field, True)
            with tempfile.TemporaryDirectory() as tmp:
                stage = Path(tmp) / "stage"
                with self.subTest(field=field), self.assertRaises(u.UpdateError):
                    r.download_update(OLD, r.check_update(OLD, t), stage, t)
                self.assertEqual(list(stage.iterdir()), [])

    def test_download_only_stages_runtime_and_rechecks(self):
        t = FakeTransport()
        c = r.check_update(OLD, t)
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            installed = root / "installed"
            installed.mkdir()
            (installed / "sentinel").write_text("old")
            dest, manifest = r.download_update(OLD, c, root / "stage", t)
            self.assertEqual(manifest.commit, NEW)
            self.assertEqual((dest / "dist/index.html").read_text(), "new")
            self.assertFalse((dest / "README.md").exists())
            self.assertEqual((installed / "sentinel").read_text(), "old")
            self.assertEqual(list((root / "stage").iterdir()), [dest.parent])

    def test_first_install_package_without_release(self):
        t = FakeTransport()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            candidate = r.check_update(None, t)
            manifest = r.download_package(None, candidate, root, t)
            self.assertEqual(manifest.commit, NEW)
            self.assertEqual(manifest.sha256, hashlib.sha256((root / r.PACKAGE).read_bytes()).hexdigest())
            self.assertTrue((root / r.MANIFEST).is_file())
            self.assertFalse(any(x.startswith("/compare/") for x in t.calls))

    def test_changed_main_and_failed_download_clean_up(self):
        t = FakeTransport()
        c = r.check_update(OLD, t)
        with tempfile.TemporaryDirectory() as tmp:
            stage = Path(tmp) / "stage"
            t.run_status = "failure"
            with self.assertRaises(u.UpdateError):
                r.download_update(OLD, c, stage, t)
            self.assertEqual(list(stage.iterdir()), [])
            t.run_status = "success"
            t.change_during_download = True
            with self.assertRaises(u.UpdateError):
                r.download_update(OLD, c, stage, t)
            self.assertEqual(list(stage.iterdir()), [])
            t.main = NEW
            t.change_during_download = False
            t.bad_asset = True
            with self.assertRaises(OSError):
                r.download_update(OLD, c, stage, t)
            self.assertEqual(list(stage.iterdir()), [])

    def test_source_url_and_transfer_limit(self):
        class Response(io.BytesIO):
            status = 200
            headers = {}
            def geturl(self):
                return r.SOURCE + NEW
        class Opener:
            def open(self, req, timeout):
                self.url = req.full_url
                return Response(b"abc")
        t = r.Transport()
        t.source = Opener()
        out = io.BytesIO()
        t.archive(NEW, out)
        self.assertEqual(t.source.url, r.SOURCE + NEW)
        self.assertEqual(out.getvalue(), b"abc")
        with patch.object(r, "MAX_ARCHIVE", 2), self.assertRaises(u.UpdateError):
            t.archive(NEW, io.BytesIO())
        with self.assertRaises(u.UpdateError):
            t.archive("main", io.BytesIO())

    def test_redirects_reject_unapproved_hosts(self):
        from urllib.request import Request
        h = r._Redirects(set())
        req = Request(r.SOURCE + NEW)
        for url in ("http://codeload.github.com/x", "https://example.com/x",
                    "https://codeload.github.com/x"):
            with self.subTest(url=url), self.assertRaises(u.UpdateError):
                h.redirect_request(req, None, 302, "", {}, url)

    def test_builder_uses_commit_not_dirty_checkout(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            repo = root / "repo"
            repo.mkdir()
            def git(*args):
                return subprocess.check_output(["git", "-C", str(repo), *args],
                                               stderr=subprocess.STDOUT)
            git("init")
            git("config", "user.name", "Fixture")
            git("config", "user.email", "fixture@example.invalid")
            git("config", "core.autocrlf", "false")
            for p in sorted(u.REQUIRED):
                path = repo / p
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes(b"committed")
            git("add", ".")
            git("commit", "-m", "fixture")
            sha = git("rev-parse", "HEAD").decode().strip()
            (repo / "dist/index.html").write_bytes(b"dirty")
            (repo / "dist/untracked.txt").write_bytes(b"private")
            result = build(repo, sha, root / "out")
            manifest = u.Manifest.parse(result)
            self.assertEqual(manifest.commit, sha)
            with zipfile.ZipFile(root / "out" / r.PACKAGE) as z:
                self.assertEqual(set(z.namelist()), u.REQUIRED)
                self.assertEqual(z.read("dist/index.html"), b"committed")
            with self.assertRaises(u.UpdateError):
                build(repo, sha, root / "out")


if __name__ == "__main__":
    unittest.main()
