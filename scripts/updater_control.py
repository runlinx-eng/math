"""Opt-in managed installation and local maintenance controller (#516).

Run the controller from a trusted initial checkout only to initialize a
separate installation. Its copied controller lives outside version payloads.
The maintenance origin stays alive while the learning child restarts.
"""
import argparse
import hashlib
import hmac
import http.server
import json
import os
from pathlib import Path
import queue
import secrets
import shutil
import socket
import socketserver
import sys
import tempfile
import threading
import webbrowser

from updater import Manifest, UpdateError, _hex, stage_package
from updater_install import Install, Supervisor
from updater_child import release_name
from updater_remote import check_update, download_package, download_update, MANIFEST, PACKAGE
from updater_ui import page, SCRIPT

CONTROLLER_FILES = ("updater.py", "updater_remote.py", "updater_install.py",
                    "updater_child.py", "updater_control.py", "updater_ui.py")
MAX_REQUEST = 1024
CANDIDATE_MESSAGES = {
    "current": "当前已是最新版本。",
    "available": "有通过检查的更新，可以下载并安装。",
    "blocked": "版本不是当前安装的后续版本，已阻止更新。",
    "waiting": "最新主线尚未通过检查，请继续使用当前版本。",
}


def dist_signature(root):
    root = Path(root) / "dist"
    result = {}
    for file in sorted(root.rglob("*")):
        if file.is_file():
            with file.open("rb") as stream:
                result[file.relative_to(root).as_posix()] = hashlib.file_digest(stream, "sha256").hexdigest()
    return result


def verify_transition(old_root, new_root):
    """Never reuse an offline release identity for changed frontend bytes."""
    old_release, new_release = release_name(old_root), release_name(new_root)
    if old_release == new_release and dist_signature(old_root) != dist_signature(new_root):
        raise UpdateError("changed application reuses an existing offline release identity")


class Controller:
    """HTTP threads only submit commands; the owner thread executes them."""
    def __init__(self, install, supervisor, transport=None):
        self.install = install
        self.supervisor = supervisor
        self.transport = transport
        self.lock = threading.Lock()
        self.tasks = queue.Queue(maxsize=1)
        self.candidate = None
        self.state = dict(current=None, previous=None, latest=None, available=False,
                          busy=False, running=False, message="可以检查更新。")
        self.refresh()

    def refresh(self):
        active, previous = self.install.read()
        child = self.supervisor.child
        with self.lock:
            self.state.update(current=active.commit if active else None,
                              previous=previous.commit if previous else None,
                              running=bool(active and self.supervisor.running == active
                                           and child is not None and child.poll() is None))

    def snapshot(self):
        with self.lock:
            return dict(self.state)

    def submit(self, request):
        if (not isinstance(request, dict) or set(request) != {"action", "target"}
                or request["action"] not in ("check", "update", "rollback")):
            raise UpdateError("invalid action")
        action, target = request["action"], request["target"]
        with self.lock:
            if self.state["busy"] or not self.state["running"]:
                raise UpdateError("controller not ready")
            candidate = self.candidate
            if action == "check" and target is not None:
                raise UpdateError("unexpected check target")
            if action == "update" and (candidate is None or candidate.status != "available"
                    or not _hex(target, 40) or target != candidate.main):
                raise UpdateError("check for the selected version again")
            if action == "rollback" and (not _hex(target, 40)
                    or target != self.state["previous"]):
                raise UpdateError("no matching previous version")
            self.state.update(busy=True, available=False, message={
                "check": "正在检查 GitHub…",
                "update": "正在下载并验证更新，现有版本暂不受影响…",
                "rollback": "正在恢复上一版本…",
            }[action])
            self.tasks.put_nowait((action, target, candidate))

    def run_one(self, timeout=0.25):
        try:
            action, target, candidate = self.tasks.get(timeout=timeout)
        except queue.Empty:
            self.refresh()
            return False
        message = ""
        latest = None
        result = None
        payload = None
        try:
            active, previous = self.install.read()
            if active is None or self.supervisor.running != active:
                raise UpdateError("no active version")
            if action == "check":
                result = check_update(active.commit, self.transport)
                latest = result.main
                message = CANDIDATE_MESSAGES[result.status]
            elif action == "update":
                payload, manifest = download_update(active.commit, candidate, self.install.staging,
                                                    self.transport)
                verify_transition(self.install.path(active), payload)
                version = self.install.adopt(payload, manifest)
                with self.lock:
                    self.state["message"] = "下载验证完成，正在启动新版本…"
                self.supervisor.activate(version)
                latest = version.commit
                message = "更新成功。请重新打开数学探索。"
            else:
                if previous is None or previous.commit != target:
                    raise UpdateError("previous version changed")
                verify_transition(self.install.path(active), self.install.path(previous))
                self.supervisor.rollback()
                message = "已回到上一版本。请重新打开数学探索。"
        except Exception as exc:
            # Avoid reflecting URLs, filesystem paths, or untrusted exception text.
            print("Local update operation failed:", type(exc).__name__, flush=True)
            message = ("检查失败，原版本未更改。请检查网络后重试。" if action == "check"
                       else "操作失败。已停止本次操作，请检查当前版本。")
        finally:
            if payload is not None:
                try:
                    if payload.exists():
                        shutil.rmtree(payload.parent)  # rejected, unadopted staging result
                    else:
                        payload.parent.rmdir()
                except OSError:
                    pass
            self.refresh()
            with self.lock:
                if not self.state["running"]:
                    message = "本机学习服务未启动。请查看启动窗口，不要清理学习数据。"
                self.candidate = result
                self.state.update(busy=False, latest=latest,
                                  available=bool(result and result.status == "available"),
                                  message=message)
            self.tasks.task_done()
        return True


