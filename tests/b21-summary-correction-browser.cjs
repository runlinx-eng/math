'use strict';
// #378: exact three original B21 summary positions through real controls.
// No seeded answers, positions, or work; keep the first-pass audit independent.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.MATH_PLAYWRIGHT_MODULE||'playwright');
const {createOrigin,capture}=require('./helpers/p9-basic-artifact.cjs');
const {newDesktopContext,STANDARD_DESKTOP_VIEWPORT}=require('./helpers/standard-desktop-viewport.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification/b21-summary-correction');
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
  const rows=[0,1,2].map(index=>['datasummary',index,'x-statbrief']);
  for(const [id,index,type] of rows){
   const tag=id+'-'+index;current=tag;const task=sessionTaskFor(id,index),row={id,index,task};
   assert.equal(task.type,type,tag+' native task type');
   if(index===0)await open(id);else await wait(id,index);
   if(index===0){
    const guide=page.locator('[data-b21-reaction-guide]');
    mark(await guide.isVisible(),tag+' visible observation guide before fields');
    same(await guide.locator('[data-b21-reaction-all] circle').count(),25,tag+' full view has every record');
    same(await guide.locator('[data-b21-reaction-near] circle').count(),24,tag+' local view has only in-range records');
    mark((await guide.innerText()).includes('两图刻度不同'),tag+' local scale explicitly distinguished');
    mark(await guide.evaluate(el=>!!(el.compareDocumentPosition(document.querySelector('[data-xfield="who"]'))&Node.DOCUMENT_POSITION_FOLLOWING)),tag+' observation precedes summary fields');
    await shot(tag+'-observation');
   }else same(await page.locator('[data-b21-reaction-guide]').count(),0,tag+' other configurations retain original view');
   await shot(tag+'-initial');
   await check();
   const blank=await record(row,'blank-check');
   mark(blank.attempts.length===1&&!inspect(task,blank.attempts[0].value).correct,tag+' blank Check rejected and recorded');
   mark(!(await snap()).summary.cases[index].complete,tag+' blank cannot advance');
   const plan=b21.solveSteps(task);
   assert.ok(plan.some(s=>s.field==='unit')&&plan.some(s=>s.action==='b21-report'),tag+' original summary controls');
   if(index===1)assert.ok(plan.some(s=>s.field==='answers.0'&&s.value==='tail'),tag+' long-tail reason in original plan');
   await steps(plan.map(s=>s.field==='unit'?{...s,value:'none'}:s));
   const summaryCard=page.locator('.b21-card').filter({hasText:'你拼出的摘要'});
   mark((await summaryCard.innerText()).includes('没有单位'),tag+' selected missing unit has visible label');
   mark(!/\bnone\b/.test(await summaryCard.innerText()),tag+' internal none never leaks into summary');
   await check();
   const wrong=await record(row,'wrong-check');
   mark(wrong.attempts.length===2&&!inspect(task,wrong.attempts[1].value).correct,tag+' incomplete/wrong-unit Check rejected');
   same(wrong.attempts.slice(0,1),blank.attempts,tag+' first error retained');
   mark(!(await snap()).summary.cases[index].complete,tag+' wrong cannot advance');
   mark((await page.locator('#check-feedback').innerText()).includes('先核对「使用的单位」'),tag+' Check identifies incorrect unit');
   mark(!/平均14|平均是14/.test(await page.locator('#check-feedback').innerText()),tag+' no unrelated average example');
   await shot(tag+'-wrong');
   await page.reload();await wait(id,index);
   const restored=await record(row,'wrong-reload');
   same(restored.attempts,wrong.attempts,tag+' wrong attempts survive refresh');
   same(restored.model,wrong.model,tag+' wrong draft survives refresh');
   mark((await summaryCard.innerText()).includes('没有单位'),tag+' restored wrong report still has readable unit label');
   await field('unit',task.unit);
   const stale=await record(row,'edited-before-report');
   mark(!inspect(task,stale.model).correct,tag+' edited unit requires fresh report');
   await action('b21-report');
   mark(!(await summaryCard.innerText()).includes('没有单位'),tag+' regenerated summary uses corrected unit');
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
   await next();
   if(index===2)await page.waitForFunction(id=>mathLesson.snapshot().id===id&&mathLesson.snapshot().view==='summary',id);
   else await wait(id,index+1);
   const advanced=await record(row,'next');
   same(advanced.attempts,good.attempts,tag+' Next preserves target history');
   mark(index===2?(await snap()).view==='summary':(await snap()).index===index+1,tag+' reaches actual next task or lesson summary');
   await shot(tag+'-next');
  }
  same(errors,[],'no page errors or external HTTP requests');
  console.log('B21_SUMMARY_CORRECTION_CHROMIUM_OK '+JSON.stringify({testedCheckoutSha:sha,positions:3,checks:checks.length,observations:observations.length}));
 }catch(e){
  failure=String(e.stack||e);
  if(page)await page.screenshot({path:path.join(out,'failure.png'),fullPage:true}).catch(()=>{});
  throw e;
 }finally{
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({schema:'b21-summary-correction-browser/1',testedCheckoutSha:sha,chromium:browserVersion,viewport:STANDARD_DESKTOP_VIEWPORT,originalControls:true,seededLessonPositionOnly:false,current,checks,observations,screenshots,errors,failure},null,2)+'\n');
  await context?.close().catch(()=>{});await browser?.close().catch(()=>{});await origin?.close().catch(()=>{});
 }
}
run().catch(e=>{console.error(e.stack||e);process.exitCode=1;});
