'use strict';
const {resumeBlankForms}=require('./helpers/statistics-legacy-drafts.cjs');
// #378 / #535: five native tasks, using the original controls in isolated contexts.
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
  context=await newDesktopContext(browser);
  await resumeBlankForms(context,origin.base,['datavocab', 'datasummary']);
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
  // Replay the five alternative paths from #535 with explicit expected outcomes.
  await context.close();
  context=await newDesktopContext(browser,{reducedMotion:'reduce'});
  await resumeBlankForms(context,origin.base,['datavocab','datasummary']);
  page=await context.newPage();
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin.base))errors.push('remote '+r.url());});
  const fill=async values=>{for(const [key,value] of Object.entries(values))await field(key,value);};
  async function verify(tag,expected,fieldName,pattern){
   current=tag;
   const {id,index}=await snap();
   const row={id,index,task:sessionTaskFor(id,index)};
   await check();
   const r=await record(row,tag);
   same(r.attempts.at(-1)?.value,r.model,tag+' Check retains the displayed work');
   same(inspect(row.task,r.model).correct,expected,tag+' expected grade');
   same(await page.locator('#actions [data-do="next"]:not([disabled])').count(),expected?1:0,tag+' advances only on success');
   const feedback=await page.locator('#check-feedback').innerText();
   if(pattern)mark(pattern.test(feedback),tag+' specific feedback');
   const inline=page.locator('#b21-field-hint');
   if(fieldName){
    const el=await control('[data-xfield="'+fieldName+'"]');
    same(await el.getAttribute('aria-describedby'),'b21-field-hint',tag+' feedback describes the field');
    mark(await inline.isVisible()&&pattern.test(await inline.innerText()),tag+' visible next to the field');
   }else same(await inline.count(),0,tag+' no stale field feedback');
   await shot(tag);
   return r;
  }
  async function verifyVotes(id,index){
   const tag=id+'-'+index;
   await wait(id,index);
   for(const [i,n] of [15,10,5].entries())await field('heights.'+i,n);
   const vocab=id==='datavocab';
   for(const value of vocab?['table','picture','tally','bar']:['table','bar'])await action('chart-view',{value});
   await fill(vocab?{title:'preference',x:'category',y:'count',answer:10,
    'terms.tally':'marks','terms.frequency':'times','terms.picture':'symbols'}
    :{most:'0',preferred:index?'bar':'table',reason:index?'compare':'exact',answer:10});
   const one=await verify(tag+'-one',true);
   same(one.model.scale,1,tag+' default one-vote scale');
   await page.reload();await wait(id,index);
   const restored=await record({id,index,task:sessionTaskFor(id,index)},'one-reload');
   same(restored.attempts,one.attempts,tag+' default-scale success persists');
   mark((await snap()).summary.cases[index].complete,tag+' default-scale chart stays complete');
   await field('scale',5);
   await verify(tag+'-wrong-counts',false);
   for(const [i,n] of [3,2,1].entries())await field('heights.'+i,n);
   await verify(tag+'-five',true);
  }
  await open('datavocab');
  await verifyVotes('datavocab',0);
  await open('displaypurpose');
  await verifyVotes('displaypurpose',0);
  await next();
  await verifyVotes('displaypurpose',1);
  await open('scaledgraphs');
  await fill({'heights.0':20,'heights.1':15,'heights.2':5,answer:15});
  await verify('pets-specified-scale-missing',false);
  await fill({scale:5,'heights.0':4,'heights.1':3,'heights.2':1});
  await verify('pets-specified-scale',true);
  await open('datasummary');
  const report=()=>action('b21-report');
  await fill({who:'who',n:'25',attribute:'attribute',method:'method',unit:'秒',pair:'median',
   center:'0.32',spread:'0.12',scope:'records',reason:'middle'});
  await report();
  await verify('reaction-outlier-blank',false,'outlier',/请填写「还要提到哪个远处记录」/);
  const preview=await page.locator('.b21-card').filter({hasText:'你拼出的摘要'}).innerText();
  mark(preview.includes('远处记录还没填')&&!/远处记录秒|4\.2/.test(preview),'complete preview without revealing the missing value');
  await field('outlier','4.2');
  same(await page.locator('#b21-field-hint').count(),0,'editing clears previous outlier hint');
  await verify('reaction-edited',false,null,/重新点「把它们拼成一段摘要」/);
  await field('reason','all');
  await report();
  await verify('reaction-mismatched-reason',false,'reason',/请核对「这对统计量侧重什么」/);
  await field('reason','middle');
  await report();
  await verify('reaction-median',true);
  await fill({pair:'mean',center:'0.478',spread:'0.29792',reason:'all'});
  await report();
  await verify('reaction-mean',true);
  await next();await wait('datasummary',1);
  await fill({who:'who',n:'11',attribute:'attribute',method:'method',unit:'分钟',pair:'median',
   center:'10',spread:'11',scope:'records'});
  await report();
  const blankReason=await verify('commute-reason-blank',false,'answers.0',/还没选「选这对量的理由」/);
  await page.reload();await wait('datasummary',1);
  mark((await page.locator('#b21-field-hint').innerText()).includes('还没选'),'reload restores the reason hint');
  await field('answers.0','always');
  same(await page.locator('#b21-field-hint').count(),0,'editing clears the previous reason hint');
  await verify('commute-reason-wrong',false,'answers.0',/再想想「选这对量的理由」/);
  await field('answers.0','tail');
  const corrected=await verify('commute-reason-only',true);
  same(corrected.model.history,blankReason.model.history,'reason correction needs no new report');
  same(corrected.model.board.saved,blankReason.model.board.saved,'saved commute summary stays intact');
  await next();await wait('datasummary',2);
  // Fresh browser profile. Exercise the new UI with no localStorage setup.
  await context.close();
  context=await newDesktopContext(browser);
  page=await context.newPage();
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin.base))errors.push('remote '+r.url());});
  const inputs=()=>page.locator('#extra-controls [data-xfield]:not([data-xfield="prose"])').evaluateAll(els=>els.map(el=>el.dataset.xfield));
  const livePreview=()=>page.locator('[data-brief-preview]').innerText();
  const view=value=>action('chart-view',{value});
  await open('datavocab');
  same(await inputs(),['scale','heights.0','heights.1','heights.2','title','axes','answer'],'one axes control, no off-view terms');
  await view('table');
  mark(await page.locator('[data-xfield="terms.frequency"]').isDisabled(),'switching on a blank graph cannot fill the term');
  await view('bar');
  await fill({'heights.0':15,'heights.1':10,'heights.2':5,title:'preference',axes:'count/category',answer:10});
  for(const [v,k,val] of [['table','frequency','times'],['picture','picture','symbols'],['tally','tally','marks']]){
   await view(v);
   same((await inputs()).filter(s=>s.startsWith('terms.')),['terms.'+k],'only the matching question on '+v);
   await field('terms.'+k,val);
   await shot('choices-'+v);
  }
  await verify('choices-swapped-axes',false,null,/横轴和纵轴/);
  await field('axes','category/count');
  const chart=await verify('choices-chart-one',true);
  same(chart.model.terms,{tally:'marks',frequency:'times',picture:'symbols'},'each answer remains distinct');
  await page.reload();await wait('datavocab',0);
  await view('bar');
  await fill({scale:5,'heights.0':3,'heights.1':2,'heights.2':1});
  await verify('choices-chart-five',true);
  await next();await wait('datavocab',1);
  await open('datasummary');
  same(await inputs(),['participants','measurement','pair','reason','outlier','scope'],'six reaction responses');
  same(await page.locator('[data-x="b21-report"]').count(),0,'no reaction report button');
  const untouched=await verify('choices-blank',false,'participants',/记录对象/);
  same(untouched.model.history,[],'checking untouched fields creates no report');
  await fill({participants:'local',measurement:'unitless',pair:'median',scope:'records',reason:'middle'});
  mark((await livePreview()).includes('0.32')&&(await livePreview()).includes('0.12'),'live values before Check');
  await verify('choices-unit',false,'measurement',/测量说明/);
  await field('measurement','timed');
  await verify('choices-far-blank',false,'outlier',/请填写远处记录/);
  await field('outlier','0.42');
  await verify('choices-far-wrong',false,'outlier',/请核对远处记录/);
  await field('outlier','4.2');
  const medianResult=await verify('choices-median',true);
  same(medianResult.model.history.length,4,'only changed, checked snapshots enter report history');
  await field('pair','mean');
  mark((await livePreview()).includes('0.29792')&&!(await livePreview()).includes('0.12'),'live values follow changed pair');
  await verify('choices-mean-wrong-reason',false,'reason',/请核对/);
  await field('reason','all');
  const meanResult=await verify('choices-mean',true);
  same(meanResult.attempts.slice(0,5),medianResult.attempts,'changing pairs preserves earlier work');
  await page.reload();await wait('datasummary',0);
  mark((await livePreview()).includes('0.29792'),'live preview restored');
  await next();await wait('datasummary',1);
  same(await inputs(),['pair','answers.0','scope'],'three commute responses');
  same(await page.locator('[data-x="b21-report"]').count(),0,'no commute report button');
  await fill({pair:'mean',scope:'records','answers.0':'tail'});
  await verify('choices-long-tail-mean',false,'pair',/右边很远/);
  await fill({pair:'median','answers.0':''});
  const blank=await verify('choices-long-tail-blank',false,'answers.0',/还没选/);
  await field('answers.0','always');
  await verify('choices-long-tail-wrong',false,'answers.0',/长尾/);
  await field('answers.0','tail');
  const commute=await verify('choices-commute',true);
  same(commute.model.history,blank.model.history,'reason alone needs no new snapshot');
  await next();await wait('datasummary',2);
  same(await page.locator('[data-x="b21-report"]').count(),1,'third task retains independent composition');
  same(errors,[],'no page errors or external HTTP requests');
  console.log('STAGE3_EXTENSION_RISK_CHROMIUM_OK '+JSON.stringify({testedCheckoutSha:sha,positions:5,fixedScaleControls:1,checks:checks.length,observations:observations.length}));
 }catch(e){
  failure=String(e.stack||e);
  if(page)await page.screenshot({path:path.join(out,'failure.png'),fullPage:true}).catch(()=>{});
  throw e;
 }finally{
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({schema:'stage3-extension-risk-browser/1',testedCheckoutSha:sha,chromium:browserVersion,viewport:STANDARD_DESKTOP_VIEWPORT,originalControls:true,legacyBlankForms:true,seededLessonPositionOnly:false,current,checks,observations,screenshots,errors,failure},null,2)+'\n');
  await context?.close().catch(()=>{});await browser?.close().catch(()=>{});await origin?.close().catch(()=>{});
 }
}
run().catch(e=>{console.error(e.stack||e);process.exitCode=1;});
