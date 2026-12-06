"""Candidate GitHub release resolver and bounded HTTPS downloader (#516).

Trust boundary: fixed public repository, HTTPS, exact main/CI/tag/asset
identity. No credentials, shell commands, installation or UI entrypoints.
A repository compromise is not addressed by digest checking alone.
"""
from dataclasses import dataclass
import hashlib
import io
import json
from pathlib import Path
import tempfile
import time
from urllib.error import HTTPError
from urllib.parse import urlsplit
from urllib.request import (Request, HTTPRedirectHandler, build_opener,
                            ProxyHandler)

from updater import (Manifest, UpdateError, REPOSITORY, MAX_ARCHIVE,
                     CHUNK, _hex, stage_package)

API = "https://api.github.com/repos/" + REPOSITORY
WEB = "https://github.com/" + REPOSITORY
REQUIRED_WORKFLOW = ".github/workflows/pull-request-baseline.yml"
PACKAGE = "math-explorer.zip"
MANIFEST = "manifest.json"
MAX_JSON = 4 * 1024 * 1024
MAX_MANIFEST = 16 * 1024
CDN = {"release-assets.githubusercontent.com", "objects.githubusercontent.com"}


def tag_for(sha):
    if not _hex(sha, 40):
        raise UpdateError("invalid release commit")
    return "local-update-" + sha


def _https_host(url):
    p = urlsplit(url)
    if (p.scheme != "https" or p.username is not None or p.password is not None
            or p.port not in (None, 443) or p.fragment):
        raise UpdateError("unsafe update URL")
    return p.hostname


class _Redirects(HTTPRedirectHandler):
    def __init__(self, allowed):
        super().__init__()
        self.allowed = allowed

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if _https_host(newurl) not in self.allowed:
            raise UpdateError("unexpected update redirect")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


class Transport:
    """Fixed endpoints; bounded response bytes and time checks per read."""
    def __init__(self):
        self.api = build_opener(ProxyHandler({}), _Redirects(set()))
        self.assets = build_opener(ProxyHandler({}), _Redirects(CDN))

    def _copy(self, opener, url, out, limit, deadline, hosts):
        if _https_host(url) not in hosts:
            raise UpdateError("unexpected update host")
        request = Request(url, headers={
            "User-Agent": "math-explorer-local-updater",
            "Accept-Encoding": "identity",
            "Accept": "application/vnd.github+json" if opener is self.api else "*/*",
        })
        end = time.monotonic() + deadline
        with opener.open(request, timeout=10) as response:
            if _https_host(response.geturl()) not in hosts or response.status != 200:
                raise UpdateError("unexpected update response")
            if response.headers.get("Content-Encoding", "identity").lower() != "identity":
                raise UpdateError("unexpected response encoding")
            declared = response.headers.get("Content-Length")
            if declared is not None and (not declared.isdecimal() or int(declared) > limit):
                raise UpdateError("update response too large")
            count = 0
            digest = hashlib.sha256()
            while True:
                if time.monotonic() > end:
                    raise UpdateError("update download deadline exceeded")
                block = response.read1(min(CHUNK, limit - count + 1))
                if not block:
                    break
                count += len(block)
                if count > limit:
                    raise UpdateError("update response too large")
                digest.update(block)
                out.write(block)
            if time.monotonic() > end:
                raise UpdateError("update download deadline exceeded")
            if declared is not None and count != int(declared):
                raise UpdateError("incomplete update response")
            return count, digest.hexdigest()

    def json(self, path, missing_ok=False):
        # Paths are assembled exclusively by the fixed resolver below.
        out = io.BytesIO()
        try:
            self._copy(self.api, API + path, out, MAX_JSON, 30, {"api.github.com"})
        except HTTPError as error:
            if missing_ok and error.code == 404:
                return None
            raise
        value = json.loads(out.getvalue())
        if not isinstance(value, dict):
            raise UpdateError("invalid GitHub API response")
        return value

    def asset(self, sha, name, size, digest, out):
        if (name not in (MANIFEST, PACKAGE) or type(size) is not int
                or not 0 < size <= (MAX_MANIFEST if name == MANIFEST else MAX_ARCHIVE)
                or not _hex(digest, 64)):
            raise UpdateError("invalid release asset")
        url = WEB + "/releases/download/" + tag_for(sha) + "/" + name
        actual = self._copy(self.assets, url, out, size, 300, {"github.com"} | CDN)
        if actual != (size, digest):
            raise UpdateError("release asset size or digest mismatch")


@dataclass(frozen=True)
class Candidate:
    status: str
    main: str
    manifest: Manifest | None = None
    reason: str = ""


def _main(transport):
    branch = transport.json("/branches/main")
    sha = branch.get("commit", {}).get("sha")
    if not _hex(sha, 40) or branch.get("name") != "main":
        raise UpdateError("invalid main response")
    return sha


