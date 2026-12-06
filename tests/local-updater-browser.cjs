// Issue #516: real maintenance clicks, two exact releases and one browser context.
// Only the remote GitHub transport is simulated; ZIP/build/staging/server/SW are real.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {spawn,execFileSync}=require('node:child_process');
const {chromium}=require('playwright');
const {newDesktopContext}=require('./helpers/standard-desktop-viewport.cjs');
const root=path.resolve(__dirname,'..');
const OLD='d97de3144ea720bcf7a1ad56e3c8e33e482435cf',NEW='bdcb1e3c236fefa0f816c37159f3000aca6089bc';
const key='math-explorer-v2';
const sha=text=>crypto.createHash('sha256').update(text).digest('hex');
const release=commit=>execFileSync('git',['show',commit+':dist/sw.js'],{cwd:root,encoding:'utf8'}).match(/const CACHE\s*=\s*'([^']+)'/)[1];
const checked=[];
const record=(label,details={})=>{checked.push({label,...details});console.log('UPDATER_BROWSER_CHECK '+JSON.stringify({label,...details}));};
const timeout=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function poll(fn,label,ms=90000){
 const end=Date.now()+ms;let last;
 while(Date.now()<end){last=await fn();if(last===true)return;await timeout(250);}
 throw Error(label+' timed out: '+JSON.stringify(last));
}
const out=path.join(root,'verification/local-updater-browser');
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 let browser,context,fixture,maintenance,learning,ready;
 let output='';
 const errors=[];
 try{
  const child=fixture=spawn(process.env.PYTHON||'python3',['-u','tests/updater_browser_fixture.py'],{cwd:root,stdio:['pipe','pipe','pipe']});
  child.stdout.setEncoding('utf8');child.stderr.setEncoding('utf8');
  child.stdout.on('data',data=>{output+=data;process.stdout.write(data);});
  child.stderr.on('data',data=>{output+=data;process.stderr.write(data);});
  ready=await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('fixture startup timed out')),90000);
   const fail=error=>{clearTimeout(timer);reject(error);};
   child.once('error',fail);child.once('exit',code=>fail(Error('fixture exited '+code)));
   child.stdout.on('data',()=>{
    const line=output.split(/\r?\n/).find(x=>x.startsWith('UPDATER_FIXTURE '));
    if(line){clearTimeout(timer);resolve(JSON.parse(line.slice('UPDATER_FIXTURE '.length)));}
   });
  });
  assert.equal(ready.old,OLD);assert.equal(ready.new,NEW);assert.notEqual(release(OLD),release(NEW));
  browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  context=await newDesktopContext(browser,{acceptDownloads:true,serviceWorkers:'allow',reducedMotion:'reduce'});
  await context.addInitScript(()=>{try{window.__beforeApp=localStorage.getItem('math-explorer-v2');}catch{}});
  context.on('page',p=>{
   p.on('pageerror',e=>errors.push(String(e)));
   p.on('dialog',dialog=>dialog.accept());
   p.on('console',message=>{if(message.text().startsWith('MATH_UPDATER_HANDOFF '))console.log(message.text());});
  });
  context.on('serviceworker',worker=>console.log('UPDATER_WORKER '+worker.url()));
  maintenance=await context.newPage();
  await maintenance.goto(ready.origin+'/');
  const current=async commit=>poll(async()=>await maintenance.locator('#current').innerText()===commit&&
      await maintenance.locator('#open').getAttribute('aria-disabled')==='false','maintenance current '+commit,45000);
  const open=async commit=>{
   await current(commit);
   const pagePromise=context.waitForEvent('page',{timeout:15000});
   await maintenance.locator('#open').click();
   const p=learning=await pagePromise;
   try{
    await p.waitForURL(ready.learning+'/#space',{waitUntil:'commit',timeout:110000});
    await p.locator('#space-app.ready').waitFor({timeout:30000});
   }catch(error){
    console.error('UPDATER_HANDOFF_FAILURE '+JSON.stringify({commit,url:p.url(),detail:await p.evaluate(async()=>{
     const reg=await navigator.serviceWorker.getRegistration('/');
     const describe=w=>w?{url:w.scriptURL,state:w.state}:null;
     return {text:document.body?.innerText?.slice(0,500),controller:describe(navigator.serviceWorker.controller),
      active:describe(reg?.active),installing:describe(reg?.installing),waiting:describe(reg?.waiting),keys:await caches.keys()};
    }).catch(e=>({error:String(e)}))}));
    throw error;
   }
   const expected=ready.learning+'/sw.js?release='+encodeURIComponent(release(commit));
   await poll(()=>p.evaluate(async expected=>{
    const reg=await navigator.serviceWorker.getRegistration();
    const worker=navigator.serviceWorker.controller;
    return !!(worker&&worker.scriptURL===expected&&worker.state==='activated'&&worker===reg?.active&&!reg.installing&&!reg.waiting);
   },expected),'exact worker controller '+commit);
   const other=commit===OLD?NEW:OLD;
   // Direct API requests deliberately bypass SW to exercise the real
   // managed server's rejection of stale worker update URLs.
   const stale=await context.request.get(ready.learning+'/sw.js?release='+encodeURIComponent(release(other)));
   assert.equal(stale.status(),409,'outgoing worker URL must not serve current release bytes');
   record('actual learning entry and matching Service Worker',{commit,release:release(commit),staleWorkerRejected:true});
   return p;
  };
  const lesson=async(p,id)=>{
   await p.goto(ready.learning+'/learn.html#'+id);
   await p.waitForFunction(id=>window.mathLesson?.snapshot()?.id===id,id,{timeout:45000});
  };
  const backup=async p=>{
   await p.goto(ready.learning+'/v2.html#trail');
   const dl=p.waitForEvent('download');
   await p.locator('[data-do="export"]').first().click();
   const download=await dl;
   return JSON.parse(fs.readFileSync(await download.path(),'utf8')).state;
  };
  await open(OLD);
  await lesson(learning,'equivalent');
  await learning.locator('#actions [data-do="check"]').click();
  assert.equal(await learning.locator('#scene').getAttribute('data-stage'),'revise');
  await learning.locator('#actions [data-do="hint"]').click();
  for(const [row,index] of [[0,1],[1,2],[2,3]])
   await learning.locator('[data-do="row-part"][data-row="'+row+'"][data-index="'+index+'"]').click();
  await learning.locator('#actions [data-do="check"]').click();
  assert.equal(await learning.locator('#scene').getAttribute('data-stage'),'passed');
  for(const mark of ['4','6']){
   await learning.locator('#actions [data-do="next"]').click();
   await learning.locator('input[data-field="mark"]').fill(mark);
   await learning.locator('#actions [data-do="check"]').click();
   assert.equal(await learning.locator('#scene').getAttribute('data-stage'),'passed');
  }
  await learning.locator('#actions [data-do="next"]').click();
  await learning.locator('#note').fill('同一个整体可以用不同的等分表示。');
  await learning.locator('[data-do="save-note"]').click();
  await learning.locator('#note').fill('尚未提交的本机解释草稿。');
  const beforeBackup=await backup(learning);
  const before=await learning.evaluate(key=>localStorage.getItem(key),key);
  assert.equal(beforeBackup.lessons.equivalent.notes.length,1);
  assert.equal(beforeBackup.lessons.equivalent.draft,'尚未提交的本机解释草稿。');
  assert.deepEqual(beforeBackup,JSON.parse(before));
  record('native attempts, note, draft and exported backup',{storedSha:sha(before)});
  await learning.close();learning=null;
  await maintenance.locator('#check').click();
  await poll(()=>maintenance.locator('#update').isEnabled(),'check verified release');
  assert.equal(await maintenance.locator('#latest').innerText(),NEW);
  await maintenance.locator('#update').click();
  await current(NEW);
  assert.ok((await maintenance.locator('#status').innerText()).includes('更新成功'));
  await maintenance.screenshot({path:path.join(out,'updated-maintenance.png')});
  await open(NEW);
  assert.equal(await learning.evaluate(()=>window.__beforeApp),before,'before new app startup the storage bytes must match');
  assert.deepEqual(await backup(learning),beforeBackup,'actual exported backup must match after update');
  record('update preserves full learning record and backup',{storedSha:sha(before)});
  await context.setOffline(true);
  await lesson(learning,'equivalent');
  const offline=await learning.reload({waitUntil:'commit',timeout:45000});
  assert.ok(offline?.status()===200&&offline.fromServiceWorker());
  await learning.waitForFunction(()=>window.mathLesson?.snapshot()?.id==='equivalent',null,{timeout:45000});
  record('new release works with network offline');
  await context.setOffline(false);
  const preRollback=await learning.evaluate(key=>localStorage.getItem(key),key);
  const preRollbackBackup=await backup(learning);
  const preRollbackRaw=await learning.evaluate(key=>localStorage.getItem(key),key);
  assert.ok(preRollback&&preRollbackRaw);
  await learning.close();learning=null;
  await maintenance.locator('#rollback').click();
  await current(OLD);
  await open(OLD);
  assert.equal(await learning.evaluate(()=>window.__beforeApp),preRollbackRaw,'rollback must preserve stored bytes before old app startup');
  assert.deepEqual(await backup(learning),preRollbackBackup);
  record('manual rollback preserves full learning record and backup',{storedSha:sha(preRollbackRaw)});
  await learning.screenshot({path:path.join(out,'rollback-trail.png')});
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({head:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),fixture:ready,checked,errors,remoteSimulated:true},null,2));
  assert.deepEqual(errors,[],'unexpected page errors');
  console.log('LOCAL_UPDATER_BROWSER_OK '+checked.length);
 }catch(error){
  fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({fixture:ready,checked,errors,error:String(error.stack||error),output},null,2));
  if(learning)await learning.screenshot({path:path.join(out,'failure.png')}).catch(()=>{});
  throw error;
 }finally{
  if(context)await context.close().catch(()=>{});
  if(browser)await browser.close().catch(()=>{});
  if(fixture){fixture.stdin.end();for(let i=0;i<40&&fixture.exitCode===null;i++)await timeout(100);if(fixture.exitCode===null)fixture.kill();}
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
