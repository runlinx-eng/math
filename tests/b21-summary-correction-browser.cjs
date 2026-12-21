'use strict';
const {resumeBlankForms}=require('./helpers/statistics-legacy-drafts.cjs');
// #378: exact three original B21 summary positions through real controls.
// A pre-upgrade blank form. All entries and checks use the original controls.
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
  const {LESSONS}=await entry('dist/learning/catalog.js');
  const {inspect}=await entry('dist/learning/tasks.js');
  const b21=await entry('dist/learning/phase5/b21-model.js');
  origin=await createOrigin(root);browser=await chromium.launch({headless:true});browserVersion=browser.version();
  context=await newDesktopContext(browser);
  await resumeBlankForms(context,origin.base,['datasummary']);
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
   if(index===1){
    const guide=page.locator('[data-b21-commute-guide]');
    mark(await guide.isVisible(),tag+' visible commute observation guide');
    const full=guide.locator('[data-b21-commute-all] circle title'),near=guide.locator('[data-b21-commute-near] circle title');
    same(await full.allTextContents(),task.values.map(n=>String(n)+' 分钟'),tag+' all original commute records');
    same(await near.allTextContents(),task.values.filter(n=>n>=0&&n<=30).map(n=>String(n)+' 分钟'),tag+' only in-range local records');
    const wording=await guide.innerText();
    mark(wording.includes('两图刻度不同')&&wording.includes('70分钟会怎样影响平均数')&&wording.includes('比较平均数与中位数'),tag+' interpretation and different scales explicit');
    mark(wording.includes('摘要表单没有单独填写这份记录的地方')&&wording.includes('用自己的话留下发现（可选）')&&wording.includes('不参与自动判题'),tag+' optional explanation separated from graded summary');
    const discovery=page.locator('summary').filter({hasText:'用自己的话留下发现（可选）'});
    same(await discovery.count(),1,tag+' referenced optional discovery control exists');
    same(await discovery.locator('..').locator('[data-xfield="prose"]').count(),1,tag+' optional discovery has original input');
    same(await page.locator('[data-xfield="outlier"]').count(),0,tag+' no new graded outlier field');
    mark(await guide.evaluate(el=>!!(el.compareDocumentPosition(document.querySelector('[data-xfield="who"]'))&Node.DOCUMENT_POSITION_FOLLOWING)),tag+' observation precedes summary fields');
    await shot(tag+'-commute-observation');
   }else same(await page.locator('[data-b21-commute-guide]').count(),0,tag+' commute guide scoped to matching task');
   if(index===0){
    const summary=page.locator('.b21-summary-fields'),spread=summary.locator('[data-xfield="spread"]');
    same(await summary.locator('[data-b21-quartile-group] [data-b21-rank]').count(),25,tag+' sorted data preserves all 25 values');
    same(await summary.locator('[data-b21-quartile-group="下半组"] [data-b21-middle]').count(),2,tag+' two lower middle candidates');
    same(await summary.locator('[data-b21-quartile-group="整体中间"] [data-b21-middle]').count(),1,tag+' overall middle separate');
    same(await summary.locator('[data-b21-quartile-group="上半组"] [data-b21-middle]').count(),2,tag+' two upper middle candidates');
    const reference=summary.locator('[data-b21-stat-reference]'),medianGuide=summary.locator('[data-b21-method-view="median"]'),meanGuide=summary.locator('[data-b21-method-view="mean"]');
    mark(!await reference.evaluate(el=>el.open),tag+' reference collapsed by default');
    mark(!await medianGuide.evaluate(el=>el.open),tag+' calculation collapsed by default');
    mark(!await summary.locator('[data-b21-quartile-ruler]').isVisible(),tag+' detailed ruler not on main path');
    await reference.locator('summary').click();
    mark(await reference.locator('table').isVisible(),tag+' reference accessible on request');
    mark((await reference.innerText()).includes('不是你已填写或独立计算的结果'),tag+' reference source clearly distinguished');
    const expectedStats=b21.stats(task.values);
    for(const value of [expectedStats.median,expectedStats.iqr,expectedStats.mean,expectedStats.mad]){
     mark((await reference.innerText()).includes(String(Math.round(value*1e8)/1e8)+' '+task.unit),tag+' reference matches actual statistics');
    }
    await shot(tag+'-reference');
    await reference.locator('summary').click();
    same(await spread.inputValue(),'',tag+' original answer not prefilled');
    await field('pair','mean');
    mark(await meanGuide.isVisible(),tag+' mean guide selected');
    mark(!await meanGuide.evaluate(el=>el.open),tag+' mean calculation also collapsed by default');
    await meanGuide.locator('summary').click();
    mark(await meanGuide.locator('[data-b21-mean-rank]').first().isVisible(),tag+' mean calculation accessible on request');
    await meanGuide.locator('summary').click();
    mark(await spread.locator('..').getByText('平均绝对离差（MAD）',{exact:true}).isVisible(),tag+' actual mean field label');
    mark(!await summary.locator('[data-b21-method-view="median"]').isVisible(),tag+' other method hidden');
    await field('pair','median');
    mark(await medianGuide.isVisible(),tag+' median guide selected');
    await medianGuide.locator('summary').click();
    mark(await summary.locator('[data-b21-quartile-ruler]').isVisible(),tag+' quartile distance available on request');
    await shot(tag+'-quartile-calculation');
    await medianGuide.locator('summary').click();
    mark(await spread.locator('..').getByText('四分位距（IQR）',{exact:true}).isVisible(),tag+' actual quartile field label');
    await field('pair','');
    same(await spread.inputValue(),'',tag+' switching methods does not fill answer');
    mark(!await medianGuide.evaluate(el=>el.open),tag+' return to compact summary');
   }
   if(index===2){
    same(await page.locator('#instruction').innerText(),"有人把这组记录简写成“平均是14”（这个说法尚未核对）。按给定记录补全摘要：说明记录对象、份数、中心统计量、单位和离散程度统计量。",tag+' quoted average is explicitly unverified');
    same(await page.locator('[data-xfield="center"]').inputValue(),'',tag+' center not prefilled');
   }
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
   if(index===1){
    const observation='有一份通勤用时70分钟，明显比其他记录长；仅凭时间不能知道原因。';
    await field('prose',observation);
    const noted=await record(row,'optional-observation');
    same(noted.model.prose,observation,tag+' learner writes optional observation through original control');
    same(noted.model.board.saved,draft.model.board.saved,tag+' optional observation does not rewrite structured report');
    same(noted.attempts,draft.attempts,tag+' optional observation does not create an attempt');
    mark(inspect(task,noted.model).correct,tag+' optional observation does not invalidate correct structured report');
    await shot(tag+'-optional-observation');
    await page.reload();await wait(id,index);
    const restoredNote=await record(row,'optional-observation-reload');
    same(restoredNote.model,noted.model,tag+' optional observation and report survive reload');
    same(restoredNote.attempts,noted.attempts,tag+' optional observation reload preserves attempts');
    same(await (await control('[data-xfield="prose"]')).inputValue(),observation,tag+' original optional control restores learner text');
    mark(inspect(task,restoredNote.model).correct,tag+' restored optional observation remains independent of grading');
   }
   if(index===0){
    const expected=String(b21.stats(task.values).iqr);
    await field('spread','');await action('b21-report');
    await check();
    const incomplete=await record(row,'missing-spread-check');
    same(incomplete.attempts.length,3,tag+' missing quartile distance attempt recorded');
    mark((await page.locator('#check-feedback').innerText()).includes('请填写「四分位距（IQR）」'),tag+' Check names missing quartile measure');
    await shot(tag+'-missing-spread');
    await field('spread',expected);await action('b21-report');
   }
   await check();
   const good=await record(row,'correct-check');
   mark(good.attempts.length===(index===0?4:3)&&inspect(task,good.attempts.at(-1).value).correct,tag+' correct real Check');
   same(good.attempts.slice(0,2),wrong.attempts,tag+' both previous attempts retained');
   if(index===0)mark(!inspect(task,good.attempts[2].value).correct,tag+' missing quartile attempt retained');
   mark((await snap()).summary.cases[index].complete,tag+' correct Check completes target');
   if(index===1)mark(!(await summaryCard.innerText()).includes('另有远处记录'),tag+' correct summary does not fabricate a learner observation');
   const thought=page.locator('#thinking-feedback');
   await thought.waitFor({state:'visible'});
   mark((await thought.innerText()).includes('离散程度统计量'),tag+' formal reflection uses standard terminology');
   mark(!(await thought.innerText()).includes('散开程度'),tag+' old reflection wording absent');
   await shot(tag+'-correct');
   await page.reload();await wait(id,index);
   const reloaded=await record(row,'correct-reload');
   same(reloaded.attempts,good.attempts,tag+' all submissions survive reload');
   same(reloaded.model,good.model,tag+' correct model survives reload');
   await next();
   if(index===2)await page.waitForFunction(id=>mathLesson.snapshot().id===id&&mathLesson.snapshot().view==='summary',id);
   else await wait(id,index+1);
   const advanced=await record(row,'next');
   same(advanced.attempts,good.attempts,tag+' Next preserves target history');
   if(index===1)same(advanced.model.prose,good.model.prose,tag+' Next preserves optional observation');
   mark(index===2?(await snap()).view==='summary':(await snap()).index===index+1,tag+' reaches actual next task or lesson summary');
   if(index===2){
    const explanation=page.locator('#system-explanation');
    await explanation.locator(':scope > summary').click();
    mark(await explanation.locator('.system-explanation-body').isVisible(),tag+' summary explanation available');
    mark(LESSONS[id].summary.includes('散开程度'),tag+' original frozen lesson explanation retained');
    same(await explanation.locator('.system-explanation-body > p').first().innerText(),"摘要要交代几份、量什么、怎样量、单位，以及中心位置和与之匹配的离散程度统计量。平均数配平均绝对离差（MAD），中位数配四分位距（IQR）；长尾时后一组通常更稳健。",tag+' optional explanation uses precise statistical terms');
    mark((await page.locator('label[for="note"]').innerText()).includes("只写“平均是14”（说法待核对），要让摘要准确、清楚，还需要核对或补充哪些信息？"),tag+' optional reflection treats quote as unverified');
    await explanation.locator(':scope > summary').click();
   }
   await shot(tag+'-next');
  }
  same(errors,[],'no page errors or external HTTP requests');
  console.log('B21_SUMMARY_CORRECTION_CHROMIUM_OK '+JSON.stringify({testedCheckoutSha:sha,positions:3,checks:checks.length,observations:observations.length}));
 }catch(e){
  failure=String(e.stack||e);
  if(page)await page.screenshot({path:path.join(out,'failure.png'),fullPage:true}).catch(()=>{});
  throw e;
 }finally{
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({schema:'b21-summary-correction-browser/1',testedCheckoutSha:sha,chromium:browserVersion,viewport:STANDARD_DESKTOP_VIEWPORT,originalControls:true,legacyBlankForms:true,seededLessonPositionOnly:false,current,checks,observations,screenshots,errors,failure},null,2)+'\n');
  await context?.close().catch(()=>{});await browser?.close().catch(()=>{});await origin?.close().catch(()=>{});
 }
}
run().catch(e=>{console.error(e.stack||e);process.exitCode=1;});
