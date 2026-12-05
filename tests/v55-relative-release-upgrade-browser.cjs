// Test four prior official V55 releases and the validated layout-fast candidate -> combined release, same HTTP origin and
// real persistent Chromium profile. The straight-edge case uses actual old UI to
// save a question and activate the old orientation. No fake learner backup, cache bypass,
// forced unregister, worker injection or manual deletion of Cache Storage.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {chromium}=require(process.env.MATH_PLAYWRIGHT_MODULE||'playwright');
const {newDesktopContext}=require('./helpers/standard-desktop-viewport.cjs');
const baseline=process.env.MATH_V55_UPGRADE_BASELINE;
if(!baseline){
 for(const name of ['guide-lock','relative','straight','label-opacity','layout-fast']){
   execFileSync(process.execPath,[__filename],{env:{...process.env,MATH_V55_UPGRADE_BASELINE:name},stdio:'inherit'});
 }
 process.exit(0);
}
assert.ok(['guide-lock','relative','straight','label-opacity','layout-fast'].includes(baseline),'known exact previous release');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification/v55-relative-release-upgrade',baseline==='relative'?'':baseline);
const previous=({
 'guide-lock':'c5de87385042553f26e837b7f4659288e0579525',
 relative:'45bf738c25abe874eb35b242859ef0b5c4f76ce8',
 straight:'d6838c311af3a8c53c46725307ac6962d8b9f615',
 'label-opacity':'953399950952f9bfeea2a17c0fd6474d547c7362',
 'layout-fast':'e8517b4ce5515b007785a21a05f17b3d7236aebd'
})[baseline];
const checkout=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
const releaseOf=dir=>fs.readFileSync(path.join(dir,'dist/sw.js'),'utf8').match(/^const CACHE\s*=\s*'([^']+)'/m)?.[1];
const read=page=>page.evaluate(()=>localStorage.getItem('math-explorer-v2'));
const check=(ok,label)=>{assert.ok(ok,label);checks.push(label)};
const checks=[],errors=[];
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.wav':'audio/wav','.woff2':'font/woff2'};
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function ready(page,name,exactURL=false){
 const until=Date.now()+120000;let last;
 while(Date.now()<until){
   // Explicitly await the async probe; do not treat a Promise as a ready result.
   last=await page.evaluate(async({name,exactURL})=>{
     const reg=await navigator.serviceWorker.getRegistration(),worker=navigator.serviceWorker.controller;
     const state={ready:false,url:worker?.scriptURL,state:worker?.state,keys:await caches.keys()};
     if(!worker||worker!==reg?.active||worker.state!=='activated'||reg.installing||reg.waiting||!state.keys.includes(name))return state;
     if(exactURL&&worker.scriptURL!==new URL('sw.js?release='+encodeURIComponent(name),location.href).href)return state;
     const status=await new Promise(resolve=>{
       const c=new MessageChannel(),finish=v=>{clearTimeout(timer);c.port1.close();resolve(v)};
       const timer=setTimeout(()=>finish(null),1500);
       c.port1.onmessage=e=>finish(e.data);
       try{worker.postMessage({type:'math-explorer:cache-status'},[c.port2])}catch{finish(null)}
     });
     return {...state,status,ready:status?.type==='math-explorer:cache-status'&&status.cache===name&&status.complete===true&&status.total>0&&status.cached===status.total&&navigator.serviceWorker.controller===worker&&reg.active===worker&&!reg.waiting&&!reg.installing};
   },{name,exactURL});
   if(last.ready===true)return last;
   await delay(200);
 }
 throw Error('release not activated and complete: '+name+' '+JSON.stringify(last));
}
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'math-v55-real-upgrade-')),oldDir=path.join(temp,'previous'),profile=path.join(temp,'profile');
 let server,ctx,page,oldAdded=false,servingNew=false,offline=false,base,oldRelease,newRelease,oldQuestion=null;
 const observe=p=>{p.on('pageerror',e=>errors.push(String(e)));return p;};
 const launch=async(disconnected=false)=>{
   // Apply the standard viewport factory to the persistent-profile launcher.
   // The adapter changes only context creation, never profile persistence.
   const persistentBrowser={newContext:options=>chromium.launchPersistentContext(profile,options)};
   const c=await newDesktopContext(persistentBrowser,{headless:true,serviceWorkers:'allow',offline:disconnected,reducedMotion:'reduce',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader'],...(process.env.MATH_CHROMIUM_EXECUTABLE?{executablePath:process.env.MATH_CHROMIUM_EXECUTABLE}:{})});
   await c.addInitScript(()=>{window.__v55BeforeApp=localStorage.getItem('math-explorer-v2')});
   return c;
 };
 const waitMap=async p=>p.waitForFunction(()=>window.mathSpace?.snapshot().networkVersion===55&&window.mathSpace?.snapshot().selected==='node:mt_CDa5AVakLE'&&document.querySelector('#space-app.ready'),null,{timeout:45000});
 const waitLesson=async p=>p.waitForFunction(()=>window.mathLesson?.snapshot()?.id==='share',null,{timeout:45000});
 const mapUrl=()=>base+'?world=network&layout=55#space/node/mt_CDa5AVakLE';
 const assertRelationGeometry=async(p,command,label)=>{
   await p.waitForFunction(()=>document.querySelector('.spatial-focus-links path[data-relation-from]'),null,{timeout:45000});
   const paths=await p.locator('.spatial-focus-links path[data-relation-from]').evaluateAll(es=>es.map(e=>e.getAttribute('d')));
   check(paths.length>0&&paths.every(d=>{
     const t=d.trim().split(/\s+/);
     return t[0]==='M'&&t[3]===command&&t.length===(command==='L'?6:8)&&t.filter((_,i)=>i!==0&&i!==3).every(v=>Number.isFinite(Number(v)));
   }),label+': '+JSON.stringify(paths.slice(0,3)));
 };
 const assertNewMap=async p=>{
   await waitMap(p);
   await p.waitForFunction(()=>window.mathSpace?.relativeNavigation?.()?.selection?.id==='mt_CDa5AVakLE',null,{timeout:45000});
   check(await p.locator('#focus-card [data-relation-kind="before"] b').textContent()==='需要先学','new V55 renders the accepted default card from the same ordinary URL');
   check(!new URL(p.url()).searchParams.has('relative')&&await p.locator('.space-label[data-relative-step]:visible').count()===0,'no experiment parameter and no repeated numeric labels after selection');
   await assertRelationGeometry(p,'L','current release renders actual straight source paths');
   await p.waitForFunction(()=>document.querySelector('.space-label[data-relative-mode="selected"][data-relative-role="current"]:not([hidden])')&&document.querySelector('.space-label[data-relative-mode="selected"]:not([data-relative-role="current"]):not([hidden])'),null,{timeout:45000});
   const labels=await p.locator('.space-label[data-relative-mode="selected"]:visible').evaluateAll(els=>els.map(el=>({role:el.dataset.relativeRole,opacity:getComputedStyle(el).opacity})));
   check(labels.every(l=>l.opacity===(l.role==='current'?'1':'0.3')),'updated or offline map applies the accepted label opacity');
   check(await p.locator('#guide-panel,#guide-cues,[data-action^="guide-"]').count()===0&&await p.evaluate(()=>mathSpace.snapshot().guide===null&&!mathSpace.snapshot().guideSuspended),'new release never restores the retired five-step orientation');
 };
 try{
   execFileSync('git',['worktree','add','--detach',oldDir,previous],{cwd:root,stdio:'pipe'});oldAdded=true;
   oldRelease=releaseOf(oldDir);newRelease=releaseOf(root);
   const expectedOld=({'guide-lock':'math-explorer-star-cup-guide-lock-20261204',relative:'math-explorer-star-cup-relative-navigation-20261205',straight:'math-explorer-star-cup-straight-edges-20261205','label-opacity':'math-explorer-star-cup-label-opacity-20261205','layout-fast':'math-explorer-star-cup-layout-fast-20261205'})[baseline];
   check(oldRelease===expectedOld&&newRelease==='math-explorer-star-cup-layout-fast-guide-retired-label-opacity-20261205','actual previous V55 and new release have distinct exact identities');
   server=http.createServer((req,res)=>{
     if(offline){req.socket.destroy();return;}
     let rel;try{rel=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname).replace(/^\/+/, '')||'index.html';}catch{res.writeHead(400);return res.end()}
     const dir=path.join(servingNew?root:oldDir,'dist'),file=path.resolve(dir,rel);
     if(!file.startsWith(dir+path.sep)){res.writeHead(400);return res.end()}
     fs.readFile(file,(error,data)=>{if(error){res.writeHead(404);return res.end('not found')}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store','Service-Worker-Allowed':'/'});res.end(data)});
   });
   await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
   base='http://127.0.0.1:'+server.address().port+'/';
   ctx=await launch();page=observe(ctx.pages()[0]||await ctx.newPage());
   await page.goto(mapUrl());await waitMap(page);await ready(page,oldRelease,true);
   if(baseline==='guide-lock'){
     check(await page.locator('#focus-card [data-relation-kind="before"] b').textContent().then(t=>t.startsWith('直接前置')),'old real release initially displays the old card');
     check(await page.evaluate(()=>!window.mathSpace?.relativeNavigation?.()),'old real release has no new default relative navigation');
   }else{
     await page.waitForFunction(()=>window.mathSpace?.relativeNavigation?.()?.selection?.id==='mt_CDa5AVakLE',null,{timeout:45000});
     check(await page.locator('#focus-card [data-relation-kind="before"] b').textContent()==='需要先学','previous relative-navigation or straight-edge release retains its approved card');
     await assertRelationGeometry(page,['straight','label-opacity','layout-fast'].includes(baseline)?'L':'Q','previous official release actually renders its original source paths');
     if(baseline==='label-opacity'){
       await page.waitForFunction(()=>document.querySelector('.space-label[data-relative-mode="selected"][data-relative-role="current"]:not([hidden])')&&document.querySelector('.space-label[data-relative-mode="selected"]:not([data-relative-role="current"]):not([hidden])'),null,{timeout:45000});
       const labels=await page.locator('.space-label[data-relative-mode="selected"]:visible').evaluateAll(els=>els.map(el=>({role:el.dataset.relativeRole,opacity:getComputedStyle(el).opacity})));
       check(labels.some(l=>l.role==='current')&&labels.some(l=>l.role!=='current')&&labels.every(l=>l.opacity===(l.role==='current'?'1':'0.3')),'actual #513 baseline already renders the accepted label opacity');
     }
   }
   await page.goto(base+'learn.html#share');await waitLesson(page);
   await page.locator('#actions [data-do="check"]').click();
   const saved=await read(page);
   check(JSON.parse(saved).lessons.share.cases[0].attempts.length===1,'old release records a genuine native answer attempt');
   await page.goto(mapUrl());await waitMap(page);await ready(page,oldRelease,true);
   if(['straight','label-opacity','layout-fast'].includes(baseline)){
     const questionText='旧版实际保存的问题：怎样知道这些份一样多？';
     await page.locator('.save-status [data-action="question"]').click();
     await page.locator('#question-text').fill(questionText);
     await page.locator('.question-dialog button[type="submit"]').click();
     await page.locator('.question-dialog').waitFor({state:'detached'});
     oldQuestion=JSON.parse(await read(page)).daily.questions.find(q=>q.text===questionText);
     check(!!oldQuestion&&oldQuestion.nodeId==='mt_CDa5AVakLE','actual previous release saves an ordinary question from the map');
     await page.goto(base+'?world=network&layout=55#atlas');
     await page.waitForFunction(()=>window.mathSpace?.snapshot().networkVersion===55&&!mathSpace.snapshot().selected&&document.querySelector('#space-app.ready'));
     const options=page.locator('#network-guide .cylinder-extra-tools');
     if(!await options.evaluate(el=>el.open))await options.locator(':scope > summary').click();
     await page.locator('[data-action="guide-start"]:visible').click();
     await page.waitForFunction(()=>mathSpace.snapshot().guide?.step===0);
     const old=JSON.parse(await read(page));
     check(old.daily.guide?.id==='structure-v1'&&old.daily.guide.active===true&&old.daily.guide.step===0,'actual previous release writes active five-step guide progress using its real UI');
     await page.screenshot({path:path.join(out,'old-real-active-guide.png')});
   }
   const before=await read(page);
   const positions=p=>p.evaluate(()=>mathSpace.snapshot().positions);
   const previousPositions=baseline==='layout-fast'?await positions(page):null;
   check(JSON.stringify(JSON.parse(before).lessons.share)===JSON.stringify(JSON.parse(saved).lessons.share),'return to old map retains the answer attempt');
   // Same origin, same browser profile, only actual server revision changes.
   servingNew=true;
   await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()});
   await ready(page,newRelease,false);
   const oldTab=page;page=observe(await ctx.newPage());
   await page.goto(mapUrl());await assertNewMap(page);await ready(page,newRelease,true);
   check(await page.evaluate(()=>window.__v55BeforeApp)===before&&await read(page)===before,'upgrade preserves exact learner JSON before and after map startup');
   if(previousPositions){assert.deepStrictEqual(await positions(page),previousPositions,'combined upgrade retains exact optimized coordinates');checks.push('combined upgrade retains exact optimized coordinates');}
   check((await page.evaluate(()=>caches.keys())).includes(oldRelease),'new cache does not evict resources while old document remains loaded');
   await page.screenshot({path:path.join(out,'new-v55-normal-url.png')});
   await oldTab.close();
   // Do not force cleanup. Verify new release survives full browser shutdown
   // and offline reopen using this same normal, persistent browser profile.
   await ctx.close();ctx=null;
   offline=true;ctx=await launch(true);page=observe(ctx.pages()[0]||await ctx.newPage());
   const response=await page.goto(mapUrl());await assertNewMap(page);await ready(page,newRelease,true);
   check(response?.status()===200&&response.fromServiceWorker(),'new V55 opens offline after a complete browser restart');
   check(await page.evaluate(()=>window.__v55BeforeApp)===before&&await read(page)===before,'old learner record survives the full offline restart unchanged');
   if(previousPositions){assert.deepStrictEqual(await positions(page),previousPositions,'combined offline restart retains exact optimized coordinates');checks.push('combined offline restart retains exact optimized coordinates');}
   await page.goto(base+'learn.html#share');await waitLesson(page);
   check(JSON.parse(await read(page)).lessons.share.cases[0].attempts.length===1,'offline lesson loads the original native answer history');
   await page.locator('#actions [data-do="check"]').click();
   const afterOffline=JSON.parse(await read(page));
   check(afterOffline.lessons.share.cases[0].attempts.length===2,'new release can still record a genuine offline answer');
   if(['straight','label-opacity','layout-fast'].includes(baseline)){
     check(!Object.hasOwn(afterOffline.daily,'guide'),'normal offline answer save removes retired active guide metadata');
     assert.deepEqual(afterOffline.daily.questions.find(q=>q.id===oldQuestion.id),oldQuestion);
     assert.deepEqual(afterOffline.lessons.share.cases[0].attempts[0],JSON.parse(before).lessons.share.cases[0].attempts[0]);
     checks.push('the actual old question, location, events and original answer attempt are preserved verbatim');
   }
   await page.reload();await waitLesson(page);
   check(JSON.parse(await read(page)).lessons.share.cases[0].attempts.length===2,'offline answer persists after reload');
   if(['straight','label-opacity','layout-fast'].includes(baseline)){
     const savedAfterReload=JSON.parse(await read(page));
     check(!Object.hasOwn(savedAfterReload.daily,'guide'),'offline reload cannot resurrect retired guide state');
     assert.deepEqual(savedAfterReload.daily.questions.find(q=>q.id===oldQuestion.id),oldQuestion);
   }
   check(errors.length===0,'no page runtime errors');
   fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({previous,checkout,oldRelease,newRelease,checks,errors,actualChromium:true,persistentProfile:true,realChildBackup:false},null,2));
   console.log('V55_RELATIVE_RELEASE_UPGRADE_OK '+JSON.stringify({previous,checkout,oldRelease,newRelease,passed:checks.length,errors}));
 }catch(error){
   if(page)await page.screenshot({path:path.join(out,'failure.png')}).catch(()=>{});
   fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({previous,checkout,oldRelease,newRelease,checks,errors,error:String(error.stack||error)},null,2));
   throw error;
 }finally{
   if(ctx)await ctx.close().catch(()=>{});
   if(server)await new Promise(resolve=>server.close(resolve));
   if(oldAdded)execFileSync('git',['worktree','remove','--force',oldDir],{cwd:root,stdio:'pipe'});
   fs.rmSync(temp,{recursive:true,force:true});
 }
})().catch(e=>{console.error(e);process.exitCode=1});