class MaintenanceServer(http.server.ThreadingHTTPServer):
    daemon_threads = True

    def __init__(self, controller):
        self.controller = controller
        self.token = secrets.token_hex(32)
        super().__init__(("127.0.0.1", 0), MaintenanceHandler)
        self.origin = "http://127.0.0.1:%d" % self.server_address[1]
        self.host = self.origin.removeprefix("http://")

    def server_bind(self):
        # Same numeric loopback contract as the tested managed child.
        if os.name == "nt":
            self.allow_reuse_address = False
            self.allow_reuse_port = False
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        socketserver.TCPServer.server_bind(self)
        self.server_name = "127.0.0.1"
        self.server_port = self.server_address[1]


class MaintenanceHandler(http.server.BaseHTTPRequestHandler):
    def setup(self):
        super().setup()
        self.connection.settimeout(5)

    def log_message(self, *args):
        pass

    def one_header(self, name):
        values = self.headers.get_all(name, [])
        return values[0] if len(values) == 1 else None

    def allowed_host(self):
        return self.one_header("Host") == self.server.host

    def authorized(self):
        token = self.one_header("X-Math-Update-Token")
        return (self.allowed_host() and isinstance(token, str)
                and len(token) == len(self.server.token)
                and hmac.compare_digest(token.encode("utf-8"), self.server.token.encode()))

    def respond(self, status, body, content_type="application/json; charset=utf-8"):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Content-Security-Policy",
                         "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; "
                         "connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; "
                         "form-action 'none'; worker-src 'none'")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
        self.send_header("Connection", "close")
        self.end_headers()
        self.close_connection = True
        self.wfile.write(body)

    def json_response(self, status, data):
        self.respond(status, json.dumps(data, ensure_ascii=False).encode("utf-8"))

    def deny(self):
        self.json_response(403, {"error": "request rejected"})

    def do_GET(self):
        if not self.allowed_host():
            return self.deny()
        if self.path == "/":
            self.respond(200, page(self.server.token, self.server.controller.supervisor.port),
                         "text/html; charset=utf-8")
        elif self.path == "/app.js":
            self.respond(200, SCRIPT.encode("utf-8"), "application/javascript; charset=utf-8")
        elif self.path == "/state" and self.authorized():
            self.json_response(200, self.server.controller.snapshot())
        else:
            self.json_response(404, {"error": "not found"})

    def do_POST(self):
        if (self.path != "/action" or not self.authorized()
                or self.one_header("Origin") != self.server.origin
                or self.one_header("Content-Type") != "application/json"
                or self.headers.get_all("Transfer-Encoding")):
            return self.deny()
        length = self.one_header("Content-Length")
        if not length or not length.isascii() or not length.isdecimal() or len(length) > 4:
            return self.json_response(400, {"error": "invalid length"})
        size = int(length)
        if not 0 < size <= MAX_REQUEST:
            return self.json_response(400, {"error": "invalid length"})
        try:
            raw = self.rfile.read(size)
            if len(raw) != size:
                raise ValueError("incomplete request")
            self.server.controller.submit(json.loads(raw))
        except (ValueError, UnicodeError, OSError, UpdateError):
            return self.json_response(409, {"error": "operation rejected"})
        self.json_response(202, {"accepted": True})


