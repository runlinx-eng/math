"""Browser-only fixture: two exact Git archives via simulated GitHub transport.
Never included in a release and never used with an existing learner profile.
"""
import hashlib
import json
from pathlib import Path
import socket
import sys
import tempfile
import threading

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import test_updater_remote as remote_fixture
from build_local_update import build
from updater_control import Controller, MaintenanceServer, bootstrap
from updater_install import Install, Supervisor
from updater_remote import PACKAGE, MANIFEST

OLD = "d97de3144ea720bcf7a1ad56e3c8e33e482435cf"
NEW = "bdcb1e3c236fefa0f816c37159f3000aca6089bc"


def main():
    repo = Path(__file__).resolve().parents[1]
    with tempfile.TemporaryDirectory(prefix="math-updater-browser-") as tmp:
        root = Path(tmp)
        build(repo, OLD, root / "old")
        build(repo, NEW, root / "new")
        managed = bootstrap(root / "managed", root / "old", OLD)
        remote_fixture.OLD, remote_fixture.NEW = OLD, NEW
        remote_fixture.TAG = remote_fixture.r.tag_for(NEW)
        remote = remote_fixture.FakeTransport()
        remote.main = NEW
        remote.tag_sha = NEW
        remote.package = (root / "new" / PACKAGE).read_bytes()
        remote.manifest = (root / "new" / MANIFEST).read_bytes()
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            port = sock.getsockname()[1]
        with Install(managed) as install, Supervisor(install, port) as supervisor:
            supervisor.start()
            controller = Controller(install, supervisor, remote)
            with MaintenanceServer(controller) as server:
                thread = threading.Thread(target=server.serve_forever, daemon=True)
                thread.start()
                stopped = threading.Event()
                threading.Thread(target=lambda: (sys.stdin.buffer.read(1), stopped.set()),
                                 daemon=True).start()
                try:
                    print("UPDATER_FIXTURE " + json.dumps(dict(
                        origin=server.origin, learning="http://127.0.0.1:%d" % port,
                        old=OLD, new=NEW,
                        old_digest=hashlib.sha256((root / "old" / PACKAGE).read_bytes()).hexdigest(),
                        new_digest=hashlib.sha256(remote.package).hexdigest())), flush=True)
                    while not stopped.is_set():
                        controller.run_one()
                finally:
                    server.shutdown()
                    thread.join(timeout=3)


if __name__ == "__main__":
    main()
