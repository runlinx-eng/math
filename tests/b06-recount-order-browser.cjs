// #378: actual native controls, original mathematics, no seeded work.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {chromium}=require(process.env.MATH_PLAYWRIGHT_MODULE||'playwright');
const {newDesktopContext}=require('./helpers/standard-desktop-viewport.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification/b06-recount-order');
const base=(process.env.MATH_B06_BASE||'http://127.0.0.1:43827/').replace(/\/?$/,'/');
const checks=[],errors=[],remote=[],observations=[];
const ok=(condition,message)=>{assert.ok(condition,message);checks.push(message);};
const event=process.env.GITHUB_EVENT_PATH?JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')):{};
const sha=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
const provenance={testedCheckoutSha:sha,headSha:event.pull_request?.head?.sha||sha,viewport:[1920,1080],seededLessonPositions:false,seededCorrectWork:false,scope:'B06 recount correction; not child experience or a new mathematical grade'};
fs.mkdirSync(out,{recursive:true});
let browser,context,page,where='setup';
const save=()=>fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({provenance,checks,errors,remote,observations},null,2)+'\n');
async function main(){
 const {ensureB39Ready}=await import('../dist/learning/phase4/async-batches.js');await ensureB39Ready();
 const {LESSONS}=await import('../dist/learning/catalog.js');
 const {BRIDGES,sessionTasks,sourceBridge}=await import('../dist/learning/bridges.js');
 const {TASKS,PRACTICE,defaultModel,validModel,inspect}=await import('../dist/learning/tasks.js');
 const {render,b06PresentationPrompt}=await import('../dist/learning/phase5/b06-view.js');
 const {taskFingerprint}=await import('../scripts/audit-evidence-expansion.mjs');
 const atlas=JSON.parse(fs.readFileSync(path.join(root,'dist/data/atlas.json'),'utf8'));
 const ids=Object.keys(LESSONS).filter(id=>LESSONS[id].batch==='B06');
 const links=Object.values(BRIDGES).filter(b=>b.batch==='B06');
 const inventory=[];
 const add=(kind,id,index,t,source)=>{
  const m=defaultModel(t),html=render(t,m);
  assert.ok(validModel(t,m),id+' initial model');
  inventory.push({kind,id,index,source,type:t.type,prompt:t.prompt,presentationPrompt:b06PresentationPrompt(t),
   initialActions:[...new Set([...html.matchAll(/data-x="([^"]+)"/g)].map(x=>x[1]))],
   initialFields:[...new Set([...html.matchAll(/data-xfield="([^"]+)"/g)].map(x=>x[1]))],
   initialDeviceActions:[...new Set([...html.matchAll(/data-b6="([^"]+)"/g)].map(x=>x[1]))],
   initialModelKeys:Object.keys(m),initialInspect:inspect(t,m),
   status:'static inventory only; no UX verdict'});
 };
 for(const id of ids){for(const [index,t]of TASKS[id].entries())add('native',id,index,t,LESSONS[id].topicId);if(PRACTICE[id])add('practice',id,null,PRACTICE[id],LESSONS[id].topicId);}
 for(const b of links){assert.ok(sourceBridge(b.id,atlas));for(const [index,t]of b.tasks.entries())add('bridge',b.id,index,t,{from:LESSONS[b.from].topicId,to:LESSONS[b.to].topicId});}
 const native=inventory.filter(x=>x.kind==='native'),bridge=inventory.filter(x=>x.kind==='bridge'),practice=inventory.filter(x=>x.kind==='practice');
 assert.equal(ids.length,23);assert.equal(native.length,76);assert.equal(links.length,10);
 fs.writeFileSync(path.join(out,'initial-inventory.json'),JSON.stringify(inventory,null,2)+'\n');
 console.log('B06_INITIAL_INVENTORY '+JSON.stringify({native:native.length,practice:practice.length,bridge:bridge.length,types:[...new Set(native.map(x=>x.type))],scope:'initial data/controls; not individual UX acceptance'}));
 const sameTask=(a,b)=>assert.deepEqual(a,b);
 sameTask(sessionTasks('lastcount')[1],sessionTasks('link-lastcount-manyfaces')[0]);
 const task=sessionTasks('lastcount')[1];
 assert.ok(task.recount&&task.rearrange&&task.layout==='circle');
 assert.equal(taskFingerprint(task),'144c38908a2ae4a9f5c75e0a47c01530e6f864bb65429d2159eb8ea5dc7198ec');
 assert.equal(task.prompt,'先数一次。换个起点再数，把两次总数对起来。');
 assert.match(b06PresentationPrompt(task),/换个起点或顺序/);
 browser=await chromium.launch({headless:true,...(process.env.MATH_CHROMIUM_EXECUTABLE?{executablePath:process.env.MATH_CHROMIUM_EXECUTABLE}:{}),args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const act=name=>page.locator('[data-do="'+name+'"]');
 const x=(name,index)=>page.locator('[data-x="'+name+'"]'+(index===undefined?'':'[data-index="'+index+'"]'));
 const field=key=>page.locator('[data-xfield="'+key+'"]');
 const put=async(key,value)=>{
  const el=field(key);
  if(await el.evaluate(e=>e.tagName)==='SELECT')await el.selectOption(String(value));
  else await el.fill(String(value));
 };
 const snapshot=()=>page.evaluate(()=>window.mathLesson.snapshot());
 // openLesson hides the loading notice without clearing its text. Only a
 // visible notice can block readiness. On failure capture the real page state.
 const wait=async(id,index,view='task')=>{
  try{
   await page.waitForFunction(({id,index,view})=>{
    const s=window.mathLesson?.snapshot(),notice=document.querySelector('#storage-warning');
    return s?.id===id&&s.index===index&&s.view===view&&notice?.hidden===true;
   },{id,index,view},{timeout:60000});
  }catch(error){
   const actual=await page.evaluate(()=>{
    const notice=document.querySelector('#storage-warning');
    return {url:location.href,snapshot:window.mathLesson?.snapshot()||null,notice:notice?{hidden:notice.hidden,text:notice.textContent}:null,title:document.querySelector('#title')?.textContent,instruction:document.querySelector('#instruction')?.textContent};
   }).catch(e=>({readError:String(e)}));
   throw Error('B06 readiness '+JSON.stringify({expected:{id,index,view},actual}),{cause:error});
  }
 };
 const record=id=>page.evaluate(async id=>{const {readStored}=await import('./storage.js');const state=JSON.parse(readStored('math-explorer-v2'));return state.lessons[id]||state.daily.bridges[id];},id);
 const model=async id=>{const r=await record(id);return r.models[r.index];};
 const shot=async name=>page.screenshot({path:path.join(out,name+'.png'),fullPage:true});
 const open=async id=>{
  await context?.close();context=await newDesktopContext(browser,{reducedMotion:'reduce'});
  context.on('request',req=>{if(/^https?:/.test(req.url())&&!req.url().startsWith(base))remote.push(req.url());});
  page=await context.newPage();page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push({where,error:String(e)}));
  const response=await page.goto(base+'learn.html?b06-baseline='+encodeURIComponent(id)+'#'+id);
  ok(response?.ok()===true,id+' lesson document loaded');await wait(id,0);
  assert.equal((await record(id)).cases[0]?.attempts?.length||0,0);
  ok(await page.locator('#storage-warning').isHidden(),id+' starts in a fresh valid record');
 };
 const tap=async seq=>{for(const i of seq)await x('count-tap',i).click();};
 const beadPaint=el=>el.evaluate(node=>{
  const s=getComputedStyle(node);
  const luminance=value=>{const parts=value.match(/[\d.]+/g).slice(0,3).map(Number).map(x=>{const v=x/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});return .2126*parts[0]+.7152*parts[1]+.0722*parts[2];};
  const fg=luminance(s.color),bg=luminance(s.backgroundColor);
  return {pressed:node.getAttribute('aria-pressed'),disabled:node.disabled,background:s.backgroundColor,border:s.borderTopStyle,shadow:s.boxShadow,cursor:s.cursor,contrast:(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)};
 });
 const assertRecorded=async(el,disabled)=>{
  const s=await beadPaint(el);
  assert.equal(s.pressed,'true');assert.equal(s.disabled,disabled);assert.equal(s.background,'rgb(166, 94, 49)');
  assert.ok(s.shadow.includes('inset')&&s.contrast>=4.5,'recorded count needs shape and readable text');
  assert.equal(s.cursor,disabled?'default':'pointer');
 };
 const strictPositions=new Set(['countonce:0','countonce:1','lastcount:0','lastcount:1','lastcount:2']);
 const waitStrictRoute=async(id,index,view='task')=>{
  if(view!=='task'||!strictPositions.has(id+':'+index))return;
  const guide=page.locator('#thinking-guide');await guide.waitFor({state:'attached',timeout:60000});
  assert.match(await guide.textContent(),/哪些记录能帮助你核对这次结果/);
 };
 const strictFeedback=async(id,index,expected)=>{
  const feedback=page.locator('#thinking-feedback');
  if(strictPositions.has(id+':'+index)&&expected){
   ok(await feedback.isVisible(),where+' exact original strict feedback retained');
   assert.match(await feedback.innerText(),/这次作品中的思考线索/);
  }else ok(await feedback.count()===0,where+' no wrong or associated native strict evidence');
 };
 const check=async(id,expected)=>{
  const r=await record(id),before=r.cases[r.index]?.attempts||[];
  await waitStrictRoute(id,r.index);
  ok(await act('check').isEnabled(),where+' original Check reachable');
  await act('check').click();
  const after=await record(id),attempts=after.cases[r.index].attempts;
  assert.equal(attempts.length,before.length+1);
  assert.deepEqual(attempts.slice(0,-1),before);
  assert.equal((await snapshot()).summary.cases[r.index].complete,expected);
  if(expected)ok(await act('next').isEnabled(),where+' Next enabled after correct work');
  else assert.equal(await act('next').count(),0,where+' incorrect work cannot advance');
  await strictFeedback(id,r.index,expected);
 };
 const next=async(id,index,view='task')=>{await act('next').click();await wait(id,index,view);};
 const reload=async(id,index,view='task')=>{
  const before=await record(id);await page.reload();await wait(id,index,view);await waitStrictRoute(id,index,view);const after=await record(id);
  if(view==='task'){await strictFeedback(id,index,true);assert.match(await page.locator('#instruction').innerText(),/换个起点或顺序/);}
  for(const key of ['cases','models','notes','draft'])assert.deepEqual(after[key],before[key],where+' reload preserves '+key);
 };
 const positions=()=>page.locator('.b6-beads [data-x="count-tap"]').evaluateAll(els=>{const r=els[0].parentElement.getBoundingClientRect();return els.map(e=>{const b=e.getBoundingClientRect();return {id:Number(e.dataset.index),x:Math.round(b.left-r.left),y:Math.round(b.top-r.top)};});});
 const observe=async(id,label)=>{
  const data={id,label,index:(await snapshot()).index,prompt:await page.locator('#instruction').innerText(),layout:await page.locator('.b6-beads').getAttribute('class'),positions:await positions(),
   controls:await page.locator('#extra-controls').innerText(),model:await model(id),attempts:(await record(id)).cases[(await snapshot()).index]?.attempts?.length||0};
  assert.match(data.prompt,/换个起点或顺序/,'the display instruction survives both render and input sync');
  observations.push(data);console.log('B06_RECOUNT_ORDER_OBSERVATION '+JSON.stringify(data));await shot(id+'-'+label);return data;
 };
 where='countonce:0';await open('countonce');
 await tap([0,1,2,2,3,4,5,6]);await put('total',7);
 await check('countonce',false);
 // Undo the erroneous sequence with the original reset, then count correctly.
 await x('count-reset').click();await tap([0,1,2,3,4,5,6]);await put('total',7);
 await check('countonce',true);await next('countonce',1);
 where='countonce:1';
 ok(await act('check').isDisabled(),'prior #376 requires watching and recounting');
 const puppet=page.locator('[data-b6="puppet-start"]');
 const waitingPaint=await beadPaint(x("count-error-bead",0));
 assert.equal(waitingPaint.disabled,true);assert.equal(waitingPaint.border,"dashed");assert.ok(waitingPaint.contrast>=4.5);
 await page.evaluate(()=>{window.__b06Observed=[];const status=document.querySelector('[data-b6="puppet-status"]');new MutationObserver(()=>{if(status.textContent.startsWith('小木偶数到'))window.__b06Observed.push(document.querySelector('.b6-puppet-bead.puppet-active')?.dataset.index);}).observe(status,{childList:true,subtree:true,characterData:true});});
 await puppet.click();
 await page.waitForFunction(()=>[...document.querySelectorAll('[data-x="count-error-bead"]')].length===6&&[...document.querySelectorAll('[data-x="count-error-bead"]')].every(e=>!e.disabled),null,{timeout:15000});
 assert.deepEqual(await page.evaluate(()=>window.__b06Observed),['0','1','2','2','3','4','5']);
 const readyPaint=await beadPaint(x('count-error-bead',0));assert.equal(readyPaint.disabled,false);assert.equal(readyPaint.border,'solid');assert.ok(readyPaint.contrast>=4.5);
 await x('count-error-bead',2).click();await tap([0]);await assertRecorded(x('count-tap',0),true);await tap([1,2,3,4,5]);await put('why','twice');
 assert.equal((await model('countonce')).total,6);await check('countonce',true);
 await next('countonce',1,'summary');await reload('countonce',1,'summary');
 where='lastcount:0';await open('lastcount');
 await tap([0,1,2,3,4,5,6]);await put('total',7);await put('prediction',7);
 await x('count-move').click();await put('after',7);await put('why','same');
 await check('lastcount',true);await next('lastcount',1);
 async function diagnose(id,index){
  where=id+':'+index;
  const start=await observe(id,'01-initial');
  assert.match(start.prompt,/换个起点或顺序/);
  assert.match(start.layout,/b6-recount-beads/);
  assert.doesNotMatch(start.controls,/把位置打散|挪动后会有几个/);
  ok(await field('prediction').isHidden(),'prediction follows first count');
  ok(await field('after').count()===0,'second answer not exposed at start');
  ok(await x('count-move').isDisabled(),'recount unavailable before original prerequisites');
  const untouched=await beadPaint(x('count-tap',0));assert.equal(untouched.pressed,'false');assert.equal(untouched.disabled,false);assert.ok(untouched.contrast>=4.5);
  await tap([0,1,2,3,4]);await assertRecorded(x('count-tap',0),false);
  await put('total',5);
  assert.deepEqual((await model(id)).taps,[0,1,2,3,4]);
  assert.equal((await model(id)).total,5);
  ok(await field('prediction').isHidden(),'incomplete first count cannot start the second round');
  await x('count-tap',5).click();
  // An incorrect first total is still a recorded answer, not a gate on correctness.
  ok(await field('prediction').isVisible(),'complete first counting process reveals prediction');
  await field('total').fill('');
  assert.equal((await model(id)).total,null);
  ok(await field('prediction').isHidden(),'clearing the first total hides the prediction again');
  await field('total').press('6');
  const savedFirst=await model(id);
  assert.deepEqual(savedFirst.taps,[0,1,2,3,4,5]);
  assert.equal(savedFirst.total,6,'the original input handler saved the actual keyboard value');
  ok(await field('prediction').isVisible(),'prediction follows first count: '+JSON.stringify(savedFirst));
  ok(await x('count-move').isDisabled(),'guess remains explicit');
  await put('prediction',5);
  assert.equal((await model(id)).prediction,5);
  ok(await x('count-move').isEnabled(),'wrong guess still permits recount');
  await field('prediction').fill('');
  assert.equal((await model(id)).prediction,null);
  ok(await x('count-move').isDisabled(),'clearing the prediction locks the original transition again');
  await field('prediction').press('5');
  assert.equal((await model(id)).prediction,5);
  ok(await x('count-move').isEnabled(),'re-entering a guess unlocks without blur or a second click');
  const first=await observe(id,'02-first-count');
  assert.deepEqual(first.positions,start.positions,'number labels do not move objects');
  await x('count-move').click();
  const second=await observe(id,'03-second-count-start');
  assert.equal(second.model.moved,true);assert.equal(second.model.before,6);assert.equal(second.model.prediction,5);
  assert.deepEqual(second.model.again,[]);assert.equal(second.model.after,null);assert.equal(second.model.why,'');
  assert.deepEqual(second.positions,first.positions,'two rounds use identical physical positions');
  assert.equal((await beadPaint(x('count-tap',0))).pressed,'false','new round clears displayed count, not history');
  await tap([3,4,5,0,1,2]);await put('after',6);await put('why','same');await check(id,false);
  await observe(id,'04-wrong-prediction-rejected');
  await x('count-reset').click();
  await tap([0,1,2,3,4,5]);await put('total',6);await put('prediction',6);await x('count-move').click();
  await tap([0,1,2,3,4,5]);await put('after',6);await put('why','same');await check(id,false);
  const same=await observe(id,'05-identical-order-rejected');
  assert.deepEqual(same.positions,start.positions);
  for(let i=0;i<6;i++)await x('count-undo').click();
  await tap([0,2,1,3,4,5]);await check(id,true);
  const accepted=await observe(id,'06-same-start-different-order-accepted');
  assert.deepEqual(accepted.positions,start.positions);assert.equal(accepted.model.again[0],accepted.model.taps[0]);
  assert.notDeepEqual(accepted.model.again,accepted.model.taps);
  await reload(id,index);assert.equal((await snapshot()).summary.cases[index].complete,true);
  for(let i=0;i<6;i++)await x('count-undo').click();
  await tap([3,4,5,0,1,2]);await check(id,true);
  const changed=await observe(id,'07-different-start-accepted');
  assert.notEqual(changed.model.again[0],changed.model.taps[0]);assert.deepEqual(changed.positions,start.positions);
  await reload(id,index);
  console.log('B06_RECOUNT_ORDER_PROOF '+JSON.stringify({id,index,firstStart:changed.model.taps[0],secondStart:changed.model.again[0],sameStartDifferentOrderAccepted:true,identicalOrderRejected:true,wrongPredictionRejected:true,stablePositions:true,originalRecordsRetained:true}));
  await next(id,index+1);
 }
 await diagnose('lastcount',1);
 where='lastcount:2';
 await tap([0,1,2,3,4]);await put('total',5);await put('why','start');await check('lastcount',true);
 await next('lastcount',2,'summary');await reload('lastcount',2,'summary');
 where='link-lastcount-manyfaces:0';await open('link-lastcount-manyfaces');await diagnose('link-lastcount-manyfaces',0);
 ok(errors.length===0,'no page errors');ok(remote.length===0,'no remote requests');
 save();
 console.log('B06_RECOUNT_ORDER_OK '+JSON.stringify({provenance,checks:checks.length,observations:observations.length,nativeVerified:['countonce:0','countonce:1','lastcount:0','lastcount:1','lastcount:2'],bridgeVerified:['link-lastcount-manyfaces:0'],originalGradingPreserved:true}));
}
main().catch(async error=>{errors.push({where,error:String(error.stack||error)});if(page)await page.screenshot({path:path.join(out,'failure.png'),fullPage:true}).catch(()=>{});save();console.error('B06_RECOUNT_ORDER_FAILED '+JSON.stringify({where,errors}));process.exitCode=1;}).finally(async()=>{await context?.close();await browser?.close();});
