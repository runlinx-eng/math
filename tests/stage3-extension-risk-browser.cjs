'use strict';
// #378: exact three first-pass extension risk positions. No production edits,
// synthetic answers in storage, or transfer of core/bridge coverage.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.MATH_PLAYWRIGHT_MODULE||'playwright');
const {createOrigin,capture}=require('./helpers/p9-basic-artifact.cjs');
const {newDesktopContext,STANDARD_DESKTOP_VIEWPORT}=require('./helpers/standard-desktop-viewport.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification/stage3-extension-risk');
const sha=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
const entry=name=>import(pathToFileURL(path.join(root,name)).href);
const checks=[],observations=[],screenshots=[],errors=[];
const mark=(v,label)=>{assert.ok(v,label);checks.push(label);};
const same=(a,b,label)=>{assert.deepEqual(a,b,label);checks.push(label);};
async function run(){
 fs.mkdirSync(out,{recursive:true});
 let origin,browser,context,page,browserVersion=null,current=null,failure=null;
 try{
  const {sessionTaskFor}=await entry('dist/learning/bridges.js');
  const {inspect}=await entry('dist/learning/tasks.js');
  const b21=await entry('dist/learning/phase5/b21-model.js');
  origin=await createOrigin(root);browser=await chromium.launch({headless:true});browserVersion=browser.version();
  context=await newDesktopContext(browser);page=await context.newPage();
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin.base))errors.push('remote '+r.url());});
  const wait=(id,index)=>page.waitForFunction(({id,index})=>window.mathLesson?.snapshot()?.id===id&&mathLesson.snapshot().index===index&&mathLesson.snapshot().view==='task',{id,index});
  const snap=()=>page.evaluate(()=>mathLesson.snapshot());
  const check=()=>page.locator('#actions [data-do="check"]').click();
  const next=()=>page.locator('#actions [data-do="next"]').click();
  async function control(sel){
   const el=page.locator(sel);assert.equal(await el.count(),1,'unique original control '+sel);
   for(let i=0;i<12&&!(await el.isVisible());i++){
    const closed=el.locator('xpath=ancestor::details[not(@open) and not(ancestor::details[not(@open)])]');
    assert.equal(await closed.count(),1,'closed disclosure for '+sel);
    await closed.locator(':scope > summary').click();
   }
   assert.ok(await el.isVisible(),'visible '+sel);return el;
  }
  async function field(key,value){
   const el=await control('[data-xfield="'+key+'"]');
   if(await el.evaluate(e=>e.tagName)==='SELECT')await el.selectOption(String(value));
   else if(await el.getAttribute('type')==='range'){
    const want=Number(value);
    for(let i=0;i<100;i++){
     const actual=Number(await el.inputValue());if(actual===want)return;
     await el.press(actual<want?'ArrowRight':'ArrowLeft');
    }
    assert.fail('range did not reach '+key+' '+want);
   }else await el.fill(String(value));
  }
  async function action(name,data={}){
   const sel='[data-x="'+name+'"]'+Object.entries(data).map(([k,v])=>'[data-'+k+'="'+v+'"]').join('');
   await (await control(sel)).click();
  }
  async function steps(ss){for(const s of ss)if(s.field)await field(s.field,s.value);else await action(s.action,s.data);}
  async function shot(tag){const name=tag+'.png';await page.screenshot({path:path.join(out,name),fullPage:true});screenshots.push(name);}
  async function record(row,stage){
   const tag=row.id+'-'+row.index;
   const r=await capture(page,out,tag,row,stage);
   observations.push({id:row.id,index:row.index,stage,attempts:r.attempts.length,correct:inspect(row.task,r.model).correct,storage:r.storage});
   return r;
  }
  async function open(id){
   await page.goto(origin.base+'learn.html#'+id);
   await page.waitForFunction(id=>window.mathLesson?.snapshot()?.id===id,id);
   const start=page.locator('[data-do="start"]');
   if(await start.isVisible())await start.click();
   await wait(id,0);
  }
  const rows=[['datavocab',0,'x-chartlab'],['datasummary',0,'x-statbrief'],['datasummary',1,'x-statbrief']];
  for(const [id,index,type] of rows){
   const tag=id+'-'+index;current=tag;const task=sessionTaskFor(id,index),row={id,index,task};
   assert.equal(task.type,type,tag+' native task type');
   if(index===0)await open(id);else await wait(id,index);
   await shot(tag+'-initial');
   await check();
   const blank=await record(row,'blank-check');
   mark(blank.attempts.length===1&&!inspect(task,blank.attempts[0].value).correct,tag+' blank Check rejected and recorded');
   mark(!(await snap()).summary.cases[index].complete,tag+' blank cannot advance');
   if(type==='x-chartlab'){
    same(task.counts,[15,10,5],tag+' original counts');
    same(task.scale,5,tag+' original scale');
    await field('scale',5);
    for(let i=0;i<3;i++)await field('heights.'+i,[3,2,1][i]);
    for(const view of ['bar','table','picture','tally']){
     await action('chart-view',{value:view});
     const r=await record(row,'view-'+view);
     same(r.model.view,view,tag+' selected '+view);
     same(r.model.heights.map(h=>h*r.model.scale),[15,10,5],tag+' counts unchanged in '+view);
    }
    for(const [k,v] of Object.entries({title:'preference',x:'category',y:'count','terms.tally':'marks','terms.frequency':'times','terms.picture':'symbols'}))await field(k,v);
    // The difference is a visible required field, distinct from setting up the chart.
    await field('answer','');
   }else{
    const plan=b21.solveSteps(task);
    assert.ok(plan.some(s=>s.field==='unit')&&plan.some(s=>s.action==='b21-report'),tag+' original summary controls');
    if(index===1)assert.ok(plan.some(s=>s.field==='answers.0'&&s.value==='tail'),tag+' long-tail reason in original plan');
    await steps(plan.map(s=>s.field==='unit'?{...s,value:'none'}:s));
   }
   await check();
   const wrong=await record(row,'wrong-check');
   mark(wrong.attempts.length===2&&!inspect(task,wrong.attempts[1].value).correct,tag+' incomplete/wrong-unit Check rejected');
   same(wrong.attempts.slice(0,1),blank.attempts,tag+' first error retained');
   mark(!(await snap()).summary.cases[index].complete,tag+' wrong cannot advance');
   await shot(tag+'-wrong');
   await page.reload();await wait(id,index);
   const restored=await record(row,'wrong-reload');
   same(restored.attempts,wrong.attempts,tag+' wrong attempts survive refresh');
   same(restored.model,wrong.model,tag+' wrong draft survives refresh');
   if(type==='x-chartlab'){
    await field('answer',10);
   }else{
    await field('unit',task.unit);
    const stale=await record(row,'edited-before-report');
    mark(!inspect(task,stale.model).correct,tag+' edited unit requires fresh report');
    await action('b21-report');
   }
   const draft=await record(row,'corrected-draft');
   mark(inspect(task,draft.model).correct,tag+' real corrected model passes original grader');
   same(draft.attempts,wrong.attempts,tag+' editing does not fabricate Check');
   await check();
   const good=await record(row,'correct-check');
   mark(good.attempts.length===3&&inspect(task,good.attempts[2].value).correct,tag+' correct real Check');
   same(good.attempts.slice(0,2),wrong.attempts,tag+' both previous attempts retained');
   mark((await snap()).summary.cases[index].complete,tag+' correct Check completes target');
   await shot(tag+'-correct');
   await page.reload();await wait(id,index);
   const reloaded=await record(row,'correct-reload');
   same(reloaded.attempts,good.attempts,tag+' all three submissions survive reload');
   same(reloaded.model,good.model,tag+' correct model survives reload');
   await next();await wait(id,index+1);
   const advanced=await record(row,'next');
   same(advanced.attempts,good.attempts,tag+' Next preserves target history');
   mark((await snap()).index===index+1,tag+' reaches actual next task');
   await shot(tag+'-next');
  }
  // #378: independently try plausible paths that the original model solution
  // skips. Keep observations separate from the mandatory baseline. A rejected
  // alternative is evidence to review, not a requirement to keep rejecting it.
  await context.close();
  context=await newDesktopContext(browser,{reducedMotion:'reduce'});
  page=await context.newPage();
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin.base))errors.push('remote '+r.url());});
  const probes=[];
  async function observe(tag,submit=false){
   current=tag;
   if(submit)await check();
   const {id,index}=await snap();
   const r=await capture(page,out,'audit-'+id,{id,index},tag);
   const state=await page.evaluate(()=>{
    const text=selector=>document.querySelector(selector)?.innerText||'';
    const rect=el=>{
     const {top,bottom,left,right}=el.getBoundingClientRect();
     return {top,bottom,left,right};
    };
    const controlList=Array.from(document.querySelectorAll('#work [data-xfield],#work [data-x]')).map(el=>({
     key:el.dataset.xfield||el.dataset.x,visible:!!el.getClientRects().length,
     box:rect(el),label:el.labels?.[0]?.innerText.split('\n')[0]||el.textContent.trim()
    }));
    return {prompt:text('#instruction'),cue:text('#action-cue'),work:text('#work'),
     feedback:text('#check-feedback'),feedbackBox:rect(document.querySelector('#check-feedback')),
     next:!!document.querySelector('#actions [data-do="next"]:not([disabled])'),
     controls:controlList,scrollY,width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth};
   });
   probes.push({id,index,tag,submit,checks:r.attempts.length,storage:r.storage,...state});
   fs.writeFileSync(path.join(out,'control-paths.json'),JSON.stringify({sha,probes},null,2));
   await shot('audit-'+tag);
   if(submit){
    same(r.attempts.at(-1)?.value,r.model,tag+' Check retained displayed work');
    same(state.next,inspect(sessionTaskFor(id,index),r.model).correct,tag+' Next tracks the actual Check result');
   }
   return state;
  }
  const fill=async values=>{for(const [key,value] of Object.entries(values))await field(key,value);};
  const draw=async scale=>{
   await field('scale',scale);
   for(const [i,n] of [15,10,5].entries())await field('heights.'+i,n/scale);
  };
  await open('datavocab');
  await observe('chart-entry');
  await draw(1);
  for(const value of ['table','picture','tally','bar'])await action('chart-view',{value});
  await fill({title:'preference',x:'category',y:'count',answer:10,
   'terms.tally':'marks','terms.frequency':'times','terms.picture':'symbols'});
  await observe('chart-one-vote',true);
  await draw(5);
  mark((await observe('chart-five-votes',true)).next,'explicit five-vote scale completes');
  await open('datasummary');
  const report=()=>action('b21-report');
  await fill({who:'who',n:'25',attribute:'attribute',method:'method',unit:'秒',pair:'median',
   center:'0.32',spread:'0.12',scope:'records',reason:'middle'});
  await report();
  await observe('reaction-outlier-blank',true);
  await field('outlier','4.2');
  await observe('reaction-edited',true);
  await field('reason','all');
  await report();
  await observe('reaction-mismatched-reason',true);
  await field('reason','middle');
  await report();
  mark((await observe('reaction-median',true)).next,'median and IQR accepted');
  await fill({pair:'mean',center:'0.478',spread:'0.29792',reason:'all'});
  await report();
  mark((await observe('reaction-mean',true)).next,'mean and MAD accepted');
  await next();await wait('datasummary',1);
  await fill({who:'who',n:'11',attribute:'attribute',method:'method',unit:'分钟',pair:'median',
   center:'10',spread:'11',scope:'records'});
  await report();
  await observe('commute-reason-blank',true);
  await field('answers.0','always');
  await observe('commute-reason-wrong',true);
  await field('answers.0','tail');
  mark((await observe('commute-reason-only',true)).next,'correcting the follow-up alone suffices');
  await next();await wait('datasummary',2);
  // Compare the two sibling tasks using the same chart data and scale check.
  await open('displaypurpose');
  for(const [index,reason] of ['exact','compare'].entries()){
   await wait('displaypurpose',index);
   await draw(1);
   for(const value of ['table','bar'])await action('chart-view',{value});
   await fill({most:'0',preferred:index?'bar':'table',reason,answer:10});
   await observe('purpose-'+index+'-one',true);
   await draw(5);
   mark((await observe('purpose-'+index+'-five',true)).next,'sibling chart verifies at original scale');
   if(!index)await next();
  }
  same(errors,[],'no page errors or external HTTP requests');
  console.log('STAGE3_EXTENSION_RISK_CHROMIUM_OK '+JSON.stringify({testedCheckoutSha:sha,positions:3,checks:checks.length,observations:observations.length}));
 }catch(e){
  failure=String(e.stack||e);
  if(page)await page.screenshot({path:path.join(out,'failure.png'),fullPage:true}).catch(()=>{});
  throw e;
 }finally{
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({schema:'stage3-extension-risk-browser/1',testedCheckoutSha:sha,chromium:browserVersion,viewport:STANDARD_DESKTOP_VIEWPORT,originalControls:true,seededLessonPositionOnly:false,current,checks,observations,screenshots,errors,failure},null,2)+'\n');
  await context?.close().catch(()=>{});await browser?.close().catch(()=>{});await origin?.close().catch(()=>{});
 }
}
run().catch(e=>{console.error(e.stack||e);process.exitCode=1;});
