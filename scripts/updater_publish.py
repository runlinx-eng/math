"""Maintainer-only publisher for an exact checked main commit (#516).

The learner updater has no token. This script is only run by an explicitly
confirmed main workflow. GitHub repository release permissions are the
trust boundary; SHA-256 checks integrity, not independent signing.
"""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import tempfile

from updater import Manifest, REPOSITORY, UpdateError, _hex, stage_package
from updater_remote import (MANIFEST, PACKAGE, _asset_meta, _ci_ok, _main,
                            check_update, download_update, tag_for)

WORKFLOW = ".github/workflows/local-updater-tests.yml"
JOBS = {"staging (ubuntu-latest)", "staging (macos-latest)",
        "staging (windows-latest)", "browser"}


def gh(*args):
    return subprocess.check_output(["gh", *args], timeout=180)


class GitHubReader:
    def json(self, path):
        return json.loads(gh("api", "--method", "GET", "repos/" + REPOSITORY + path))


def updater_ci_ok(reader, sha):
    result = reader.json("/actions/workflows/local-updater-tests.yml/runs"
                         "?branch=main&head_sha=" + sha + "&per_page=100")
    runs = result.get("workflow_runs")
    if not isinstance(runs, list) or result.get("total_count") != len(runs):
        return False
    matching = [r for r in runs if r.get("head_sha") == sha
                and r.get("head_branch") == "main"
                and r.get("event") in ("push", "workflow_dispatch")
                and r.get("path") == WORKFLOW
                and r.get("repository", {}).get("full_name") == REPOSITORY
                and r.get("head_repository", {}).get("full_name") == REPOSITORY]
    if not matching or any(type(r.get(k)) is not int or r[k] <= 0
                           for r in matching for k in ("id", "run_number", "run_attempt")):
        return False
    latest = max(matching, key=lambda r: (r["run_number"], r["run_attempt"]))
    if latest.get("status") != "completed" or latest.get("conclusion") != "success":
        return False
    jobs = reader.json("/actions/runs/%d/attempts/%d/jobs?per_page=100"
                       % (latest["id"], latest["run_attempt"]))
    items = jobs.get("jobs")
    return (isinstance(items, list) and jobs.get("total_count") == len(items)
            and len(items) == len(JOBS) and {j.get("name") for j in items} == JOBS
            and all(j.get("head_sha") == sha and j.get("status") == "completed"
                    and j.get("conclusion") == "success" for j in items))


def require_gates(reader, sha):
    if not _hex(sha, 40) or _main(reader) != sha:
        raise UpdateError("publication requires the current main commit")
    if not _ci_ok(reader, sha):
        raise UpdateError("current main Required must succeed before publication")
    if not updater_ci_ok(reader, sha):
        raise UpdateError("current main updater matrix and Chromium must succeed")
    if _main(reader) != sha:
        raise UpdateError("main changed while checking publication gates")


def validate_package(folder, sha):
    folder = Path(folder)
    manifest = Manifest.parse(json.loads((folder / MANIFEST).read_bytes()))
    with tempfile.TemporaryDirectory(prefix="math-publish-check-") as tmp:
        stage_package(folder / PACKAGE, manifest, sha, Path(tmp))
    return manifest


def verify_draft_assets(release, folder, sha):
    if (release.get("tag_name") != tag_for(sha) or release.get("draft") is not True
            or release.get("prerelease") is not False):
        raise UpdateError("unexpected draft release identity")
    if not isinstance(release.get("assets"), list) or len(release["assets"]) != 2:
        raise UpdateError("draft must contain exactly the two expected assets")
    for name in (MANIFEST, PACKAGE):
        with (Path(folder) / name).open("rb") as stream:
            digest = hashlib.file_digest(stream, "sha256").hexdigest()
        if _asset_meta(release, name) != ((Path(folder) / name).stat().st_size, digest):
            raise UpdateError("uploaded asset metadata does not match local package")


def publish(folder, sha):
    reader = GitHubReader()
    require_gates(reader, sha)
    validate_package(folder, sha)
    tag = tag_for(sha)
    # Creating a new lightweight tag fails if the name exists. Never move a
    # release tag, overwrite assets or delete a partially failed draft.
    gh("api", "--method", "POST", "repos/" + REPOSITORY + "/git/refs",
       "-f", "ref=refs/tags/" + tag, "-f", "sha=" + sha)
    ref = reader.json("/git/ref/tags/" + tag)
    if (ref.get("ref") != "refs/tags/" + tag or ref.get("object", {}).get("type") != "commit"
            or ref["object"].get("sha") != sha):
        raise UpdateError("new tag does not resolve to the checked commit")
    draft = json.loads(gh("api", "--method", "POST", "repos/" + REPOSITORY + "/releases",
                         "-f", "tag_name=" + tag, "-f", "target_commitish=" + sha,
                         "-f", "name=Math Explorer local update " + sha[:12],
                         "-f", "body=Verified main commit: " + sha
                         + "\nLocal installation update only. No VPS deployment.",
                         "-F", "draft=true", "-F", "prerelease=false"))
    release_id = draft.get("id")
    if type(release_id) is not int or release_id <= 0 or draft.get("draft") is not True:
        raise UpdateError("GitHub did not create the expected draft")
    gh("release", "upload", tag, str(Path(folder) / MANIFEST),
       str(Path(folder) / PACKAGE), "--repo", REPOSITORY)
    verify_draft_assets(reader.json("/releases/" + str(release_id)), folder, sha)
    require_gates(reader, sha)
    published = json.loads(gh("api", "--method", "PATCH",
                             "repos/" + REPOSITORY + "/releases/" + str(release_id),
                             "-F", "draft=false"))
    if (published.get("draft") is not False or published.get("prerelease") is not False
            or published.get("tag_name") != tag):
        raise UpdateError("publication status uncertain; inspect the release manually")
    print("LOCAL_UPDATE_PUBLISHED " + sha, flush=True)


def public_download_smoke(installed, sha):
    # No GH_TOKEN or gh transport here. Same public HTTPS resolver as learners.
    candidate = check_update(installed)
    if candidate.status != "available" or candidate.main != sha:
        raise UpdateError("public client did not resolve the published version")
    with tempfile.TemporaryDirectory(prefix="math-public-download-") as tmp:
        payload = download_update(installed, candidate, Path(tmp))
        print("LOCAL_UPDATE_PUBLIC_DOWNLOAD_OK " + candidate.main
              + " " + candidate.manifest.sha256, flush=True)
        if not (payload / "dist/index.html").is_file():
            raise UpdateError("published package is missing the learning entry")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    gate = sub.add_parser("gate")
    gate.add_argument("--commit", required=True)
    release = sub.add_parser("publish")
    release.add_argument("--commit", required=True)
    release.add_argument("--package-dir", type=Path, required=True)
    smoke = sub.add_parser("smoke")
    smoke.add_argument("--commit", required=True)
    smoke.add_argument("--installed", required=True)
    args = parser.parse_args()
    if args.command == "gate":
        require_gates(GitHubReader(), args.commit)
        print("LOCAL_UPDATE_GATES_OK " + args.commit)
    elif args.command == "publish":
        publish(args.package_dir, args.commit)
    else:
        public_download_smoke(args.installed, args.commit)


if __name__ == "__main__":
    main()
