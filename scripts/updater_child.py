"""Stable child runner; exit when the owning controller's private pipe closes."""
import os
import runpy
import sys
import threading


def watch_parent():
    try:
        sys.stdin.buffer.read(1)
    finally:
        os._exit(0)


def main():
    if len(sys.argv) != 3:
        raise SystemExit("managed child requires server path and port")
    server, port = sys.argv[1:]
    threading.Thread(target=watch_parent, daemon=True).start()
    sys.argv = [server, "--port", port]
    runpy.run_path(server, run_name="__main__")


if __name__ == "__main__":
    main()
