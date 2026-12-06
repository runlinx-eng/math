"""Stable child runner with private ownership proof and parent EOF watchdog."""
import faulthandler
import importlib.util
import os
import socket
import socketserver
import sys
import threading
import traceback


def watch_parent():
    try:
        # A raw OS read never takes the buffered stdin lock during shutdown.
        os.read(sys.stdin.fileno(), 1)
    finally:
        os._exit(0)


def configure_listener(cls):
    """The managed listener binds a numeric IPv4 loopback address only.

    HTTPServer.server_bind also calls socket.getfqdn after TCP bind.
    No DNS lookup is needed for this application. Preserve TCPServer's
    binding semantics and the HTTPServer attributes without that lookup.
    """
    if os.name == "nt":
        # Windows SO_REUSEADDR can permit overlapping listeners.
        cls.allow_reuse_address = False
        cls.allow_reuse_port = False

    def managed_bind(instance):
        if instance.server_address[0] != "127.0.0.1":
            raise ValueError("managed server must bind numeric loopback")
        print("managed child TCP bind begin", flush=True)
        if os.name == "nt":
            instance.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        socketserver.TCPServer.server_bind(instance)
        instance.server_name = "127.0.0.1"
        instance.server_port = instance.server_address[1]
        print("managed child TCP bind complete (no reverse DNS)", flush=True)

    original_activate = cls.server_activate
    def managed_activate(instance):
        print("managed child listen begin", flush=True)
        original_activate(instance)
        print("managed child listen complete", flush=True)

    cls.server_bind = managed_bind
    cls.server_activate = managed_activate


def main():
    # The child writes UTF-8 diagnostics to a redirected file, regardless of
    # the Windows console's default code page or inherited locale.
    sys.stdout.reconfigure(encoding="utf-8", errors="backslashreplace")
    sys.stderr.reconfigure(encoding="utf-8", errors="backslashreplace")
    if len(sys.argv) != 4:
        raise SystemExit("managed child requires server path, port and private probe")
    server, port, probe = sys.argv[1:]
    faulthandler.enable()
    diagnostic = os.environ.get("MATH_UPDATER_DIAGNOSTIC") == "1"
    if diagnostic:
        faulthandler.dump_traceback_later(3, repeat=True)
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
            if diagnostic:
                faulthandler.cancel_dump_traceback_later()
        original_headers(handler)
    module.Handler.end_headers = owned_headers
    configure_listener(module.LocalMathServer)
    sys.argv = [server, "--port", port]
    print("managed child entering server.main", flush=True)
    module.main()


def run_owned_child():
    """Exit this dedicated subprocess without finalizing a blocked watchdog."""
    code = 0
    try:
        main()
    except SystemExit as exc:
        if exc.code is None:
            code = 0
        elif isinstance(exc.code, int):
            code = exc.code if 0 <= exc.code <= 255 else 1
        else:
            print(exc.code, file=sys.stderr, flush=True)
            code = 1
    except KeyboardInterrupt:
        code = 130
    except BaseException:
        traceback.print_exc()
        code = 1
    finally:
        faulthandler.cancel_dump_traceback_later()
        sys.stdout.flush()
        sys.stderr.flush()
        # All handles of this worker are reclaimed by the OS. Do not enter
        # interpreter finalization with the parent watchdog blocked on a pipe.
        os._exit(code)


if __name__ == "__main__":
    run_owned_child()
