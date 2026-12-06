"""Small, self-contained local maintenance screen. No remote resources."""
import html


def page(token, port):
    return TEMPLATE.replace("TOKEN_PLACEHOLDER", html.escape(token, quote=True)).replace(
        "LEARNING_PORT", str(port)).encode("utf-8")


TEMPLATE = """<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="math-update-token" content="TOKEN_PLACEHOLDER">
<title>数学探索 · 软件更新</title>
<style>
:root{font-family:system-ui,-apple-system,"Microsoft YaHei",sans-serif;color:#24322f;background:#f6f7f5;font-size:16px}
body{margin:0}main{max-width:560px;margin:9vh auto;padding:0 24px}
h1{font-size:28px;letter-spacing:.02em;margin:0 0 6px}p{line-height:1.65}
.subtitle,.quiet{color:#5e6b66;font-size:14px}.panel{margin:24px 0;background:#fff;border:1px solid #dce3df;border-radius:14px;padding:24px}
dl{display:grid;grid-template-columns:100px minmax(0,1fr);gap:12px;margin:0 0 22px}dt{color:#59665f}dd{margin:0;overflow-wrap:anywhere;font-family:ui-monospace,monospace;font-size:13px}
.actions{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0}
button,a.button{font:inherit;border:1px solid #aebdb5;border-radius:7px;padding:10px 14px;background:#fff;color:#23352d;text-decoration:none;cursor:pointer}
button.primary,a.primary{background:#205943;color:white;border-color:#205943}button:disabled{opacity:.45;cursor:default}
button:focus-visible,a:focus-visible{outline:3px solid #84b5a1;outline-offset:3px}
#status{min-height:3em;margin:0;font-size:15px}
a:not(.button){color:#205943}#open[aria-disabled=true]{pointer-events:none;opacity:.45}
</style>
<script src="/app.js" defer></script>
</head>
<body><main>
<h1>数学探索</h1><p class="subtitle">本机软件更新</p>
<a id="open" class="button primary" href="http://127.0.0.1:LEARNING_PORT/_math-local-open" target="_blank" rel="noopener noreferrer" aria-disabled="true">打开数学探索</a>
<section class="panel" aria-label="软件更新">
<dl><dt>当前版本</dt><dd id="current">—</dd><dt>GitHub 版本</dt><dd id="latest">—</dd><dt>上一版本</dt><dd id="previous">—</dd></dl>
<p id="status" role="status" aria-live="polite">正在读取本机状态…</p>
<div class="actions">
<button id="check" type="button" disabled>检查更新</button>
<button id="update" class="primary" type="button" disabled>立即更新</button>
<button id="rollback" type="button" disabled>回退上一版本</button>
</div>
<p><a id="changes" href="https://github.com/runlinx-eng/math" target="_blank" rel="noopener noreferrer">查看 GitHub 版本</a></p>
<p class="quiet">更新或回退前，请保存当前学习现场、导出学习备份，并关闭其他数学探索页面。更新不会主动清除浏览器学习记录。完成后重新打开数学探索。</p>
</section>
<p class="quiet">没有网络时可以继续使用本机版本。检查更新不会自动安装。</p>
</main></body></html>
"""


SCRIPT = """'use strict';
const token=document.querySelector('meta[name="math-update-token"]').content;
const el=id=>document.getElementById(id);
let state=null,pending=false;
const sha=x=>typeof x==='string'&&/^[0-9a-f]{40}$/.test(x);
function draw(next){
  state=next;
  for(const key of ['current','latest','previous'])el(key).textContent=sha(next[key])?next[key]:'—';
  el('status').textContent=next.message;
  const enabled=next.running&&!next.busy&&!pending;
  el('check').disabled=!enabled;
  el('update').disabled=!enabled||!next.available||!sha(next.latest);
  el('rollback').disabled=!enabled||!sha(next.previous);
  el('open').setAttribute('aria-disabled',String(!next.running||next.busy||!sha(next.current)));
  if(sha(next.current)){const url=new URL(el('open').href);url.searchParams.set('version',next.current);el('open').href=url.href;}
  el('changes').href='https://github.com/runlinx-eng/math'+(sha(next.latest)?'/commit/'+next.latest:'');
}
el('open').addEventListener('click',e=>{if(el('open').getAttribute('aria-disabled')==='true')e.preventDefault();});
async function refresh(){
  try{
    const r=await fetch('/state',{cache:'no-store',headers:{'X-Math-Update-Token':token}});
    if(!r.ok)throw Error('status');
    draw(await r.json());
  }catch{
    state=null;
    el('status').textContent='本机更新服务未连接。请重新打开启动窗口。';
    for(const id of ['check','update','rollback'])el(id).disabled=true;
    el('open').setAttribute('aria-disabled','true');
  }
}
async function act(action){
  if(!state||pending||state.busy)return;
  const target=action==='update'?state.latest:action==='rollback'?state.previous:null;
  if(action!=='check'&&(!sha(target)||!confirm('确认已保存学习现场、导出备份并关闭其他学习页面？操作将重新启动本机数学探索。')))return;
  pending=true;draw(state);
  try{
    const r=await fetch('/action',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json','X-Math-Update-Token':token},body:JSON.stringify({action,target})});
    if(!r.ok)throw Error('action');
  }catch{el('status').textContent='操作未接受，请检查当前状态后重试。';}
  finally{pending=false;await refresh();}
}
for(const action of ['check','update','rollback'])el(action).addEventListener('click',()=>act(action));
refresh();
setInterval(()=>{if(!pending)refresh();},1000);
"""
