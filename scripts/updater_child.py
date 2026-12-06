"""Stable child runner with private ownership proof and parent EOF watchdog."""
import importlib.util
import os
import socket
import sys
import threading


def watch_parent():
    try:
        sys.stdin.buffer.read(1)
    finally:
        os._exit(0)


def main():
    if len(sys.argv) != 4:
        raise SystemExit("managed child requires server path, port and private probe")
    server, port, probe = sys.argv[1:]
    threading.Thread(target=watch_parent, daemon=True).start()
    print("managed child loading server", flush=True)
    spec = importlib.util.spec_from_file_location("_managed_math_server", server)
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)

    original_headers = module.Handler.end_headers
    def owned_headers(handler):
        # Prove this exact child answered; never disclose the value on
        # ordinary public /health requests.
        if (handler.path == "/health"
                and handler.headers.get("X-Math-Managed-Probe") == probe):
            handler.send_header("X-Math-Managed-Child", probe)
        original_headers(handler)
    module.Handler.end_headers = owned_headers

    if os.name == "nt":
        # Windows SO_REUSEADDR can allow two processes to bind the same port.
        # Never adopt or replace an unrelated listener.
        cls = module.LocalMathServer
        cls.allow_reuse_address = False
        cls.allow_reuse_port = False
        original_bind = cls.server_bind
        def exclusive_bind(instance):
            instance.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
            original_bind(instance)
        cls.server_bind = exclusive_bind
    sys.argv = [server, "--port", port]
    print("managed child entering server.main", flush=True)
    module.main()


if __name__ == "__main__":
    main()
