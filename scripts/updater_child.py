"""Stable child runner with private ownership proof and parent EOF watchdog."""
import faulthandler
import importlib.util
import json
import os
from pathlib import Path
import re
import secrets
import socket
import socketserver
import sys
import threading
import traceback
from urllib.parse import parse_qs, urlsplit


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



def release_name(root):
    source = (Path(root) / "dist/sw.js").read_text(encoding="utf-8")
    names = re.findall(r"^const CACHE\s*=\s*'(math-explorer-[a-z0-9][a-z0-9-]{3,120})';\s*$",
                       source, flags=re.M)
    if len(names) != 1:
        raise ValueError("missing or ambiguous offline release identity")
    return names[0]


HANDOFF = """<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>数学探索 · 正在打开</title>
<style>body{font:16px system-ui,sans-serif;background:#f6f7f5;color:#24322f;max-width:540px;margin:12vh auto;padding:24px}p{line-height:1.7}button{font:inherit;padding:8px 16px}</style>
</head><body><h1>正在打开数学探索</h1><p id="message" role="status" aria-live="polite">正在确认当前版本的离线资源…</p><button id="retry" hidden>重试</button>
<script nonce="NONCE_PLACEHOLDER">
const expected=CONFIG_PLACEHOLDER;
const status=document.getElementById('message');
const retry=document.getElementById('retry');
const pause=ms=>new Promise(r=>setTimeout(r,ms));
let lastTrace='';
function trace(step,detail={}){
  const text=JSON.stringify({step,...detail});
  if(text!==lastTrace){console.info('MATH_UPDATER_HANDOFF '+text);lastTrace=text;}
}
const describe=worker=>worker?{url:worker.scriptURL,state:worker.state}:null;
function describeRegistration(registration){
  return {controller:describe(navigator.serviceWorker.controller),active:describe(registration?.active),
          installing:describe(registration?.installing),waiting:describe(registration?.waiting)};
}
const workerStatus=worker=>new Promise(resolve=>{
  const ch=new MessageChannel();
  const finish=value=>{clearTimeout(timer);ch.port1.close();resolve(value);};
  const timer=setTimeout(()=>finish(null),1200);
  ch.port1.onmessage=e=>finish(e.data);
  try{worker.postMessage({type:'math-explorer:cache-status'},[ch.port2]);}catch{finish(null);}
});
async function verifyServer(){
  const r=await fetch('/health',{cache:'no-store',signal:AbortSignal.timeout(5000)});
  const data=await r.json();
  if(!r.ok||data.app!=='local-math-explorer'||data.project_root!==expected.root||
     new URL(location.href).searchParams.get('version')!==expected.commit)
    throw Error('installed version changed');
}
async function start(){
  retry.hidden=true;status.textContent='正在确认当前版本的离线资源…';
  try{
    await verifyServer();
    if(!navigator.serviceWorker)throw Error('service worker unavailable');
    const url=new URL('/sw.js?release='+encodeURIComponent(expected.release),location.origin).href;
    const until=Date.now()+90000;
    let registration=null,nextAttempt=0;
    while(Date.now()<until){
      registration=await navigator.serviceWorker.getRegistration('/');
      const worker=navigator.serviceWorker.controller;
      const snapshot=describeRegistration(registration);
      if(worker&&worker.scriptURL===url&&worker.state==='activated'&&registration?.active===worker&&!registration.installing&&!registration.waiting){
        const report=await workerStatus(worker);
        trace('cache-status',{...snapshot,report});
        if(report?.type==='math-explorer:cache-status'&&report.cache===expected.release&&
           report.complete===true&&Number.isInteger(report.total)&&report.total>0&&report.total===report.cached&&
           registration.active===worker&&navigator.serviceWorker.controller===worker&&!registration.installing&&!registration.waiting){
          await verifyServer();
          if(registration.active!==worker||navigator.serviceWorker.controller!==worker)throw Error('worker changed');
          trace('ready',{release:expected.release});
          location.replace('/#space');return;
        }
      }else{
        trace('waiting',snapshot);
      }
      // A browser navigation can start an automatic update of the outgoing
      // worker before this page registers the selected release. Do not race an
      // in-progress installation. If a stale attempt failed, register again
      // within the original deadline, never bypass the exact cache gate.
      if(Date.now()>=nextAttempt&&!registration?.installing&&!registration?.waiting){
        nextAttempt=Date.now()+3000;
        try{
          registration=await navigator.serviceWorker.register(url,{updateViaCache:'none'});
          if(registration.active?.scriptURL===url&&!registration.installing&&!registration.waiting)
            await registration.update();
        }catch(error){trace('registration-error',{message:String(error)});}
      }
      await pause(250);
    }
    throw Error('offline resources incomplete');
  }catch(error){
    trace('failed',{message:String(error),registration:describeRegistration(await navigator.serviceWorker?.getRegistration('/').catch(()=>null))});
    status.textContent='暂时无法确认当前版本的离线资源。学习记录没有被清除。请确认本机服务正在运行后重试。';
    retry.hidden=false;
  }
}
retry.addEventListener('click',start);start();
</script></body></html>"""


