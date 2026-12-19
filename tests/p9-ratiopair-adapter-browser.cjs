'use strict';
// #276 source-bound 1920x1080 Chromium evidence, registered for targeted CI.
// No pre-seeded attempts, grades, mathematical operations or proofs.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {chromium}=require(process.env.MATH_PLAYWRIGHT_MODULE||'playwright');
const {newDesktopContext,STANDARD_DESKTOP_VIEWPORT}=require('./helpers/standard-desktop-viewport.cjs');
const {createOrigin,capture}=require('./helpers/p9-basic-artifact.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification/p9-ratiopair-adapter');
const sources=[{id:'pctIdeas37',index:0},{id:'ratioProblem37',index:0},{id:'ratioProblem37',index:1},{id:'ratioProblem37',index:2},{id:'rateWords37',index:0},{id:'rateWords37',index:1},{id:'ratioNotation37',index:0},{id:'proportion37',index:0},{id:'proportion37',index:1},{id:'ratioLink37',index:0},{id:'ratioLink37',index:1},{id:'recipeScale37',index:0},{id:'recipeScale37',index:1}];
const checks=[],captures=[],screenshots=[],errors=[];
const checkoutSha=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
const event=process.env.GITHUB_EVENT_PATH?JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')):{};
const provenance={headSha:event.pull_request?.head?.sha||checkoutSha,testedCheckoutSha:checkoutSha,
 runId:process.env.GITHUB_RUN_ID||null,runAttempt:Number(process.env.GITHUB_RUN_ATTEMPT||1),
 seededLessonPositionOnly:true,seededCorrectWork:false,childTrial:false,masteryInferred:false};
const ok=(condition,message)=>{assert.ok(condition,message);checks.push(message);};
const key=x=>x.id+'-'+x.index;
function save(){fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'results.json'),
 JSON.stringify({schema:'math-p9-ratiopair-browser/1',
  proofContracts:['math','correction','persistence','negative','backup'],
  provenance,viewport:STANDARD_DESKTOP_VIEWPORT,checks,captures,screenshots,errors},null,2)+'\n');}