def _ci_ok(transport, sha):
    path = ("/actions/workflows/pull-request-baseline.yml/runs"
            "?branch=main&event=push&head_sha=" + sha + "&per_page=100")
    result = transport.json(path)
    runs = result.get("workflow_runs")
    total = result.get("total_count")
    if not isinstance(runs, list) or type(total) is not int or total != len(runs):
        return False
    matching = [r for r in runs if
                r.get("head_sha") == sha and r.get("head_branch") == "main"
                and r.get("event") == "push"
                and r.get("path") == REQUIRED_WORKFLOW
                and r.get("repository", {}).get("full_name") == REPOSITORY
                and r.get("head_repository", {}).get("full_name") == REPOSITORY]
    if not matching or any(type(r.get("run_number")) is not int
                           or type(r.get("run_attempt")) is not int
                           or type(r.get("id")) is not int for r in matching):
        return False
    latest = max(matching, key=lambda r: (r["run_number"], r["run_attempt"]))
    if latest.get("status") != "completed" or latest.get("conclusion") != "success":
        return False
    # Explicitly require the actual Required job, not only the workflow's badge.
    jobs = transport.json("/actions/runs/%d/attempts/%d/jobs?per_page=100"
                          % (latest["id"], latest["run_attempt"]))
    items = jobs.get("jobs")
    if (not isinstance(items, list) or type(jobs.get("total_count")) is not int
            or jobs["total_count"] != len(items)):
        return False
    required = [j for j in items if j.get("name") == "required-checks"]
    return (len(required) == 1 and required[0].get("head_sha") == sha
            and required[0].get("status") == "completed"
            and required[0].get("conclusion") == "success")


def _asset_meta(release, name):
    assets = release.get("assets")
    if not isinstance(assets, list):
        raise UpdateError("invalid release assets")
    matches = [a for a in assets if a.get("name") == name]
    if len(matches) != 1:
        raise UpdateError("missing or ambiguous release asset")
    a = matches[0]
    digest = a.get("digest")
    size = a.get("size")
    if (a.get("state") != "uploaded" or not isinstance(digest, str)
            or not digest.startswith("sha256:") or not _hex(digest[7:], 64)
            or type(size) is not int
            or not 0 < size <= (MAX_MANIFEST if name == MANIFEST else MAX_ARCHIVE)):
        raise UpdateError("unverified release asset metadata")
    return size, digest[7:]


def check_update(installed, transport=None):
    """Network errors propagate; callers display them and leave installed code alone."""
    if not _hex(installed, 40):
        raise UpdateError("invalid installed commit")
    t = transport if transport is not None else Transport()
    main = _main(t)
    if main == installed:
        return Candidate("current", main)
    comparison = t.json("/compare/" + installed + "..." + main, missing_ok=True)
    if (not comparison or comparison.get("status") != "ahead"
            or comparison.get("merge_base_commit", {}).get("sha") != installed
            or comparison.get("base_commit", {}).get("sha") != installed):
        return Candidate("blocked", main, reason="not a forward update")
    if not _ci_ok(t, main):
        return Candidate("waiting", main, reason="main Required not verified")
    tag = tag_for(main)
    release = t.json("/releases/tags/" + tag, missing_ok=True)
    if release is None:
        return Candidate("waiting", main, reason="no published update package")
    if (release.get("tag_name") != tag or release.get("draft") is not False
            or release.get("prerelease") is not False):
        raise UpdateError("unexpected release identity")
    ref = t.json("/git/ref/tags/" + tag)
    obj = ref.get("object", {})
    if (ref.get("ref") != "refs/tags/" + tag or obj.get("type") != "commit"
            or obj.get("sha") != main):
        raise UpdateError("release tag not pinned to verified main")
    msize, mdigest = _asset_meta(release, MANIFEST)
    psize, pdigest = _asset_meta(release, PACKAGE)
    raw = io.BytesIO()
    t.asset(main, MANIFEST, msize, mdigest, raw)
    manifest = Manifest.parse(json.loads(raw.getvalue()))
    if (manifest.commit, manifest.size, manifest.sha256) != (main, psize, pdigest):
        raise UpdateError("release manifest does not match GitHub asset metadata")
    if _main(t) != main:
        return Candidate("waiting", main, reason="main changed during check")
    return Candidate("available", main, manifest)


def download_update(installed, candidate, staging_root, transport=None):
    """Recheck release before and after download; stage only, never activate."""
    t = transport if transport is not None else Transport()
    fresh = check_update(installed, t)
    if (candidate.status != "available" or fresh.status != "available"
            or candidate.main != fresh.main or candidate.manifest != fresh.manifest):
        raise UpdateError("selected release is no longer available")
    m = fresh.manifest
    root = Path(staging_root)
    root.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="download-", dir=root) as tmp:
        archive = Path(tmp) / PACKAGE
        with archive.open("xb") as out:
            t.asset(m.commit, PACKAGE, m.size, m.sha256, out)
        if check_update(installed, t) != fresh:
            raise UpdateError("release changed during download")
        return stage_package(archive, m, fresh.main, root)
