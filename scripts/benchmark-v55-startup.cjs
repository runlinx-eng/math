// #508: measure the exact served V55 build, without modifying dist or intercepting requests.
// Two separate origins, alternating order, fresh profiles; HTTP and service-worker
// runs are deliberately separate. Timings are laboratory observations, not Mac timings.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require(process.env.MATH_PLAYWRIGHT_MODULE||'playwright');
const {STANDARD_DESKTOP_VIEWPORT,newDesktopContext}=require('../tests/helpers/standard-desktop-viewport.cjs');
const out=path.resolve(process.env.MATH_V55_BASELINE_OUTPUT||path.join(__dirname,'../verification/v55-startup-baseline'));
fs.mkdirSync(out,{recursive:true});
const rounds=Number(process.env.MATH_V55_ROUNDS||5),swRounds=Number(process.env.MATH_V55_SW_ROUNDS||3);
assert.ok(Number.isInteger(rounds)&&rounds>=3&&rounds<=12);
assert.ok(Number.isInteger(swRounds)&&swRounds>=3&&swRounds<=8);
const hosts=[
 {version:'baseline',url:process.env.MATH_V55_BASELINE_URL||'http://127.0.0.1:43828/'},
 {version:'candidate',url:process.env.MATH_V55_CANDIDATE_URL||'http://127.0.0.1:43827/'}
];
assert.notEqual(new URL(hosts[0].url).origin,new URL(hosts[1].url).origin,'comparison origins must be separate');
const opts={headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader'],...(process.env.MATH_CHROMIUM_EXECUTABLE?{executablePath:process.env.MATH_CHROMIUM_EXECUTABLE}:{})};
const contextOpts={reducedMotion:'reduce'};
const samples=[],failures=[];
const samplePath=path.join(out,'samples.json');
const save=()=>fs.writeFileSync(samplePath,JSON.stringify(samples,null,2));
const push=row=>{samples.push(row);save();console.log('V55_STARTUP_SAMPLE '+JSON.stringify({...row,resourceDetails:undefined}));};
const mapUrl=host=>new URL('/#space',host.url).href;
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function configure(ctx){
 await ctx.addInitScript(()=>{
   performance.setResourceTimingBufferSize(10000);
   window.__v55LongTasks=[];
   try{new PerformanceObserver(list=>{for(const e of list.getEntries())window.__v55LongTasks.push(e.duration);}).observe({type:'longtask',buffered:true});}catch{}
 });
}
function observe(ctx,page){
 const errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 return {ctx,page,errors};
}
async function assertMap(page){
 await page.waitForFunction(()=>{
   const app=document.querySelector('#space-app'),canvas=document.querySelector('#space-canvas canvas');
   const snapshot=window.mathSpace?.snapshot?.();
   return app?.classList.contains('ready')&&document.querySelector('#loading')?.hidden&&
     canvas?.width>0&&canvas?.height>0&&snapshot?.networkVersion===55&&snapshot?.counts?.nodes===587&&
     window.mathSpace?.relativeNavigation?.()?.entries?.length>0;
 },null,{timeout:90000});
 // Observe two animation opportunities after the map's actual ready state.
 // This is a map-ready observation, not an exact GPU first-frame mark.
 return page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(performance.now())))));
}
async function reportCache(page){
 const end=Date.now()+120000;
 let last=null;
 while(Date.now()<end){
   last=await page.evaluate(async()=>{
     const worker=navigator.serviceWorker.controller,reg=await navigator.serviceWorker.getRegistration();
     if(!worker||reg?.active!==worker||worker.state!=='activated'||reg.installing||reg.waiting)return null;
     const report=await new Promise(resolve=>{
       const ch=new MessageChannel(),done=v=>{clearTimeout(timer);ch.port1.close();resolve(v);};
       const timer=setTimeout(()=>done(null),1500);ch.port1.onmessage=e=>done(e.data);
       try{worker.postMessage({type:'math-explorer:cache-status'},[ch.port2]);}catch{done(null);}
     });
     if(report?.type!=='math-explorer:cache-status'||!report.complete||!Number.isInteger(report.total)||report.total<1||report.cached!==report.total)return null;
     if(navigator.serviceWorker.controller!==worker||reg.active!==worker||reg.waiting||reg.installing)return null;
     if(worker.scriptURL!==new URL('sw.js?release='+encodeURIComponent(report.cache),location.href).href)return null;
     return {cache:report.cache,cached:report.cached,total:report.total,observedMs:performance.now()};
   });
   if(last)return last;
   await delay(200);
 }
 throw Error('complete active release cache not observed: '+JSON.stringify(last));
}
async function documentMetrics(page,cdp,atMs){
 const timing=await page.evaluate(cutoff=>{
   const nav=performance.getEntriesByType('navigation')[0];
   const resources=performance.getEntriesByType('resource').filter(e=>e.responseEnd>0&&e.responseEnd<=cutoff);
   const all=[nav,...resources].filter(Boolean);
   return {documentResourceCount:all.length,
     documentTransferBytes:all.reduce((n,e)=>n+(e.transferSize||0),0),
     documentDecodedBytes:all.reduce((n,e)=>n+(e.decodedBodySize||0),0),
     javascriptResources:resources.filter(e=>/\.js(?:$|\?)/.test(e.name)).length,
     resourceNames:resources.map(e=>new URL(e.name).pathname),
     resourceDetails:resources.map(e=>({path:new URL(e.name).pathname,initiator:e.initiatorType,decodedBytes:e.decodedBodySize,transferBytes:e.transferSize,durationMs:e.duration,responseEndMs:e.responseEnd})),
     firstContentfulPaintMs:performance.getEntriesByName('first-contentful-paint')[0]?.startTime??null,
     documentLongTaskMs:(window.__v55LongTasks||[]).reduce((a,b)=>a+b,0)};
 },atMs);
 const c=Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
 return {...timing,jsHeapUsedBytes:c.JSHeapUsedSize??null,scriptDurationMs:Number.isFinite(c.ScriptDuration)?1000*c.ScriptDuration:null};
}
async function navigate(run,host,round,scenario,{reload=false,cache=false,fromWorker=false}={}){
 const {page,ctx,errors}=run;
 const startErrors=errors.length;
 const cdp=await ctx.newCDPSession(page);
 await cdp.send('Performance.enable');
 try{
   const response=reload?await page.reload({waitUntil:'domcontentloaded',timeout:90000}):await page.goto(mapUrl(host),{waitUntil:'domcontentloaded',timeout:90000});
   assert.equal(response?.status(),200,scenario+' document status');
   if(fromWorker)assert.ok(response.fromServiceWorker(),scenario+' must be served by the actual worker');
   const mapReadyMs=await assertMap(page);
   const metrics=await documentMetrics(page,cdp,mapReadyMs);
   const cacheStatus=cache?await reportCache(page):null;
   assert.deepEqual(errors.slice(startErrors),[],scenario+' page errors');
   push({version:host.version,round,scenario,mapReadyMs,...metrics,cacheStatus,fromServiceWorker:response.fromServiceWorker()});
 }finally{await cdp.detach().catch(()=>{});}
}
async function openLesson(run,host,round,scenario='open-lesson'){
 const {page,errors}=run;
 const errorStart=errors.length;
 const selected='node:mt_TqDq6jyOmL'; // existing native decimal lesson, not a synthetic task
 const begin=await page.evaluate(()=>performance.now());
 await page.locator('[data-action="search"]').click();
 await page.locator('#search-input').fill(selected.slice(5));
 await page.locator('#search-results [data-key="'+selected+'"]').click();
 await page.waitForFunction(key=>window.mathSpace?.snapshot().selected===key,selected);
 const selectionReady=await page.evaluate(()=>performance.now());
 await page.locator('#focus-card [data-action="open"]:visible').first().click();
 await page.waitForFunction(()=>document.querySelector('#journey-frame')?.contentWindow?.mathLesson?.snapshot()?.id==='decimal',null,{timeout:60000});
 await page.frameLocator('#journey-frame').locator('#workbench-stage').waitFor({state:'visible',timeout:60000});
 const end=await page.evaluate(()=>performance.now());
 assert.deepEqual(errors.slice(errorStart),[],'native lesson page errors');
 push({version:host.version,round,scenario,selectionMs:selectionReady-begin,lessonReadyMs:end-selectionReady,totalFromSearchMs:end-begin});
}
async function httpRun(browser,host,round){
 const ctx=await newDesktopContext(browser,{...contextOpts,serviceWorkers:'block'});
 try{
   await configure(ctx);const run=observe(ctx,await ctx.newPage());
   await navigate(run,host,round,'http-cold');
   await navigate(run,host,round,'http-refresh',{reload:true});
   await openLesson(run,host,round);
 }finally{await ctx.close();}
}
async function swRun(host,round){
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'math-v55-baseline-'));
 let ctx;
 async function launch(offline){
   const persistentBrowser={newContext:options=>chromium.launchPersistentContext(profile,{...opts,...options})};
   const context=await newDesktopContext(persistentBrowser,{...contextOpts,serviceWorkers:'allow',offline});
   await configure(context);return context;
 }
 try{
   ctx=await launch(false);let run=observe(ctx,ctx.pages()[0]||await ctx.newPage());
   await navigate(run,host,round,'sw-cold',{cache:true});
   await navigate(run,host,round,'sw-refresh',{reload:true,cache:true,fromWorker:true});
   await ctx.close();ctx=null;
   // Full browser shutdown, same profile, real browser offline mode.
   ctx=await launch(true);run=observe(ctx,ctx.pages()[0]||await ctx.newPage());
   await navigate(run,host,round,'sw-offline-reopen',{cache:true,fromWorker:true});
   await openLesson(run,host,round,'offline-open-lesson');
 }finally{if(ctx)await ctx.close().catch(()=>{});fs.rmSync(profile,{recursive:true,force:true});}
}
function stats(list){
 const v=list.filter(Number.isFinite).sort((a,b)=>a-b),n=v.length;
 if(!n)return null;
 return {count:n,median:n%2?v[(n-1)/2]:(v[n/2-1]+v[n/2])/2,min:v[0],max:v[n-1]};
}
async function main(){
 const browser=await chromium.launch(opts),version=browser.version();
 let current={};
 try{
   for(let round=1;round<=rounds;round++){
     for(const host of round%2?hosts:[...hosts].reverse()){
       current={round,version:host.version,mode:'http'};await httpRun(browser,host,round);
     }
   }
   await browser.close();
   for(let round=1;round<=swRounds;round++){
     for(const host of round%2?hosts:[...hosts].reverse()){
       current={round,version:host.version,mode:'sw'};await swRun(host,round);
     }
   }
   const aggregates={};
   const fields=['mapReadyMs','documentResourceCount','documentTransferBytes','documentDecodedBytes','javascriptResources','firstContentfulPaintMs','documentLongTaskMs','jsHeapUsedBytes','scriptDurationMs','selectionMs','lessonReadyMs','totalFromSearchMs','cacheObservedMs'];
   for(const host of hosts){
     const group=aggregates[host.version]={};
     for(const scenario of [...new Set(samples.map(s=>s.scenario))]){
       const rows=samples.filter(s=>s.version===host.version&&s.scenario===scenario);
       group[scenario]=Object.fromEntries(fields.map(key=>[key,stats(rows.map(s=>key==='cacheObservedMs'?s.cacheStatus?.observedMs:s[key]))]).filter(([,v])=>v!==null));
     }
   }
   const result={baseline:process.env.MATH_V55_BASELINE_SHA||null,candidate:process.env.MATH_V55_CANDIDATE_SHA||null,chromium:version,platform:process.platform,arch:process.arch,viewport:STANDARD_DESKTOP_VIEWPORT,rounds,swRounds,aggregates,limitations:['document resource timings exclude worker pre-cache fetches and iframe resources','mapReadyMs is observed DOM/scene readiness plus two animation opportunities, not hardware first-frame timing','heap and script metrics are CDP samples, not total process memory','lesson times include real Playwright action overhead','small samples report median/min/max, not a stable population p95','Linux headless/software GPU observations are not Mac performance'],failures};
   fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(result,null,2));
   console.log('V55_STARTUP_BASELINE_OK '+JSON.stringify(result));
 }catch(e){
   failures.push({...current,error:String(e.stack||e)});fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify(failures,null,2));throw e;
 }finally{await browser.close().catch(()=>{});}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