def attach_handoff(module, port):
    """Read-only same-origin transition page; never changes learner storage."""
    original_get = module.Handler.do_GET

    def managed_get(handler):
        url = urlsplit(handler.path)
        # All supported release workers bypass /health, including its query.
        # The transition document must come from the running process, never
        # from the outgoing worker's network-first document fallback.
        query = parse_qs(url.query, keep_blank_values=True)
        handoff = url.path == "/health" and "open" in query
        versioned_worker = url.path == "/sw.js" and "release" in query
        if not handoff and not versioned_worker:
            return original_get(handler)
        if handler.headers.get_all("Host") != ["127.0.0.1:" + str(port)]:
            return handler.send_error(403)
        root = Path(module.ROOT)
        commit = root.name.split("-", 1)[0]
        try:
            release = release_name(root)
        except (OSError, ValueError):
            return handler.send_error(503, "Offline release identity unavailable")
        if versioned_worker:
            # An automatic update of an outgoing registration must not install
            # this slot's worker under the outgoing release's script URL.
            if query != {"release": [release]}:
                return handler.send_error(409, "Offline release no longer installed")
            body = (root / "dist/sw.js").read_bytes()
            handler.send_response(200)
            handler.send_header("Content-Type", "text/javascript; charset=utf-8")
            handler.send_header("Content-Length", str(len(body)))
            handler.send_header("Cache-Control", "no-store")
            handler.end_headers()
            handler.wfile.write(body)
            return
        if (not re.fullmatch(r"[0-9a-f]{40}", commit)
                or query != {"open": ["1"], "version": [commit]}):
            return handler.send_error(409, "Return to the local maintenance page")
        nonce = secrets.token_hex(16)
        config = json.dumps(dict(root=str(root), commit=commit, release=release),
                            ensure_ascii=True).replace("<", "\\u003c")
        body = HANDOFF.replace("NONCE_PLACEHOLDER", nonce).replace(
            "CONFIG_PLACEHOLDER", config).encode("utf-8")
        handler.send_response(200)
        handler.send_header("Content-Type", "text/html; charset=utf-8")
        handler.send_header("Content-Length", str(len(body)))
        handler.send_header("Cache-Control", "no-store")
        handler.send_header("X-Frame-Options", "DENY")
        handler.send_header("Content-Security-Policy",
                            "default-src 'none'; script-src 'nonce-" + nonce +
                            "'; style-src 'unsafe-inline'; connect-src 'self'; "
                            "worker-src 'self'; frame-ancestors 'none'; base-uri 'none'")
        handler.end_headers()
        handler.wfile.write(body)

    module.Handler.do_GET = managed_get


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
    attach_handoff(module, port)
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
