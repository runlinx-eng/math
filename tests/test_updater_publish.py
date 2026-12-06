import hashlib
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import updater_publish as p
from updater import REPOSITORY, UpdateError
from updater_remote import MANIFEST, PACKAGE, tag_for, REQUIRED_WORKFLOW

SHA = "a" * 40


class Reader:
    def __init__(self):
        self.main = SHA
        self.required_success = True
        self.updater_success = True
        self.updater_sha = SHA
        self.missing_job = False
        self.newer_failure = False

    def json(self, path):
        if path == "/branches/main":
            return {"name": "main", "commit": {"sha": self.main}}
        required = "pull-request-baseline.yml" in path
        if path.startswith("/actions/workflows/"):
            run = dict(head_sha=SHA if required else self.updater_sha, head_branch="main",
                       event="push", path=REQUIRED_WORKFLOW if required else p.WORKFLOW,
                       repository={"full_name": REPOSITORY}, head_repository={"full_name": REPOSITORY},
                       id=1 if required else 2, run_number=1, run_attempt=1,
                       status="completed", conclusion="success" if (
                           self.required_success if required else self.updater_success) else "failure")
            runs = [run]
            if not required and self.newer_failure:
                runs.append(dict(run, id=3, run_number=2, conclusion="failure"))
            return {"total_count": len(runs), "workflow_runs": runs}
        if path.startswith("/actions/runs/"):
            names = ["required-checks"] if path.startswith("/actions/runs/1/") else sorted(p.JOBS)
            if self.missing_job and "required-checks" not in names:
                names.pop()
            jobs = [dict(name=name, head_sha=SHA, status="completed",
                         conclusion="success") for name in names]
            return {"total_count": len(jobs), "jobs": jobs}
        raise AssertionError(path)


class PublishTests(unittest.TestCase):
    def test_exact_main_and_both_workflows_required(self):
        p.require_gates(Reader(), SHA)
        for field, value in [("main", "b" * 40), ("required_success", False),
                             ("updater_success", False), ("updater_sha", "b" * 40),
                             ("missing_job", True), ("newer_failure", True)]:
            r = Reader()
            setattr(r, field, value)
            with self.subTest(field=field), self.assertRaises(UpdateError):
                p.require_gates(r, SHA)

    def test_draft_assets_must_match_both_hashes(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            assets = []
            for name, content in ((MANIFEST, b"{}"), (PACKAGE, b"fixture")):
                (root / name).write_bytes(content)
                assets.append(dict(name=name, state="uploaded", size=len(content),
                                   digest="sha256:" + hashlib.sha256(content).hexdigest()))
            release = dict(tag_name=tag_for(SHA), draft=True, prerelease=False, assets=assets)
            p.verify_draft_assets(release, root, SHA)
            assets[1]["digest"] = "sha256:" + "0" * 64
            with self.assertRaises(UpdateError):
                p.verify_draft_assets(release, root, SHA)

    def test_gate_failure_never_reaches_write(self):
        with patch.object(p, "GitHubReader", return_value=Reader()) as factory:
            factory.return_value.required_success = False
            with patch.object(p, "gh") as write, self.assertRaises(UpdateError):
                p.publish(Path("unused"), SHA)
            write.assert_not_called()


if __name__ == "__main__":
    unittest.main()
