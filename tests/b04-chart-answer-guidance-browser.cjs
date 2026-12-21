'use strict';
const {resumeBlankForms}=require('./helpers/statistics-legacy-drafts.cjs');
// #378: exact B04 native chart correction, using only original visible controls.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.MATH_PLAYWRIGHT_MODULE||'playwright');
const {createOrigin,capture}=require('./helpers/p9-basic-artifact.cjs');
const {newDesktopContext,STANDARD_DESKTOP_VIEWPORT}=require('./helpers/standard-desktop-viewport.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification/b04-chart-answer-guidance');
const sha=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
const entry=name=>import(pathToFileURL(path.join(root,name)).href);
const checks=[],observations=[],screenshots=[],viewportChecks=[],errors=[];
const mark=(v,label)=>{assert.ok(v,label);checks.push(label);};
const same=(a,b,label)=>{assert.deepEqual(a,b,label);checks.push(label);};
async function run(){
 fs.mkdirSync(out,{recursive:true});
 let origin,browser,context,page,browserVersion=null,current=null,failure=null;
 try{
  const {sessionTaskFor}=await entry('dist/learning/bridges.js');
  const {inspect}=await entry('dist/learning/tasks.js');
  origin=await createOrigin(root);browser=await chromium.launch({headless:true});browserVersion=browser.version();
  context=await newDesktopContext(browser);
  await resumeBlankForms(context,origin.base,['datavocab']);
  page=await context.newPage();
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
  async function shot(tag){const name=tag+'.png';await page.screenshot({path:path.join(out,name),fullPage:true});screenshots.push(name);}
  // Full-page images cannot establish whether a sticky footer intercepts a pointer.
  // Record real viewport hit tests, then use wheel and mouse only to reach two native controls.
  async function viewportShot(tag){const name=tag+'.png';await page.screenshot({path:path.join(out,name),fullPage:false});screenshots.push(name);}
  async function geometry(el){
   return el.evaluate(e=>{
    const rect=x=>{if(!x)return null;const r=x.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
    const r=rect(e),bar=document.querySelector('#scene .execution-command');
    const points=[.2,.5,.8].map(f=>{const x=r.left+r.width*f,y=r.top+r.height/2,inside=x>=0&&x<innerWidth&&y>=0&&y<innerHeight,hit=inside?document.elementFromPoint(x,y):null;return {x,y,inside,controlHit:!!hit&&(hit===e||e.contains(hit)),actionBarHit:!!hit&&!!bar&&bar.contains(hit),hitTag:hit?.tagName||null,hitId:hit?.id||null};});
    const measuredViewport={width:innerWidth,height:innerHeight};
    return {viewport:measuredViewport,scrollY,control:r,actionBar:rect(bar),actionBarPosition:bar?getComputedStyle(bar).position:null,points,centerReachable:points[1].controlHit};
   });
  }
  async function probeControl(key,tag){
   const el=await control('[data-xfield="'+key+'"]');
   const samples=[await geometry(el)],v=page.viewportSize();
   await page.mouse.move(v.width/2,v.height/2);
   for(let i=0;i<15&&!samples.at(-1).centerReachable;i++){
    const g=samples.at(-1),center=g.control.top+g.control.height/2;
    await page.mouse.wheel(0,center<v.height*.2?-180:180);
    await page.waitForTimeout(150);
    samples.push(await geometry(el));
   }
   const last=samples.at(-1);viewportChecks.push({stage:'wheel-reach',key,samples});
   await viewportShot(tag+'-viewport-'+key);
   mark(last.centerReachable,'real pointer reachable after scrolling '+key);
   await page.mouse.click(last.points[1].x,last.points[1].y);
   mark(await el.evaluate(e=>document.activeElement===e),'real pointer focuses original '+key);
   if(await el.evaluate(e=>e.tagName)==='SELECT')await page.keyboard.press('Escape');
  }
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
  const id='datavocab',index=0,tag=id+'-'+index;current=tag;
  const task=sessionTaskFor(id,index),row={id,index,task};
  assert.equal(task.type,'x-chartlab');assert.equal(task.vocab,true);
  await open(id);await shot(tag+'-initial');
  const axes=page.locator('[data-b04-chart-settings]'),terms=page.locator('[data-b04-stat-terms]'),read=page.locator('[data-b04-read-chart]');
  mark(await axes.isVisible()&&await terms.isVisible()&&await read.isVisible(),'three distinct chart tasks visible');
  for(const key of ['title','x','y'])same(await axes.locator('[data-xfield="'+key+'"]').count(),1,'axis setting in chart section '+key);
  same(await axes.locator('[data-xfield^="terms."]').count(),0,'no statistical vocabulary field inside chart settings');
  for(const key of ['tally','frequency','picture'])same(await terms.locator('[data-xfield="terms.'+key+'"]').count(),1,'vocabulary in independent section '+key);
  same(await read.locator('[data-xfield="answer"]').count(),1,'difference in chart reading section');
  mark((await terms.innerText()).includes('这里不是条形图的设置'),'vocabulary purpose explicitly distinguished');
  const initialCue=await page.locator('#action-cue').innerText();
  mark(await page.locator('#action-cue').isVisible()&&initialCue.includes('最多与最少相差')&&initialCue.includes('三个术语'),'first visible cue states all required operations before Check');
  mark(!/\d/.test(initialCue),'first cue does not reveal numerical solution');
  await viewportShot(tag+'-viewport-initial');
  for(const key of ['y','answer'])viewportChecks.push({stage:'initial',key,samples:[await geometry(await control('[data-xfield="'+key+'"]'))]});
  await probeControl('y',tag);await probeControl('answer',tag);
  same((await page.locator('[data-xfield="answer"]').inputValue()),'','pointer probing leaves original answer blank');
  await check();
  const blank=await record(row,'blank-check');
  mark(blank.attempts.length===1&&!inspect(task,blank.attempts[0].value).correct,'blank rejected and recorded');
  mark(!(await snap()).summary.cases[index].complete,'blank cannot advance');
  mark(!(await page.locator('#check-feedback').innerText()).includes('请补填「最多与最少相差」'),'incomplete chart retains general guidance');
  same(task.counts,[15,10,5],'original counts');same(task.scale,5,'original scale');
  await field('scale',5);
  for(let i=0;i<3;i++)await field('heights.'+i,[3,2,1][i]);
  for(const view of ['bar','table','picture','tally']){
   await action('chart-view',{value:view});
   const r=await record(row,'view-'+view);
   same(r.model.view,view,'selected '+view);same(r.model.heights.map(h=>h*r.model.scale),[15,10,5],'counts preserved '+view);
   const currentLabel={bar:'当前是条形统计图',table:'当前是表格',picture:'当前是图案记录',tally:'当前是计数笔画'}[view];
   mark((await axes.innerText()).includes(currentLabel),'current representation explicitly named '+view);
   same(await axes.locator('[data-xfield^="terms."]').count(),0,'vocabulary stays outside chart settings '+view);
  }
  for(const [k,v] of Object.entries({title:'preference',x:'category',y:'count','terms.tally':'marks','terms.frequency':'times','terms.picture':'symbols'}))await field(k,v);
  // Wrong axis and terminology are each corrected without changing other values.
  await field('answer',10);
  await field('y','category');await check();const wrongAxis=await record(row,'wrong-axis');
  mark(!inspect(task,wrongAxis.model).correct,'wrong axis rejected');
  mark((await page.locator('#check-feedback').innerText()).includes('「纵轴放什么」'),'specific axis feedback');
  await shot(tag+'-wrong-axis');
  await field('y','count');await field('terms.tally','times');await check();const wrongTerm=await record(row,'wrong-term');
  mark(!inspect(task,wrongTerm.model).correct,'wrong term rejected');
  mark((await page.locator('#check-feedback').innerText()).includes('统计术语「计数笔画」'),'specific vocabulary feedback');
  same(wrongTerm.attempts.slice(0,-1),wrongAxis.attempts,'axis attempt retained');
  await shot(tag+'-wrong-term');
  await field('terms.tally','marks');
  const input=await control('[data-xfield="answer"]');
  await field('answer','');same(await input.inputValue(),'','original difference control empty');
  await check();const missing=await record(row,'missing-difference');
  mark(missing.attempts.length===4&&!inspect(task,missing.attempts.at(-1).value).correct,'missing difference rejected');
  same(missing.attempts.slice(0,3),wrongTerm.attempts,'initial and vocabulary errors retained');
  mark((await page.locator('#check-feedback').innerText()).includes('请补填「最多与最少相差」'),'Check identifies missing difference');
  mark(!(await snap()).summary.cases[index].complete,'missing difference cannot advance');
  await shot(tag+'-missing');
  await field('answer',9);await check();const wrong=await record(row,'wrong-difference');
  mark(wrong.attempts.length===5&&!inspect(task,wrong.attempts.at(-1).value).correct,'wrong difference rejected');
  same(wrong.attempts.slice(0,4),missing.attempts,'all earlier errors retained');
  const guidance=await page.locator('#check-feedback').innerText();
  mark(guidance.includes('请核对「最多与最少相差」'),'Check identifies wrong difference');
  mark(!guidance.includes('10'),'Check does not reveal numerical answer');
  mark(!(await snap()).summary.cases[index].complete,'wrong difference cannot advance');
  await shot(tag+'-wrong');
  await page.reload();await wait(id,index);
  const restored=await record(row,'wrong-reload');same(restored.attempts,wrong.attempts,'five wrong attempts survive refresh');same(restored.model,wrong.model,'wrong draft survives refresh');
  await field('answer',10);
  const draft=await record(row,'corrected-draft');mark(inspect(task,draft.model).correct,'corrected model passes original grader');same(draft.attempts,wrong.attempts,'editing does not create Check');
  await check();const good=await record(row,'correct-check');
  mark(good.attempts.length===6&&inspect(task,good.attempts.at(-1).value).correct,'correct real Check');same(good.attempts.slice(0,5),wrong.attempts,'all previous errors retained');
  mark((await snap()).summary.cases[index].complete,'correct Check completes target');await shot(tag+'-correct');
  await page.reload();await wait(id,index);const reloaded=await record(row,'correct-reload');
  same(reloaded.attempts,good.attempts,'six attempts survive reload');same(reloaded.model,good.model,'correct model survives reload');
  await next();await wait(id,index+1);const advanced=await record(row,'next');
  same(advanced.attempts,good.attempts,'Next preserves target history');mark((await snap()).index===index+1,'real next task reached');await shot(tag+'-next');
  same(errors,[],'no page errors or external HTTP requests');
  console.log('B04_CHART_ANSWER_GUIDANCE_CHROMIUM_OK '+JSON.stringify({testedCheckoutSha:sha,positions:1,checks:checks.length,observations:observations.length,viewportChecks:viewportChecks.length}));
 }catch(e){
  failure=String(e.stack||e);
  if(page)await page.screenshot({path:path.join(out,'failure.png'),fullPage:true}).catch(()=>{});
  throw e;
 }finally{
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({schema:'b04-chart-answer-guidance-browser/1',testedCheckoutSha:sha,chromium:browserVersion,viewport:STANDARD_DESKTOP_VIEWPORT,originalControls:true,legacyBlankForms:true,seededLessonPositionOnly:false,current,checks,observations,screenshots,viewportChecks,errors,failure},null,2)+'\n');
  await context?.close().catch(()=>{});await browser?.close().catch(()=>{});await origin?.close().catch(()=>{});
 }
}
run().catch(e=>{console.error(e.stack||e);process.exitCode=1;});