async function main(){
 fs.mkdirSync(out,{recursive:true});
 let browser,context,page,restoreContext,restorePage,origin,label='start';
 try{
  origin=await createOrigin(root);
  browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader'],
   ...(process.env.MATH_CHROMIUM_EXECUTABLE?{executablePath:process.env.MATH_CHROMIUM_EXECUTABLE}:{})});
  context=await newDesktopContext(browser,{reducedMotion:'reduce',serviceWorkers:'allow',acceptDownloads:true});
  restoreContext=await newDesktopContext(browser,{reducedMotion:'reduce',serviceWorkers:'allow',acceptDownloads:true});
  page=await context.newPage();restorePage=await restoreContext.newPage();
  page.setDefaultTimeout(20000);restorePage.setDefaultTimeout(20000);
  page.on('pageerror',e=>errors.push(String(e)));
  restorePage.on('pageerror',e=>errors.push('restore '+String(e)));
  context.on('request',req=>{if(/^https?:/.test(req.url())&&!req.url().startsWith(origin.base))errors.push('external '+req.url());});
  const click=async selector=>{
   const loc=page.locator(selector);assert.equal(await loc.count(),1,selector);
   for(let n=0;n<8&&!await loc.isVisible();n++){
    const d=loc.locator('xpath=ancestor::details[not(@open) and not(ancestor::details[not(@open)])]');
    assert.equal(await d.count(),1,selector+' disclosure');
    await d.locator(':scope > summary').click();
   }
   ok(await loc.isVisible(),label+' visible '+selector);
   await loc.scrollIntoViewIfNeeded();await loc.click();
  };
  const act=(name,index)=>click('#extra-controls button[data-x="r37-'+name+'"]'+
   (index===undefined?'':'[data-index="'+index+'"]'));
  const field=async(name,value)=>{
   const el=page.locator('#extra-controls [data-xfield="'+name+'"]');
   assert.equal(await el.count(),1,name);
   if(await el.evaluate(x=>x.tagName==='SELECT'))await el.selectOption(String(value));
   else await el.fill(String(value));
  };
  const shot=async phase=>{
   const file=label+'-'+phase+'.png';await page.screenshot({path:path.join(out,file),fullPage:false});
   screenshots.push(file);
  };
  const snapshot=async(phase,row)=>{
   const c=await capture(page,out,key(row),row,phase);
   captures.push({id:row.id,index:row.index,phase,attempts:c.attempts.length,
    storage:c.storage,board:c.model?.board,historyCount:c.model?.history?.length||0});
   return c;
  };
  const release=fs.readFileSync(path.join(root,'dist/sw.js'),'utf8').match(/const CACHE = '([^']+)'/)[1];
  async function warm(tab,role){
   await tab.goto(origin.base+'v2.html#trail');
   await tab.locator('#import-file').waitFor({state:'attached'});
   let status=null;
   for(let n=0;n<300;n++){
    status=await tab.evaluate(async()=>{
     if(!navigator.serviceWorker.controller)return null;
     return new Promise(resolve=>{
      const channel=new MessageChannel();
      const timeout=setTimeout(()=>{channel.port1.close();resolve(null);},1200);
      channel.port1.onmessage=e=>{clearTimeout(timeout);channel.port1.close();resolve(e.data);};
      navigator.serviceWorker.controller.postMessage({type:'math-explorer:cache-status'},[channel.port2]);
     });
    });
    if(status?.cache===release&&status.complete&&status.cached===status.total)break;
    await tab.waitForTimeout(100);
   }
   ok(status?.cache===release&&status.complete&&status.cached===status.total,role+' full offline cache');
  }
  await warm(page,'source');await warm(restorePage,'native restore');
  const decoded=tab=>tab.evaluate(async()=>{
   const {unpackText}=await import('./storage.js');
   return JSON.parse(unpackText(localStorage.getItem('math-explorer-v2')));
  });
  ok(Object.keys((await decoded(restorePage)).lessons).length===0,'restore begins empty');
  await origin.close();ok(!origin.server.listening,'HTTP origin stopped before all real ratio controls');
  for(const row of sources){
   label=key(row);
   const response=await page.goto(origin.base+'learn.html#'+row.id,{waitUntil:'domcontentloaded'});
   if(response)ok(response.fromServiceWorker()===true,label+' true offline lesson document');
   else ok(await page.evaluate(()=>!!navigator.serviceWorker.controller),label+' offline navigation');
   await page.waitForFunction(id=>window.mathLesson?.snapshot()?.id===id,row.id);
   await page.evaluate(({id,index})=>{
    const state=JSON.parse(localStorage.getItem('math-explorer-v2')),lesson=state.lessons[id];
    if(!lesson||lesson.cases?.[index]?.attempts?.length)
     throw Error('Only untouched original ratio task position may be selected');
    lesson.index=index;lesson.view='task';localStorage.setItem('math-explorer-v2',JSON.stringify(state));
   },row);
   const reloaded=await page.reload();
   ok(reloaded?.fromServiceWorker()===true,label+' real offline reload');
   await page.waitForFunction(index=>window.mathLesson?.snapshot()?.index===index,row.index);
   const task=await page.evaluate(async({id,index})=>{
    const {sessionTaskFor}=await import('./learning/bridges.js');
    const {LESSONS}=await import('./learning/catalog.js');
    const t=sessionTaskFor(id,index);
    return {type:t.type,nodeId:LESSONS[id]?.topicId,base:t.base,targets:t.targets,
     relation:t.relation,commonUnit:t.commonUnit,labels:t.labels,
     answers:(t.questions||[]).map(q=>String(q.value))};
   },row);
   ok(task.type==='x-r37-pair'&&!!task.nodeId,label+' exact original ratio task and source');
   ok(task.base?.length===2&&task.targets?.length>=1&&
    [...task.base,...task.targets.flat()].every(Number.isSafeInteger),
    label+' source supplies integer proportions, not prewritten student answers');
   ok(await page.evaluate(()=>innerWidth===1920&&innerHeight===1080),label+' standard desktop viewport');
   const inverse=task.relation==='inverse',base=task.base;
   const expected=pair=>inverse?base[0]*base[1]===pair[0]*pair[1]:
    pair[0]*base[1]===pair[1]*base[0];
   const feedback=page.locator('#thinking-feedback');
   const doubleBeads=row.id==='ratioLink37'&&row.index===0;
   if(doubleBeads){
    const prompt=page.locator('#instruction');
    ok(await prompt.isVisible()&&/原来的2倍.*留下这次比较/.test(await prompt.innerText()),
     label+' the requested scale and save step are visible before any input');
   }
   ok(await feedback.count()===0,label+' no original proof before any submission');
   await shot('initial');
   // B37 intentionally disables Check until the learner has really used
   // place and save. Make a genuine incorrect record before the first Check;
   // never force-click a disabled button or seed grading state.
   const first=task.targets[0],firstRelation=expected(first)?'same':'different';
   await field('value',first[0]);await field('second',first[1]);
   await act('place');
   await field('choice',firstRelation==='same'?'different':'same');
   await act('save');
   ok(await feedback.count()===0,label+' initial incorrect saved relation has no strict proof');
   await click('#actions [data-do="check"]');
   const wrong=await snapshot('wrong-submitted',row);
   ok(wrong.attempts.length===1,label+' genuine failed original Check retained');
   ok(wrong.model.board.records.length===1&&wrong.model.board.records[0].correct===false,
    label+' first wrong evidence really came from original visible controls');
   ok(await feedback.count()===0,label+' wrong submitted ratio cannot earn strict evidence');
   const wrongFirst=true;
   if(doubleBeads){
    await field('value',6);await field('second',15);
    await act('place');await field('choice','same');await act('save');
    const hint=page.locator('#extra-controls [data-r37-next]');
    ok(await hint.isVisible()&&/配比判断对了.*2倍/.test(await hint.innerText()),
     label+' an equivalent triple is acknowledged and the double is requested');
    ok(await page.locator('#extra-controls [data-xfield="answers.0"]').count()===0,
     label+' the doubled comparison still needs to be completed');
    await shot('equivalent-triple');
   }
   for(const pair of task.targets){
    await field('value',pair[0]);await field('second',pair[1]);
    await act('place');
    const relation=expected(pair)?'same':'different';
    await field('choice',relation);
    await act('save');
   }
   for(let i=0;i<task.answers.length;i++)await field('answers.'+i,task.answers[i]);
   ok(await feedback.count()===0,label+' unfinished unsubmitted draft has no strict proof');
   await click('#actions [data-do="check"]');
   ok(await feedback.isVisible(),label+' real Check exposes reviewed ratio feedback');
   const success=await snapshot('correct-submitted',row);
   ok(success.attempts.length===2,label+' failed and correct original Checks both preserved');
   ok(JSON.stringify(success.attempts.at(-1).value)===JSON.stringify(success.model),
    label+' latest submission contains all original recorded events');
   const history=success.model.history,records=success.model.board.records;
   ok(history[0].a==='place'&&history[1].a==='save'&&history.at(-1).a==='save',
    label+' actual place and saved judgement order retained');
   const extra=doubleBeads?1:0;
   ok(history.filter(e=>e.a==='place').length===task.targets.length+1+extra,
    label+' each trial and each target has its own genuine placement');
   ok(records.length===task.targets.length+(wrongFirst?1:0)+extra,
    label+' every saved comparison and first wrong attempt preserved');
   if(doubleBeads){
    assert.deepEqual(records.map(r=>r.pair),[['4','10'],['6','15'],['4','10']]);
    assert.deepEqual(records.map(r=>r.correct),[false,true,true]);
   }
   ok(records.at(-1).correct===true&&records.every(rec=>{
    const actual=expected(rec.pair);
    return rec.relation===(actual?'same':'different')&&
     rec.correct===(rec.guess===rec.relation);
   }),label+' every source comparison recomputed using direct cross-products or inverse constant product');
   ok(success.model.board.bad===wrongFirst,label+' old wrong-save flag retains its meaning');
   if(wrongFirst){
    ok(records[0].correct===false&&records[1].correct===true,
     label+' wrong first ratio judgement and later correction remain distinct');
    ok(success.model.board.first.save.guess!==records[1].guess,
     label+' first saved judgement never rewritten to the corrected one');
   }
   if(inverse)ok(task.targets.every(pair=>base[0]*base[1]===pair[0]*pair[1]),
    label+' genuine inverse example preserves product under the given conditions');
   await shot('checked');
   const refresh=await page.reload();
   ok(refresh?.fromServiceWorker()===true,label+' checked work survives actual offline reload');
   await page.waitForFunction(index=>window.mathLesson?.snapshot()?.index===index,row.index);
   ok(await feedback.isVisible(),label+' strict source feedback survives offline reload');
   const saved=await snapshot('reloaded',row);
   ok(JSON.stringify(saved.model)===JSON.stringify(success.model)&&
    JSON.stringify(saved.record)===JSON.stringify(success.record),
    label+' all original observations and checks persist byte-identically');
   await field('value','999');
   ok(await feedback.count()===0,label+' visible unsaved edit revokes strict checked evidence');
   await field('value',task.targets.at(-1)[0]);
   await click('#actions [data-do="check"]');
   ok(await feedback.isVisible(),label+' new actual Check restores current valid ratio proof');
   const rechecked=await snapshot('rechecked',row);
   ok(rechecked.attempts.length===3,label+' recheck appends without deleting earlier attempts');
   await shot('rechecked');
  }
  // Shared Retry on the final source: does not erase prior graded attempts.
  const last=sources.at(-1);label='shared-retry-'+key(last);
  const before=await snapshot('before-retry',last);
  await click('[data-do="p3-retry"]');
  await page.waitForFunction(index=>window.mathLesson?.snapshot()?.index===index,last.index);
  const reset=await snapshot('after-retry',last);
  ok(reset.attempts.length===before.attempts.length,'Retry retains graded attempts');
  ok(reset.model.history.length===0,'Retry clears current ratio construction');
  // Native unchanged V2 download and import into an independent truly empty context.
  label='native-v2-restore';await page.goto(origin.base+'v2.html#trail');
  const source=await decoded(page);
  const started=page.waitForEvent('download');await click('#main [data-do="export"]');
  const download=await started,bytes=fs.readFileSync(await download.path()),backup=JSON.parse(bytes.toString('utf8'));
  ok(backup.app==='math-explorer'&&backup.version===2,'unchanged native V2 backup');
  ok(JSON.stringify(backup.state)===JSON.stringify(source),'export retains every native attempt');
  fs.writeFileSync(path.join(out,'actual-native-v2.json'),bytes);
  async function importFile(buffer,name){
   const chooser=restorePage.waitForEvent('filechooser');
   await restorePage.locator('#main [data-do="import"]').first().click();
   await(await chooser).setFiles({name,mimeType:'application/json',buffer});
   await restorePage.waitForFunction(()=>document.querySelector('#import-file')?.value==='');
   return restorePage.locator('#toast').innerText();
  }
  const raw=()=>restorePage.evaluate(()=>localStorage.getItem('math-explorer-v2'));
  ok((await importFile(bytes,'ratiopair-native-v2.json')).includes('备份已合并'),
   'native chooser imports into empty offline restore');
  const first=await raw();
  ok(JSON.stringify(await decoded(restorePage))===JSON.stringify(backup.state),
   'restored original errors and corrections intact');
  ok((await importFile(bytes,'ratiopair-repeat-v2.json')).includes('备份已合并'),
   'native repeat import accepted');
  ok(await raw()===first,'byte-idempotent repeat restore');
  ok(!(await importFile(Buffer.from('{'),'ratiopair-corrupt-v2.json')).includes('备份已合并'),
   'corrupt V2 rejected');
  ok(await raw()===first,'rejected package does not damage original bytes');
  const restored=await restorePage.goto(origin.base+'learn.html#ratioProblem37');
  ok(restored?.fromServiceWorker()===true,'restored original lesson accessible offline');
  await restorePage.waitForFunction(()=>window.mathLesson?.snapshot()?.id==='ratioProblem37');
  ok(await restorePage.locator('#thinking-feedback').isVisible(),
   'previous successful ratio relation proof restored offline');
  await restorePage.screenshot({path:path.join(out,'native-v2-restored.png'),fullPage:false});
  screenshots.push('native-v2-restored.png');
  ok(errors.length===0,'no page exception or external request');
  save();console.log('P9_RATIOPAIR_BROWSER_OK '+JSON.stringify({native:sources.length,
   checks:checks.length,captures:captures.length,sha:checkoutSha,viewport:STANDARD_DESKTOP_VIEWPORT}));
 }catch(e){
  errors.push(label+': '+String(e));
  await page?.screenshot({path:path.join(out,'failure.png')}).then(()=>screenshots.push('failure.png')).catch(()=>{});
  save();console.error(e.stack||String(e));process.exitCode=1;
 }finally{
  await restoreContext?.close().catch(()=>{});await context?.close().catch(()=>{});
  await browser?.close().catch(()=>{});await origin?.close().catch(()=>{});
 }
}
if(require.main===module)main().catch(e=>{console.error(e.stack||String(e));process.exitCode=1;});
