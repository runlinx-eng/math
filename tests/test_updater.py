import hashlib
from pathlib import Path
import stat
import sys
import tempfile
import unittest
import warnings
import zipfile
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import updater as u

OLD, NEW = "a" * 40, "b" * 40


class UpdaterTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.archive = self.root / "package.zip"
        self.staging = self.root / "staging"
        self.installed = self.root / "installed"
        self.installed.mkdir()
        (self.installed / "sentinel").write_text("old version")

    def package(self, extras=(), missing=None):
        with zipfile.ZipFile(self.archive, "w", zipfile.ZIP_DEFLATED) as z:
            for name in sorted(u.REQUIRED - ({missing} if missing else set())):
                z.writestr(name, "synthetic " + name)
            for name, data in extras:
                with warnings.catch_warnings():
                    warnings.simplefilter("ignore", UserWarning)
                    # Preserve deliberately malformed separators on Windows too.
                    if isinstance(name, str):
                        with patch.object(zipfile.os, "sep", "/"):
                            name = zipfile.ZipInfo(name)
                    z.writestr(name, data)
        raw = self.archive.read_bytes()
        return u.Manifest.parse(dict(schema=1, repository=u.REPOSITORY,
                                     commit=NEW, size=len(raw),
                                     sha256=hashlib.sha256(raw).hexdigest()))

    def stage(self, manifest):
        return u.stage_package(self.archive, manifest, NEW, self.staging)

    def assert_untouched(self):
        self.assertEqual((self.installed / "sentinel").read_text(), "old version")
        self.assertEqual(list(self.installed.iterdir()), [self.installed / "sentinel"])
        self.assertFalse(self.staging.exists() and any(self.staging.iterdir()))

    def test_exact_version_status(self):
        m = self.package()
        self.assertEqual(u.version_status(OLD, NEW, NEW, m), "available")
        self.assertEqual(u.version_status(OLD, NEW, OLD, m), "waiting")
        self.assertEqual(u.version_status(OLD, NEW, None, m), "waiting")
        self.assertEqual(u.version_status(OLD, NEW, NEW, None), "waiting")
        self.assertEqual(u.version_status(NEW, NEW, None), "current")
        self.assertEqual(u.version_status(OLD, NEW, NEW, u.Manifest(OLD, m.size, m.sha256)), "waiting")

    def test_manifest_rejects_invalid_identity(self):
        good = dict(schema=1, repository=u.REPOSITORY, commit=NEW, size=1, sha256="c" * 64)
        for change in [dict(schema=True), dict(repository="other/math"), dict(commit="main"),
                       dict(size=True), dict(size=0), dict(size=u.MAX_ARCHIVE+1),
                       dict(sha256="x"*64), dict(url="https://example.com")]:
            with self.subTest(change=change), self.assertRaises(u.UpdateError):
                u.Manifest.parse(good | change)

    def test_valid_package_staged_only(self):
        dest = self.stage(self.package([("dist/data/atlas.json", "{}")] ))
        self.assertEqual((dest / "dist/data/atlas.json").read_text(), "{}")
        self.assertTrue(all((dest / p).is_file() for p in u.REQUIRED))
        self.assertEqual(list(dest.parent.iterdir()), [dest])
        self.assertEqual((self.installed / "sentinel").read_text(), "old version")

    def test_wrong_commit_digest_size_and_missing(self):
        m = self.package()
        for bad in [u.Manifest(OLD,m.size,m.sha256), u.Manifest(NEW,m.size,"0"*64),
                    u.Manifest(NEW,m.size-1,m.sha256), u.Manifest(NEW,m.size+1,m.sha256)]:
            with self.subTest(bad=bad), self.assertRaises(u.UpdateError):
                self.stage(bad)
            self.assert_untouched()
        with self.assertRaises(u.UpdateError):
            self.stage(self.package(missing="dist/sw.js"))
        self.assert_untouched()

    def test_unsafe_entries_rejected(self):
        for name in ["../escape", "/dist/absolute", "dist/../escape", "dist/a\\b",
                     "dist/C:evil", "dist/CON.txt", "dist/trailing. ", "dist/a//b",
                     "dist/index.html", "dist/INDEX.HTML", "scripts/evil.py", "dist/folder/"]:
            with self.subTest(name=name), self.assertRaises(u.UpdateError):
                self.stage(self.package([(name,"bad")]))
            self.assert_untouched()
        for pairs in [[("dist/x", "a"), ("dist/x/y", "b")],
                      [("dist/x/y", "a"), ("dist/x", "b")],
                      [("dist/X/a", "a"), ("dist/x/b", "b")],
                      [("dist/caf\u00e9", "a"), ("dist/cafe\u0301", "b")]]:
            with self.subTest(pairs=pairs), self.assertRaises(u.UpdateError):
                self.stage(self.package(pairs))
            self.assert_untouched()

    def test_symlink_rejected(self):
        link = zipfile.ZipInfo("dist/link")
        link.create_system = 3
        link.external_attr = (stat.S_IFLNK | 0o777) << 16
        with self.assertRaises(u.UpdateError):
            self.stage(self.package([(link,"../escape")]))
        self.assert_untouched()

    def test_limits_and_extraction_failure_cleanup(self):
        m = self.package()
        for limit in ["MAX_FILES", "MAX_FILE", "MAX_EXPANDED"]:
            with patch.object(u, limit, 1), self.assertRaises(u.UpdateError):
                self.stage(m)
            self.assert_untouched()
        with patch.object(zipfile.ZipFile, "open", side_effect=OSError("disk error")), self.assertRaises(OSError):
            self.stage(m)
        self.assert_untouched()


if __name__ == "__main__":
    unittest.main()
