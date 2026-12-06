"""Report real runner loopback and unmodified server startup; no gate bypass.

Uses fresh subprocesses and temporary ports only. The existing updater
suite remains the acceptance gate. Observations here isolate runner/network
failures from the managed launcher without changing the production server.
"""
import http.client
import json
from pathlib import Path
import platform
import socket
import subprocess
import sys
import tempfile
import time


BASELINE = r"""
import faulthandler
import runpy
import socket
import sys
faulthandler.enable()
faulthandler.dump_traceback_later(3, repeat=True)
original = socket.getfqdn
def traced(name=""):
    print("baseline getfqdn begin", repr(name), flush=True)
    value = original(name)
    print("baseline getfqdn complete", repr(value), flush=True)
    return value
socket.getfqdn = traced
sys.argv = [sys.argv[1], "--port", sys.argv[2]]
runpy.run_path(sys.argv[0], run_name="__main__")
"""
NUMERIC = r"""
import faulthandler
import socket
import sys
faulthandler.enable()
faulthandler.dump_traceback_later(3, repeat=True)
with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as server:
    print("numeric bind begin", flush=True)
    server.bind(("127.0.0.1", int(sys.argv[1])))
    print("numeric bind complete", flush=True)
    server.listen(4)
    print("numeric listen complete", flush=True)
    server.settimeout(8)
    while True:
        conn, _ = server.accept()
        with conn:
            conn.settimeout(2)
            data = bytearray()
            try:
                while len(data) < len(b"math-probe"):
                    block = conn.recv(len(b"math-probe") - len(data))
                    if not block:
                        break
                    data.extend(block)
                print("numeric request bytes", len(data), flush=True)
                if data == b"math-probe":
                    conn.sendall(b"math-ok")
                    print("numeric response sent", flush=True)
                    break
            except OSError as exc:
                print("numeric peer interrupted", repr(exc), flush=True)
"""


def free_port():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


def numeric_probe(port):
    with socket.create_connection(("127.0.0.1", port), timeout=0.5) as conn:
        conn.sendall(b"math-probe")
        data = bytearray()
        while len(data) < 7:
            block = conn.recv(7 - len(data))
            if not block:
                break
            data.extend(block)
        if bytes(data) != b"math-ok":
            raise ValueError("unexpected echo response")


def http_probe(port):
    conn = http.client.HTTPConnection("127.0.0.1", port, timeout=0.5)
    try:
        conn.request("GET", "/health", headers={"Connection": "close"})
        response = conn.getresponse()
        data = json.loads(response.read(8192))
        if response.status != 200 or data.get("app") != "local-math-explorer":
            raise ValueError("unexpected baseline health")
    finally:
        conn.close()


def observe(label, code, args, probe, flags=()):
    port = free_port()
    result = {"label": label, "healthy": False, "last_error": "no response"}
    with tempfile.TemporaryFile(mode="w+b") as log:
        child = subprocess.Popen(
            [sys.executable, "-I", "-u", "-X", "faulthandler", *flags, "-c",
             code, *args, str(port)], stdin=subprocess.DEVNULL,
            stdout=log, stderr=subprocess.STDOUT, close_fds=True)
        try:
            end = time.monotonic() + 8
            while time.monotonic() < end:
                if child.poll() is not None:
                    result["exit_before_cleanup"] = child.returncode
                    break
                try:
                    probe(port)
                    result["healthy"] = True
                    result["last_error"] = None
                    break
                except (OSError, ValueError, http.client.HTTPException) as exc:
                    result["last_error"] = repr(exc)
                time.sleep(0.05)
        finally:
            if child.poll() is None:
                child.terminate()
                try:
                    child.wait(timeout=3)
                except subprocess.TimeoutExpired:
                    child.kill()
                    child.wait(timeout=3)
            size = log.seek(0, 2)
            log.seek(max(0, size - 16000))
            result["child_log"] = log.read(16000).decode("utf-8", errors="replace")
    print(json.dumps(result, ensure_ascii=True), flush=True)
    return result


def main():
    print(json.dumps({"platform": platform.platform(),
                      "python": sys.version}), flush=True)
    server = Path(__file__).resolve().with_name("server.py")
    observe("numeric TCP child", NUMERIC, [], numeric_probe)
    observe("unmodified server.py", BASELINE, [str(server)], http_probe)
    if sys.platform == "win32":
        observe("unmodified server.py with UTF-8", BASELINE, [str(server)], http_probe,
                flags=("-X", "utf8"))


if __name__ == "__main__":
    main()
