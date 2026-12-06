import hashlib
import io
import json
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
TAG = r.tag_for(NEW)


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


class FakeTransport:
    def __init__(self):
        buffer = io.BytesIO()
        with zipfile.ZipFile(buffer, "w") as z:
            for path in sorted(u.REQUIRED):
                z.writestr(path, "new")
        self.package = buffer.getvalue()
        self.manifest = json.dumps(dict(schema=1, repository=u.REPOSITORY,
                                        commit=NEW, size=len(self.package),
                                        sha256=digest(self.package))).encode()
        self.main = NEW
        self.forward = True
        self.release = True
        self.tag_sha = NEW
        self.draft = False
        self.run_status = "success"
        self.required_status = "success"
        self.newer_failed = False
        self.bad_digest = False
        self.bad_asset = False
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
        if path == "/releases/tags/" + TAG:
            if not self.release:
                return None
            assets = [dict(name=name, state="uploaded", size=len(raw),
                           digest="sha256:" + digest(raw))
                      for name, raw in [(r.MANIFEST, self.manifest), (r.PACKAGE, self.package)]]
            if self.bad_digest:
                assets[1]["digest"] = None
            if self.bad_asset:
                assets[1]["digest"] = "sha256:" + "0" * 64
            return dict(tag_name=TAG, draft=self.draft, prerelease=False, assets=assets)
        if path == "/git/ref/tags/" + TAG:
            return {"ref": "refs/tags/" + TAG, "object": {"type": "commit", "sha": self.tag_sha}}
        raise AssertionError(path)

    def asset(self, sha, name, size, expected_digest, out):
        assert sha == NEW
        self.assets.append(name)
        raw = self.manifest if name == r.MANIFEST else self.package
        if len(raw) != size or digest(raw) != expected_digest:
            raise u.UpdateError("bad fake asset")
        out.write(raw)
        if name == r.PACKAGE and self.change_during_download:
            self.main = "c" * 40


class RemoteTests(unittest.TestCase):
    def test_available_and_current(self):
        t = FakeTransport()
        c = r.check_update(OLD, t)
        self.assertEqual(c.status, "available")
        self.assertEqual(c.manifest.sha256, digest(t.package))
        self.assertEqual(r.check_update(NEW, t).status, "current")
        self.assertEqual(t.assets, [r.MANIFEST])

    def test_unverified_and_unpublished_never_fetch_assets(self):
        for field, value in [("run_status", "failure"), ("required_status", "skipped"),
                             ("newer_failed", True), ("release", False)]:
            t = FakeTransport()
            setattr(t, field, value)
            self.assertEqual(r.check_update(OLD, t).status, "waiting")
            self.assertEqual(t.assets, [])

    def test_non_forward_blocked(self):
        t = FakeTransport()
        t.forward = False
        self.assertEqual(r.check_update(OLD, t).status, "blocked")
        self.assertEqual(t.assets, [])

    def test_release_identity_and_metadata_rejected(self):
        for field, value in [("tag_sha", OLD), ("draft", True), ("bad_digest", True),
                             ("bad_asset", True)]:
            t = FakeTransport()
            setattr(t, field, value)
            with self.subTest(field=field), self.assertRaises(u.UpdateError):
                r.check_update(OLD, t)

    def test_download_only_stages_and_rechecks(self):
        t = FakeTransport()
        c = r.check_update(OLD, t)
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            installed = root / "installed"
            installed.mkdir()
            (installed / "sentinel").write_text("old")
            dest = r.download_update(OLD, c, root / "stage", t)
            self.assertEqual((dest / "dist/index.html").read_text(), "new")
            self.assertEqual((installed / "sentinel").read_text(), "old")
            self.assertEqual(list((root / "stage").iterdir()), [dest.parent])

    def test_changed_release_and_failed_download_clean_up(self):
        t = FakeTransport()
        c = r.check_update(OLD, t)
        with tempfile.TemporaryDirectory() as tmp:
            stage = Path(tmp) / "stage"
            t.run_status = "failure"
            with self.assertRaises(u.UpdateError):
                r.download_update(OLD, c, stage, t)
            self.assertFalse(stage.exists())
            t.run_status = "success"
            t.change_during_download = True
            # Main changes during asset fetch. Fake's run evidence stays bound to NEW.
            with self.assertRaises((u.UpdateError, AssertionError)):
                r.download_update(OLD, c, stage, t)
            self.assertEqual(list(stage.iterdir()), [])
            t.main = NEW
            t.change_during_download = False
            original = t.asset
            def fail(sha, name, size, dg, out):
                if name == r.PACKAGE:
                    out.write(b"partial")
                    raise OSError("connection lost")
                return original(sha, name, size, dg, out)
            with patch.object(t, "asset", side_effect=fail), self.assertRaises(OSError):
                r.download_update(OLD, c, stage, t)
            self.assertEqual(list(stage.iterdir()), [])

    def test_redirects_reject_non_https_and_foreign_hosts(self):
        from urllib.request import Request
        h = r._Redirects(r.CDN)
        req = Request(r.WEB)
        for url in ["http://release-assets.githubusercontent.com/x",
                    "https://example.com/x",
                    "https://release-assets.githubusercontent.com.evil.test/x",
                    "https://user@release-assets.githubusercontent.com/x",
                    "https://release-assets.githubusercontent.com:444/x"]:
            with self.subTest(url=url), self.assertRaises(u.UpdateError):
                h.redirect_request(req, None, 302, "", {}, url)
        self.assertEqual(h.redirect_request(req, None, 302, "", {},
                         "https://release-assets.githubusercontent.com/x").full_url,
                         "https://release-assets.githubusercontent.com/x")

    def test_transport_enforces_digest_and_byte_limit(self):
        class Response(io.BytesIO):
            status = 200
            headers = {}
            def geturl(self):
                return r.WEB
        class Opener:
            def open(self, req, timeout):
                return Response(b"abc")
        t = r.Transport()
        t.assets = Opener()
        self.assertRaises(u.UpdateError, t.asset, NEW, r.PACKAGE, 2,
                          digest(b"ab"), io.BytesIO())
        self.assertRaises(u.UpdateError, t.asset, NEW, r.PACKAGE, 3,
                          "0" * 64, io.BytesIO())
        out = io.BytesIO()
        t.asset(NEW, r.PACKAGE, 3, digest(b"abc"), out)
        self.assertEqual(out.getvalue(), b"abc")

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
