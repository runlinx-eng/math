#!/usr/bin/env python3
"""Update a clean main checkout through Git, then run the existing local server."""
import os
from pathlib import Path
import socket
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
PORT = 43827
ORIGINS = {
    "https://github.com/runlinx-eng/math",
    "https://github.com/runlinx-eng/math.git",
    "git@github.com:runlinx-eng/math",
    "git@github.com:runlinx-eng/math.git",
    "ssh://git@github.com/runlinx-eng/math",
    "ssh://git@github.com/runlinx-eng/math.git",
}


class UpdateError(RuntimeError):
    pass


def git(root, *args):
    try:
        return subprocess.run(
            ["git", *args], cwd=root, check=True, capture_output=True,
            encoding="utf-8", errors="replace", timeout=120,
            env={**os.environ, "GIT_TERMINAL_PROMPT": "0"},
        ).stdout.strip()
    except FileNotFoundError as exc:
        raise UpdateError("没有找到 Git。请先安装 Git。") from exc
    except (subprocess.CalledProcessError, subprocess.TimeoutExpired) as exc:
        raise UpdateError("Git 操作失败：" + args[0] + "。请在终端检查 Git 状态或网络。") from exc


def clean_main(root):
    if Path(git(root, "rev-parse", "--show-toplevel")).resolve() != root.resolve():
        raise UpdateError("请在数学探索的 Git 仓库根目录运行。")
    if git(root, "branch", "--show-current") != "main":
        raise UpdateError("当前不是 main 分支。请先处理开发分支。")
    if git(root, "status", "--porcelain=v1", "--untracked-files=normal"):
        raise UpdateError("本地有未提交或未跟踪的文件。请先自行处理，不会自动删除或覆盖。")
    return git(root, "rev-parse", "HEAD")


def require_stopped(port):
    # Probe actual bind availability. A Windows connect to an unused port can
    # time out rather than return ECONNREFUSED. Never share an occupied port.
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as probe:
            if os.name == "nt":
                probe.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
            else:
                probe.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            probe.bind(("127.0.0.1", port))
    except OSError as exc:
        raise UpdateError("本机数学探索或其他程序仍在使用端口，或端口无法绑定。请先关闭原启动窗口。") from exc


def update(root=ROOT, port=PORT):
    root = Path(root).resolve()
    require_stopped(port)
    before = clean_main(root)
    if git(root, "config", "--get", "remote.origin.url") not in ORIGINS:
        raise UpdateError("origin 不是 runlinx-eng/math 的标准 GitHub 地址，不会更新。")
    git(root, "fetch", "--no-tags", "origin", "refs/heads/main")
    target = git(root, "rev-parse", "FETCH_HEAD")
    if clean_main(root) != before:
        raise UpdateError("获取更新期间本地版本发生变化，请重新检查。")
    require_stopped(port)
    if target != before:
        try:
            git(root, "merge-base", "--is-ancestor", before, target)
        except UpdateError as exc:
            raise UpdateError("本地有独立提交或与远端分叉；不会强制覆盖。") from exc
        git(root, "merge", "--ff-only", "--no-overwrite-ignore", target)
    if git(root, "rev-parse", "HEAD") != target:
        raise UpdateError("更新后版本不匹配，请检查 Git 状态。")
    return before, target


def main():
    # Windows redirected output may default to a legacy code page.
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="backslashreplace")
    print("正在检查本地仓库并获取 GitHub main…", flush=True)
    try:
        before, after = update()
    except UpdateError as exc:
        print("未启动：" + str(exc), file=sys.stderr, flush=True)
        return 1
    print(("已是最新版本：" if before == after else "更新成功：") + after[:12], flush=True)
    return subprocess.call([sys.executable, str(ROOT / "scripts/server.py"), "--open"],
                           cwd=ROOT, env={**os.environ, "PYTHONIOENCODING": "utf-8"})


if __name__ == "__main__":
    raise SystemExit(main())
