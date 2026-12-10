"""Real Git fixtures: no GitHub network, user checkout or browser data is touched."""
from pathlib import Path
import io
from contextlib import redirect_stdout
import socket
import subprocess
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from update_and_start import ORIGINS, UpdateError, update

ORIGIN = "https://github.com/runlinx-eng/math.git"


def git(root, *args):
    return subprocess.check_output(["git", *args], cwd=root, text=True,
                                   stderr=subprocess.STDOUT).strip()


class GitUpdateTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.remote = self.root / "remote.git"
        self.author = self.root / "author"
        self.local = self.root / "local"
        git(self.root, "init", "--bare", "--initial-branch=main", str(self.remote))
        git(self.root, "clone", str(self.remote), str(self.author))
        self.configure(self.author)
        (self.author / ".gitignore").write_text("/snapshots/\n", encoding="utf-8")
        (self.author / "app.txt").write_text("old", encoding="utf-8")
        git(self.author, "add", ".")
        git(self.author, "commit", "-m", "initial")
        git(self.author, "push", "origin", "main")
        git(self.root, "clone", str(self.remote), str(self.local))
        self.configure(self.local)
        self.old = git(self.local, "rev-parse", "HEAD")
        git(self.local, "remote", "set-url", "origin", ORIGIN)
        self.assertIn(ORIGIN, ORIGINS)
        # The production origin check stays intact; Git's normal config routes
        # this test clone to an isolated local bare repository.
        git(self.local, "config", "url." + self.remote.as_uri() + ".insteadOf", ORIGIN)
        with socket.socket() as s:
            s.bind(("127.0.0.1", 0))
            self.port = s.getsockname()[1]

    def configure(self, repo):
        git(repo, "config", "user.name", "Test")
        git(repo, "config", "user.email", "test@example.invalid")
        git(repo, "config", "core.autocrlf", "false")
        git(repo, "config", "commit.gpgsign", "false")

    def advance(self):
        (self.author / "app.txt").write_text("new", encoding="utf-8")
        git(self.author, "commit", "-am", "next")
        git(self.author, "push", "origin", "main")
        return git(self.author, "rev-parse", "HEAD")

    def run_update(self):
        return update(self.local, self.port)

    def unchanged(self):
        self.assertEqual(git(self.local, "rev-parse", "HEAD"), self.old)

    def test_current_and_fast_forward(self):
        record = self.root / "browser-profile-record.json"
        record.write_text("keep", encoding="utf-8")
        self.assertEqual(self.run_update(), (self.old, self.old))
        target = self.advance()
        # The pure Git operation must not require a UTF-8 console.
        with io.TextIOWrapper(io.BytesIO(), encoding="ascii", errors="strict") as stream:
            with redirect_stdout(stream):
                self.assertEqual(self.run_update(), (self.old, target))
        self.assertEqual((self.local / "app.txt").read_text(), "new")
        self.assertEqual(record.read_text(), "keep")
        self.assertEqual(git(self.local, "status", "--porcelain"), "")

    def test_modified_and_untracked_are_not_overwritten(self):
        self.advance()
        (self.local / "app.txt").write_text("mine", encoding="utf-8")
        with self.assertRaises(UpdateError):
            self.run_update()
        self.unchanged()
        self.assertEqual((self.local / "app.txt").read_text(), "mine")
        (self.local / "app.txt").write_text("old", encoding="utf-8")
        (self.local / "experiment.txt").write_text("mine", encoding="utf-8")
        with self.assertRaises(UpdateError):
            self.run_update()
        self.unchanged()
        self.assertEqual((self.local / "experiment.txt").read_text(), "mine")

    def test_wrong_branch_and_detached(self):
        self.advance()
        git(self.local, "switch", "-c", "experiment")
        with self.assertRaises(UpdateError):
            self.run_update()
        self.unchanged()
        git(self.local, "switch", "--detach", self.old)
        with self.assertRaises(UpdateError):
            self.run_update()
        self.unchanged()

    def test_ahead_and_diverged(self):
        (self.local / "app.txt").write_text("mine", encoding="utf-8")
        git(self.local, "commit", "-am", "local")
        local_head = git(self.local, "rev-parse", "HEAD")
        with self.assertRaises(UpdateError):
            self.run_update()
        self.advance()
        with self.assertRaises(UpdateError):
            self.run_update()
        self.assertEqual(git(self.local, "rev-parse", "HEAD"), local_head)
        self.assertEqual((self.local / "app.txt").read_text(), "mine")

    def test_wrong_origin_and_network_failure(self):
        self.advance()
        git(self.local, "remote", "set-url", "origin", str(self.remote))
        with self.assertRaises(UpdateError):
            self.run_update()
        self.unchanged()
        git(self.local, "remote", "set-url", "origin", ORIGIN)
        git(self.local, "config", "--unset", "url." + self.remote.as_uri() + ".insteadOf")
        git(self.local, "config", "url." + (self.root / "missing.git").as_uri() + ".insteadOf", ORIGIN)
        with self.assertRaises(UpdateError):
            self.run_update()
        self.unchanged()

    def test_ignored_file_is_not_overwritten(self):
        for repo, value in [(self.author, "remote"), (self.local, "mine")]:
            (repo / "snapshots").mkdir()
            (repo / "snapshots/copy.txt").write_text(value, encoding="utf-8")
        git(self.author, "add", "-f", "snapshots/copy.txt")
        git(self.author, "commit", "-m", "new tracked file")
        git(self.author, "push", "origin", "main")
        with self.assertRaises(UpdateError):
            self.run_update()
        self.unchanged()
        self.assertEqual((self.local / "snapshots/copy.txt").read_text(), "mine")

    def test_running_server_blocks_update(self):
        target = self.advance()
        with socket.socket() as s:
            s.bind(("127.0.0.1", self.port))
            s.listen()
            with self.assertRaisesRegex(UpdateError, "仍在使用端口"):
                self.run_update()
        self.unchanged()
        self.assertEqual(self.run_update(), (self.old, target))


if __name__ == "__main__":
    unittest.main()