def bootstrap(root, package_dir, expected_commit):
    """Explicit first install from a locally trusted package and controller source."""
    if not _hex(expected_commit, 40):
        raise UpdateError("initial installation requires a full trusted commit SHA")
    package_dir = Path(package_dir)
    with (package_dir / MANIFEST).open("rb") as f:
        data = f.read(16385)
    if len(data) > 16384:
        raise UpdateError("manifest too large")
    manifest = Manifest.parse(json.loads(data))
    if manifest.commit != expected_commit:
        raise UpdateError("initial manifest does not match trusted commit")
    install = Install.create(root)
    with install:
        payload = stage_package(package_dir / PACKAGE, manifest, expected_commit, install.staging)
        release_name(payload)
        version = install.adopt(payload, manifest)
        payload.parent.rmdir()
        # No existing installation is replaced. Actual activation is verified
        # by Supervisor.start at first launch, without touching any old service.
        install.save(version, None)
        controller_dir = install.root / "controller"
        controller_dir.mkdir()
        source = Path(__file__).resolve().parent
        for filename in CONTROLLER_FILES:
            shutil.copyfile(source / filename, controller_dir / filename)
        mac = install.root / "启动数学探索.command"
        mac.write_text(
            '#!/bin/zsh\ncd -- "${0:A:h}" || exit 1\n'
            'if command -v python3 >/dev/null 2>&1; then\n'
            '  python3 controller/updater_control.py run --open\n'
            'elif [[ -x /opt/homebrew/bin/python3 ]]; then\n'
            '  /opt/homebrew/bin/python3 controller/updater_control.py run --open\n'
            'else\n  print "Python 3.11+ is required."\n  read "reply?Press Enter."\nfi\n',
            encoding="utf-8")
        mac.chmod(0o755)
        windows = install.root / "Start Math Explorer.cmd"
        windows.write_text(
            '@echo off\ncd /d "%~dp0"\nwhere py >nul 2>nul\n'
            'if errorlevel 1 (\n  python controller\\updater_control.py run --open\n'
            ') else (\n  py -3 controller\\updater_control.py run --open\n)\n'
            'if errorlevel 1 pause\n', encoding="ascii")
    return install.root


def install_from_main(root, transport=None):
    """One-time install from a trusted copy of the controller, without Git."""
    candidate = check_update(None, transport)
    if candidate.status != "available":
        raise UpdateError("latest main has not passed Required")
    with tempfile.TemporaryDirectory(prefix="math-install-") as tmp:
        download_package(None, candidate, tmp, transport)
        return bootstrap(root, tmp, candidate.main)


def run(root, port=43827, open_browser=False):
    with Install(root) as install, Supervisor(install, port) as supervisor:
        supervisor.start()
        controller = Controller(install, supervisor)
        with MaintenanceServer(controller) as server:
            thread = threading.Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                print("本机维护：" + server.origin + "/", flush=True)
                print("数学探索：http://127.0.0.1:%d/#space" % port, flush=True)
                if open_browser:
                    webbrowser.open(server.origin + "/")
                while True:
                    controller.run_one()
            except KeyboardInterrupt:
                pass
            finally:
                server.shutdown()
                thread.join(timeout=3)


def main():
    if sys.version_info < (3, 11):
        raise SystemExit("Python 3.11 or newer is required.")
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="backslashreplace")
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    init = sub.add_parser("init")
    init.add_argument("--root", type=Path, required=True)
    init.add_argument("--package-dir", type=Path, required=True)
    init.add_argument("--commit", required=True)
    first = sub.add_parser("install")
    first.add_argument("--root", type=Path, required=True)
    start = sub.add_parser("run")
    start.add_argument("--port", type=int, default=43827)
    start.add_argument("--open", action="store_true")
    args = parser.parse_args()
    if args.command == "init":
        print("初始化完成：" + str(bootstrap(args.root, args.package_dir, args.commit)))
    elif args.command == "install":
        print("初始化完成：" + str(install_from_main(args.root)))
    else:
        root = Path(__file__).resolve().parent.parent
        if Path(__file__).resolve().parent.name != "controller":
            raise SystemExit("Use the controller copied to the separate installation.")
        run(root, args.port, args.open)


if __name__ == "__main__":
    main()
