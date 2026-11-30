// P9 pilot: actual UI submissions and verified thinking-method hints.
// Technical browser evidence only; not assessment of free text or teaching outcomes.
const fs=require('node:fs'),path=require('node:path');
const same=require('node:util').isDeepStrictEqual;
const {chromium}=require(process.env.MATH_PLAYWRIGHT_MODULE||'playwright');
const {capture}=require('./helpers/p9-basic-artifact.cjs');
const out=path.resolve(__dirname,'../verification/p9-thinking-feedback');
const base='http://127.0.0.1:43827/';
const checks=[],errors=[],remote=[],snapshots=[];
const check=(condition,message)=>{if(!condition)throw Error(message);checks.push(message);};
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 const page=await ctx.newPage();
 page.setDefaultTimeout(15000);
 page.on('pageerror',e=>errors.push(String(e)));
 ctx.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(base))remote.push(r.url());});
 // Formal source feedback may add nested native disclosures. Open the
 // outermost still-closed ancestor each time; never force hidden inputs or
 // synthesize events. A non-disclosure visibility regression remains a failure.
 const reveal=async(element)=>{
  for(let attempt=0;attempt<12;attempt++){
   if(await element.isVisible())return;
   const closed=element.locator('xpath=ancestor::details[not(@open) and not(ancestor::details[not(@open)])]');
   if(await closed.count()!==1)throw Error('original control hidden without one closed disclosure');
   await closed.locator(':scope > summary').click();
  }
  if(!(await element.isVisible()))throw Error('original control remains hidden after opening disclosures');
 };
 const field=async(key,value)=>{
  const element=page.locator('[data-xfield="'+key+'"]');
  if(await element.count()!==1)throw Error('non-unique original field '+key);
  await reveal(element);
  if(await element.evaluate(e=>e.tagName)==='SELECT')await element.selectOption(String(value));
  else await element.fill(String(value));
 };
 const action=async(name,data={})=>{
  const selector='[data-x="'+name+'"]'+Object.entries(data).map(([key,value])=>'[data-'+key+'="'+value+'"]').join('');
  const element=page.locator(selector).last();
  if(await element.count()!==1)throw Error('missing original action '+name);
  await reveal(element);
  await element.click();
 };
 const submit=()=>page.locator('#actions [data-do="check"]').click();
 const next=()=>page.locator('#actions [data-do="next"]').click();
 const view=()=>page.locator('#thinking-feedback').innerText();
 const solve=async()=>{
  const steps=await page.evaluate(async()=>{
   const {id,index}=mathLesson.snapshot();
   const {sessionTaskFor}=await import('./learning/bridges.js');
   const task=sessionTaskFor(id,index);
   const b17=await import('./learning/phase5/b17-model.js');
   const b18=await import('./learning/phase5/b18-model.js');
   const b38=await import('./learning/phase5/b38-model.js');
   const handler=b17.TYPES.has(task.type)?b17:b18.TYPES.has(task.type)?b18:b38;
   return handler.solveSteps(task);
  });
  for(const step of steps){if(step.field)await field(step.field,step.value);else await action(step.action,step.data);}
 };
 const shot=async(name)=>page.screenshot({path:path.join(out,name+'.png'),fullPage:true});
 try{
  await page.goto(base+'learn.html#argument38');
  await page.evaluate(()=>localStorage.removeItem('math-explorer-v2'));
  await page.reload();
  await page.waitForFunction(()=>window.mathLesson?.snapshot()?.id==='argument38');
  check(await page.locator('#thinking-feedback').count()===0,'opening a task never fabricates thinking evidence');
  check((await page.evaluate(()=>mathLesson.snapshot())).index===0,'started at the real triangle reasoning task');
  await action('r38-card',{index:'wrong'});
  await submit();
  check(await page.locator('#thinking-feedback').count()===0,'a wrong submitted reasoning card does not earn method feedback');
  await action('r38-undo');
  await solve();
  await submit();
  let hint=await view();
  check(hint.includes('推理步骤')&&hint.includes('展示解题过程'),'ordered correct submitted steps get bounded MP.3 observation');
  check(hint.includes('mt_nyK25mNOeR')===false,'source ID is a metadata attribute rather than child-facing clutter');
  check(await page.locator('#thinking-feedback [data-thinking-node-id="mt_nyK25mNOeR"]').count()===1,'MP.3 source ID links to pinned math thinking source');
  check(hint.includes('不代表已掌握')&&!hint.includes('你已掌握')&&!hint.includes('你的解释正确'),'feedback explicitly limits mastery claims and does not grade explanation');
  await shot('01-reasoning-checked');
  await page.reload();await page.waitForFunction(()=>window.mathLesson?.snapshot()?.id==='argument38');
  check((await view()).includes('推理步骤'),'matching saved reasoning submission survives reload');
  await action('r38-undo');
  check(await page.locator('#thinking-feedback').count()===0,'changing saved work immediately removes stale reasoning feedback');
  await page.reload();await page.waitForFunction(()=>window.mathLesson?.snapshot()?.id==='argument38');
  check(await page.locator('#thinking-feedback').count()===0,'reload does not revive old feedback for modified work');
  await action('r38-card',{index:'answer'});await submit();
  check((await view()).includes('推理步骤'),'rechecking corrected reasoning restores current feedback');
  await next();
  await solve();await submit();await next();
  await solve();await submit();await next();
  check((await page.evaluate(()=>mathLesson.snapshot())).index===3,'reached the actual counterexample after completing prior tasks');
  await field('value','6');await field('second','2');await field('choice','less');await action('r38-test');
  await submit();
  check(await page.locator('#thinking-feedback').count()===0,'an incorrect comparison is not a verified counterexample');
  snapshots.push(await capture(page,out,'argument38-3',{id:'argument38',index:3},'wrong-prediction'));
  await field('second','1/2');await action('r38-test');await submit();
  check(await page.locator('#thinking-feedback').isVisible(),'correct last comparison keeps the wrong earlier prediction without rewriting it');
  const first=await capture(page,out,'argument38-3',{id:'argument38',index:3},'first-correct');snapshots.push(first);
  check(first.model.board.first.factor==='2'&&first.model.board.records[0].match===false&&first.model.board.bad===true,'failed first prediction stays in the original model');
  await page.reload();await page.waitForFunction(()=>window.mathLesson?.snapshot()?.index===3);
  await field('value','6');await field('second','1/2');await field('choice','less');await action('r38-test');await submit();
  snapshots.push(await capture(page,out,'argument38-3',{id:'argument38',index:3},'repeat-comparison'));
  hint=await view();
  check(hint.includes('6 × 1/2')&&hint.includes('更小')&&hint.includes('反例'),'feedback describes the real tested contradiction');
  check(await page.locator('#thinking-feedback [data-thinking-node-id="mt_j5YqQnN6xe"]').count()===1,'counterexample is linked to actual MP.3 source');
  await field('prose','我想再检查其他乘数。');
  check(await page.locator('#thinking-feedback').count()===0,'unsubmitted prose edit cannot reuse the old checked snapshot');
  await submit();
  check((await view()).includes('反例'),'submitted checked work still shows bounded hint with ungraded prose');
  snapshots.push(await capture(page,out,'argument38-3',{id:'argument38',index:3},'prose-checked'));
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('math-explorer-v2')));
  const lesson=saved.lessons.argument38;
  const attempts=lesson.cases[3].attempts,model=lesson.models[3];
  const wrongComparison={value:'6',factor:'2',prediction:'less',actual:'greater',breaks:false,match:false};
  const correctComparison={value:'6',factor:'1/2',prediction:'less',actual:'less',breaks:true,match:true};
  // B38 appends every comparison. Reload and prose edits do not erase the
  // first failure or turn a repeated comparison into a replacement record.
  check(attempts.length===4,'all four original incorrect, corrected, repeated and prose submissions remain');
  check(same(model.board,{records:[wrongComparison,correctComparison,correctComparison],first:{value:'6',factor:'2',prediction:'less'},bad:true}),'all three actual comparisons retain the failed first prediction and exact mathematical results');
  check(same(model.history,[{a:'test',i:'',v:'6',w:'2',c:'less'},{a:'test',i:'',v:'6',w:'1/2',c:'less'},{a:'test',i:'',v:'6',w:'1/2',c:'less'}]),'raw failed, corrected and repeated requests remain in their original order');
  check(same(attempts.map(e=>e.value.history.length),[1,2,3,3])&&same(attempts.map(e=>e.value.board.records.length),[1,2,3,3]),'each saved attempt preserves the comparison history at its own submission time');
  check(snapshots.every(snapshot=>same(attempts.slice(0,snapshot.attempts.length),snapshot.attempts))&&same(attempts.map(e=>e.value),snapshots.map(snapshot=>snapshot.model)),'later correction, reload and prose submission do not rewrite any earlier complete attempt');
  check(same(Object.keys(lesson.cases[3]).sort(),['attempts','support'])&&attempts.every(e=>same(Object.keys(e).sort(),['at','exposed','id','supported','value']))&&same(attempts.map(e=>e.exposed),[false,true,true,true]),'attempts retain the original record schema and first-attempt exposure flags');
  const outcomes=await page.evaluate(async values=>{
   const {sessionTaskFor}=await import('./learning/bridges.js');
   const {inspect}=await import('./learning/phase5/b38-model.js');
   return values.map(value=>inspect(sessionTaskFor('argument38',3),value).correct);
  },attempts.map(e=>e.value));
  check(same(outcomes,[false,true,true,true]),'the first saved attempt stays mathematically wrong after all three later successful submissions');
  check(lesson.models[3].prose==='我想再检查其他乘数。'&&!('thinkingScore'in lesson),'original free prose saved; no thinking score field added');
  await shot('02-counterexample-checked');
  await page.reload();await page.waitForFunction(()=>window.mathLesson?.snapshot()?.id==='argument38');
  check((await view()).includes('6 × 1/2'),'matching saved counterexample feedback survives reload');
  await submit();snapshots.push(await capture(page,out,'argument38-3',{id:'argument38',index:3},'final-rechecked'));
  check(snapshots.at(-1).attempts.length===5,'five complete counterexample check snapshots retained');
  await field('second','1');
  check(await page.locator('#thinking-feedback').count()===0,'modifying counterexample removes stale claim immediately');
  await page.reload();await page.waitForFunction(()=>window.mathLesson?.snapshot()?.id==='argument38');
  check(await page.locator('#thinking-feedback').count()===0,'modified counterexample does not recover a stale hint');

  // Second cross-course pilot: real native Check, correction and reload.
  // Existing general34:2/3 MP.8 already have strict replay; do not duplicate.
  const openFresh=async id=>{
    await page.goto(base+'learn.html#'+id);
    await page.evaluate(()=>localStorage.removeItem('math-explorer-v2'));
    await page.reload();
    await page.waitForFunction(expected=>window.mathLesson?.snapshot()?.id===expected,id);
  };
  await openFresh('sense38');
  check(await page.locator('#thinking-feedback').count()===0,'MP.1 cannot award a method before the first Check');
  await action('r38-card',{index:'wrong'});await submit();
  check(await page.locator('#thinking-feedback').count()===0,'MP.1 wrong card cannot receive method feedback');
  await action('r38-undo');await solve();await submit();
  check((await view()).includes('知道原来3颗')&&(await view()).includes('想找现在一共几颗'),
    'MP.1 feedback describes selected known and asked cards');
  check(await page.locator('#thinking-feedback [data-thinking-node-id="mt_WkKkb7W9Qd"]').count()===1,
    'MP.1 uses the original thinking source ID');
  await shot('03-reading-checked');
  await page.reload();await page.waitForFunction(()=>window.mathLesson?.snapshot()?.id==='sense38');
  check((await view()).includes('已知'),'MP.1 saved current Check retains bounded feedback after reload');
  await action('r38-undo');
  check(await page.locator('#thinking-feedback').count()===0,'MP.1 editing invalidates older Check');
  await page.reload();await page.waitForFunction(()=>window.mathLesson?.snapshot()?.id==='sense38');
  check(await page.locator('#thinking-feedback').count()===0,'MP.1 reload cannot revive stale feedback');
  await action('r38-card',{index:'ask'});await submit();
  check((await view()).includes('已知'),'MP.1 rechecking restores current source feedback');
  await openFresh('tools39');
  await field('method','mental');await field('answer','100');await submit();
  check(await page.locator('#thinking-feedback').count()===0,
    'MP.5 correct mental answer does not claim a calculator was used');
  await field('method','calculator');await field('entry','25*4');await action('s39-run');await submit();
  check((await view()).includes('计算器')&&(await view()).includes('25*4'),
    'MP.5 actual calculator run receives bounded feedback');
  check(await page.locator('#thinking-feedback [data-thinking-node-id="mt_d-WZC2OyMB"]').count()===1,
    'MP.5 uses the original thinking source ID');
  await shot('04-calculator-checked');
  await field('entry','25*5');
  check(await page.locator('#thinking-feedback').count()===0,'MP.5 editing invalidates the previous run claim');
  await submit();
  check(await page.locator('#thinking-feedback').count()===0,'MP.5 wrong current expression cannot earn method feedback');
  await field('entry','25*4');await action('s39-run');await submit();
  check((await view()).includes('25*4'),'MP.5 corrected real execution and Check restore feedback');
  await page.reload();await page.waitForFunction(()=>window.mathLesson?.snapshot()?.id==='tools39');
  check((await view()).includes('25*4'),'MP.5 current saved calculator run survives reload');
  await next();
  check((await page.evaluate(()=>mathLesson.snapshot())).index===1,'MP.5 advanced to second native question');
  await field('method','calculator');await field('entry','167*3');await action('s39-run');
  await field('answer','501');await submit();
  check((await view()).includes('167*3'),'MP.5 second source task requires its own calculator action');
  const p9state=await page.evaluate(()=>JSON.parse(localStorage.getItem('math-explorer-v2')));
  const toolLesson=p9state.lessons.tools39;
  check(toolLesson.cases[0].attempts.length===4&&toolLesson.cases[1].attempts.length===1&&
        !('thinkingScore' in toolLesson),'MP.5 old submitted attempts retained with no thinking score');
  // #378: the exact human sample, through real controls, not a saved solution.
  await openFresh('splitfraction');
  check(await page.locator('#thinking-feedback').count()===0,'B18 no feedback before Check');
  await action('b18-cut',{index:1});await action('b18-cut',{index:2});
  await field('equation','3/8=1/8+1/8+1/8');await action('b18-save');
  await action('b18-cut',{index:2});await field('equation','3/8=1/8+2/8');await action('b18-save');await submit();
  const detail=page.locator('#thinking-feedback .thinking-evidence-record'),detailList=detail.locator('ul');
  check(await detail.count()===1&&!(await detail.evaluate(el=>el.open))&&!(await detailList.isVisible()),'B18 detailed evidence starts collapsed');
  check((await view()).includes('已经保存 2 种不同的分组')&&(await view()).includes('为什么还是同一种拆法')&&(await view()).includes('不评价自由解释或长期掌握'),'B18 default feedback retains the observation, thinking question and limits');
  await shot('05-decomposition-feedback-collapsed');
  const beforeDisclosure=await page.evaluate(()=>localStorage.getItem('math-explorer-v2'));
  await detail.locator('summary').click();
  check(await detailList.isVisible()&&(await detailList.innerText()).includes('3/8=1/8+1/8+1/8')&&(await detailList.innerText()).includes('3/8=1/8+2/8'),'B18 original complete records are readable after opening');
  await shot('06-decomposition-feedback-expanded');
  check(await page.evaluate(()=>localStorage.getItem('math-explorer-v2'))===beforeDisclosure,'B18 opening the record does not alter learning state');
  await page.reload();await page.waitForFunction(()=>window.mathLesson?.snapshot()?.id==='splitfraction');
  check(await detail.count()===1&&!(await detail.evaluate(el=>el.open)),'B18 matching feedback restores collapsed on reload');
  await field('equation','3/8=3/8');
  check(await page.locator('#thinking-feedback').count()===0,'B18 editing removes all stale feedback including the record');
  await page.reload();await page.waitForFunction(()=>window.mathLesson?.snapshot()?.id==='splitfraction');
  check(await page.locator('#thinking-feedback').count()===0,'B18 reload does not restore stale record');
  await field('equation','3/8=1/8+2/8');await submit();
  check(await detail.count()===1&&!(await detail.evaluate(el=>el.open)),'B18 current recheck restores collapsed feedback');
  await next();check((await page.evaluate(()=>mathLesson.snapshot())).index===1,'B18 next does not require opening evidence');

  // #378 exact final-reflection acceptance. Start from a fresh native lesson,
  // walk its preceding questions via actual controls and Next, then check the
  // target, correct it, reload and return to the knowledge-space route.
  // solveSteps is a read-only driver plan; no model or saved state is injected.
  const coreSamples=[
   ['decimalsum',0,'estimate','为什么估计只能帮助判断数量级','answer','0','6.23'],
   ['decimalsum',3,'place','怎样先把1个一换成10个十分之一','answer','0','2.36'],
   ['evenhalves',1,'groups','为什么没有剩下的一颗','answer','7','8'],
   ['storylarger',2,'storyledger','为什么继续收集会使剩余差额变小'],
   ['sharesmallpart',1,'fracshare','在你填写的故事里','answer','1/6','1/18'],
   ['mixedexchange',2,'mixedtrade','怎样把1个整体换成6个六分之一','answer','2/3','5/2'],
   ['budgetchoices',0,'money-cart','预算是60澳元，至少选两样商品'],
   ['bigproduct',1,'multable','怎样用38096与95240相加核对总积','answer','133335','133336'],
   ['negativecontext',1,'directed-jump','为什么终点3℃不是一共升高3度','answer','7','3']
  ];
  const coreResults=[];
  const nativeTask=()=>page.evaluate(async()=>{
   const {sessionTaskFor}=await import('./learning/bridges.js');
   const {id,index}=mathLesson.snapshot();
   return sessionTaskFor(id,index);
  });
  const nativePlan=async()=>{
   const t=await nativeTask();
   if(t.type==='x-pvpair'){
    const steps=[];
    for(let i=0;i<2*Math.floor(t.n/2);i++)steps.push({action:'pv-pair',data:{index:i}});
    steps.push({field:'pairsCount',value:Math.floor(t.n/2)},{field:'leftover',value:t.n%2},{field:'kind',value:t.n%2?'odd':'even'});
    if(t.equation){for(let i=0;i<Math.floor(t.n/2);i++)steps.push({field:'counts.'+i,value:2*(i+1)});steps.push({field:'a',value:t.n/2},{field:'b',value:t.n/2});}
    return steps;
   }
   if(t.type==='x-signedline'&&t.mode==='place'){
    const steps=t.values.map((v,i)=>({slider:'positions.'+i,value:v*100}));
    if(t.zero)steps.push({field:'zero',value:'reference'});
    if(t.compare)steps.push({field:'relation',value:t.values[t.compare[0]]<t.values[t.compare[1]]?'<':'>'});
    return steps;
   }
   if(t.type==='x-directedjump'&&t.path&&!t.reverse){
    const result=t.start+(t.op==='+'?t.operand:-t.operand);
    const steps=[{slider:'anchor',value:t.start},{field:'guess',value:result},{action:'direct-predict'}];
    for(const n of t.path)steps.push({field:'size',value:Math.abs(n)},{field:'dir',value:n<0?'left':'right'},{action:'direct-jump'});
    steps.push({field:'answer',value:result});
    if(t.zero)steps.push({field:'zero',value:'reference'});
    return steps;
   }
   return page.evaluate(async()=>{
    const {sessionTaskFor}=await import('./learning/bridges.js');
    const {id,index}=mathLesson.snapshot(),t=sessionTaskFor(id,index);
    const handlers=[await import('./learning/phase5/b11-model.js'),await import('./learning/phase5/b13-model.js'),await import('./learning/phase5/b14-model.js'),await import('./learning/phase5/b18-model.js'),await import('./learning/phase5/b33-model.js')];
    const h=handlers.find(m=>m.TYPES.has(t.type));
    if(!h)throw Error('No native UI driver plan for '+id+':'+index+' '+t.type);
    return h.solveSteps(t);
   });
  };
  const slideTo=async(key,want)=>{
   const el=page.locator('[data-xfield="'+key+'"]');
   check(await el.count()===1,'unique original slider '+key);
   await reveal(el);
   const bounds=await el.evaluate(e=>({min:Number(e.min),max:Number(e.max),step:Number(e.step),value:Number(e.value)}));
   if(want<bounds.min||want>bounds.max||(want-bounds.min)%bounds.step!==0)throw Error('invalid target slider value '+key);
   // Keyboard events are the real native control; do not assign its value.
   if(bounds.value===want)await el.press(want===bounds.max?'ArrowLeft':'ArrowRight');
   for(let i=0;i<100;i++){
    const current=Number(await el.inputValue());
    if(current===want)return;
    await el.press(current<want?'ArrowRight':'ArrowLeft');
   }
   throw Error('slider did not reach '+want+' '+key);
  };
  const runNative=async steps=>{
   for(const st of steps){
    if(st.slider)await slideTo(st.slider,st.value);
    else if(st.field)await field(st.field,st.value);
    else await action(st.action,st.data);
   }
  };
  const savedNative=id=>page.evaluate(id=>JSON.parse(localStorage.getItem('math-explorer-v2')).lessons[id],id);
  const nativeVerdict=(id,index,model)=>page.evaluate(async({id,index,model})=>{
   const {sessionTaskFor}=await import('./learning/bridges.js');
   const {inspect}=await import('./learning/tasks.js');
   return inspect(sessionTaskFor(id,index),model).correct;
  },{id,index,model});
  const waitNative=(id,index)=>page.waitForFunction(({id,index})=>window.mathLesson?.snapshot()?.id===id&&mathLesson.snapshot().index===index&&mathLesson.snapshot().view==='task',{id,index});
  for(const [id,index,adapter,phrase,wrongField,wrongValue,correctValue] of coreSamples){
   const key=id+'-'+index,result={id,index,adapter,checks:[],passed:false};
   const mark=(v,label)=>{check(v,key+' '+label);result.checks.push(label);};
   try{
    await openFresh(id);await waitNative(id,0);
    for(let i=0;i<index;i++){
     await waitNative(id,i);await runNative(await nativePlan());await submit();
     const prior=await savedNative(id);
     mark(await nativeVerdict(id,i,prior.cases[i].attempts.at(-1).value),'preceding question passed through original controls '+i);
     await next();
    }
    await waitNative(id,index);
    await page.locator('#thinking-guide').waitFor({state:'attached'});
    const blank=await savedNative(id);
    mark((blank.cases[index]?.attempts?.length||0)===0,'target starts with no submitted attempt');
    mark(await page.locator('#thinking-feedback').count()===0,'no successful feedback before submission');
    await shot('378-'+key+'-blank');
    const plan=await nativePlan();
    if(adapter==='money-cart'){
     // $65 exceeds $60, and the corrected two-item selection is $37.50.
     for(const i of [0,1,2,3])await action('m33-choose',{index:i});
    }else if(adapter==='storyledger'){
     // First step saved through original controls; second entered incorrectly
     // and rejected by the ledger before the ordinary Check.
     const last=plan.at(-1),wrong=plan.findLastIndex(st=>st.field==='result');
     if(last?.action!=='b11-event'||wrong<0)throw Error('unexpected ledger plan');
     await runNative(plan.map((st,i)=>i===wrong?{...st,value:'4179'}:st));
    }else{
     // Complete the real construction but deliberately enter the wrong answer.
     const pos=plan.findLastIndex(st=>st.field===wrongField);
     if(pos<0)throw Error('missing original answer field '+wrongField);
     await runNative(plan.map((st,i)=>i===pos?{...st,value:wrongValue}:st));
    }
    await submit();
    const failed=await savedNative(id),wrongAttempts=structuredClone(failed.cases[index].attempts);
    mark(wrongAttempts.length===1,'ordinary wrong Check recorded exactly once');
    mark((await nativeVerdict(id,index,wrongAttempts[0].value))===false,'wrong Check fails original grader');
    mark(await page.locator('#thinking-feedback').count()===0,'wrong Check cannot award reflection');
    await shot('378-'+key+'-wrong');
    await page.reload();await waitNative(id,index);
    await page.locator('#thinking-guide').waitFor({state:'attached'});
    mark(same((await savedNative(id)).cases[index].attempts,wrongAttempts),'wrong attempt unchanged after reload');
    mark(await page.locator('#thinking-feedback').count()===0,'reload cannot grant wrong Check reflection');
    if(adapter==='money-cart'){
     for(const i of [1,2])await action('m33-choose',{index:i});
    }else if(adapter==='storyledger'){
     await field('result','4178');await action('b11-event');
    }else await field(wrongField,correctValue);
    mark(await page.locator('#thinking-feedback').count()===0,'correction before new Check still has no feedback');
    await submit();
    await page.locator('#thinking-feedback').waitFor({state:'visible'});
    mark((await view()).includes(phrase),'current source-specific reflection matches');
    mark(await page.locator('#thinking-feedback [data-thinking-node-id]').count()===0,'no new method tag');
    const correct=await savedNative(id),attempts=structuredClone(correct.cases[index].attempts);
    mark(attempts.length===2&&same(attempts.slice(0,1),wrongAttempts),'original wrong attempt retained beside correction');
    mark(await nativeVerdict(id,index,attempts[1].value),'corrected Check passes original grader');
    if(adapter==='fracshare'){
     mark(typeof correct.models[index].story==='string'&&correct.models[index].story.length>0,'original free story saved');
     mark((await page.locator('#thinking-feedback').textContent()).includes('没有判断故事语义'),'no automatic story judgment');
    }
    if(adapter==='money-cart')mark((await page.locator('#thinking-feedback').textContent()).includes('不作为一次独立的余款作答'),'displayed change is not independent submission');
    await shot('378-'+key+'-correct');
    await page.reload();await waitNative(id,index);
    await page.locator('#thinking-feedback').waitFor({state:'visible'});
    mark((await view()).includes(phrase)&&same((await savedNative(id)).cases[index].attempts,attempts),'successful current reflection and both attempts restored');
    await next();await waitNative(id,index+1);
    mark(await page.locator('#thinking-feedback').count()===0,'Next does not transfer preceding reflection to fresh task');
    await page.reload();await waitNative(id,index+1);
    mark(same((await savedNative(id)).cases[index].attempts,attempts),'Next and reload preserve target history');
    await page.locator('#back').click();
    await page.waitForURL(u=>u.pathname.endsWith('/index.html')&&u.hash.startsWith('#space'));
    mark(same((await savedNative(id)).cases[index].attempts,attempts),'return to knowledge space preserves target attempts');
    result.passed=true;
   }catch(e){
    result.error=String(e);
    await shot('378-'+key+'-failure').catch(()=>{});
   }
   coreResults.push(result);
   fs.writeFileSync(path.join(out,'core-378-representatives.json'),JSON.stringify({samples:coreResults,planned:coreSamples.length,childTrial:false,independentMathReview:false,fullBrowserMatrix:false},null,2));
  }
  console.log('CORE_378_REPRESENTATIVES '+JSON.stringify({planned:coreSamples.length,passed:coreResults.filter(r=>r.passed).length,samples:coreResults.map(r=>({id:r.id,index:r.index,passed:r.passed,error:r.error}))}));
  check(coreResults.length===9&&coreResults.every(r=>r.passed),'all nine exact #378 representative native browser flows');

  // #378 Mac sample: distinct actual errors receive useful next-step guidance.
  // The original grader is unchanged, both inverse directions of this addition
  // remain legal (either addend may be removed), and no answer is prefilled.
  await openFresh('decimalsum');await waitNative('decimalsum',0);
  await page.locator('#thinking-guide').waitFor({state:'attached'});
  const repair=page.locator('#check-feedback .feedback-next');
  const wrongRepair=async title=>{
   await submit();
   check(await repair.isVisible()&&(await repair.locator('strong').innerText())===title,'Mac decimalsum repair: '+title);
   const txt=await repair.innerText();
   check(!/6\.23|3\.45|2\.78/.test(txt),'repair never reveals a numeric solution: '+title);
   check(await page.locator('#thinking-feedback').count()===0,'no successful reflection on '+title);
   const record=await savedNative('decimalsum');
   check((await nativeVerdict('decimalsum',0,record.cases[0].attempts.at(-1).value))===false,'original grader rejects '+title);
  };
  check(await repair.count()===0,'no corrective diagnosis before Check');
  await wrongRepair('先留下估算');
  await field('unit','100');await field('roundedA','3');await field('roundedB','3');await field('estimate','6');await action('b11-estimate');
  await field('answer','6.22');await wrongRepair('先核对精算结果');
  await field('answer','6.23');
  check(await repair.count()===0||!(await repair.isVisible()),'editing hides previous submitted diagnosis');
  await wrongRepair('先核对逆算起点');
  await field('inverseStart','6.23');await field('inverseOp','+');await wrongRepair('先核对运算方向');
  await field('inverseOp','-');await field('inversePart','3');await wrongRepair('先核对拿走的原数');
  await field('inversePart','3.45');await field('inverseResult','2.77');await wrongRepair('先核对逆算结果');
  const repairAttempts=structuredClone((await savedNative('decimalsum')).cases[0].attempts);
  await shot('378-decimalsum-repair-reverse-result');
  await page.reload();await waitNative('decimalsum',0);
  check(await repair.isVisible()&&(await repair.locator('strong').innerText())==='先核对逆算结果','current wrong submission restores specific correction');
  check(same((await savedNative('decimalsum')).cases[0].attempts,repairAttempts),'reload preserves all real wrong submissions');
  await field('inverseResult','2.78');await submit();
  const repairFinal=(await savedNative('decimalsum')).cases[0].attempts;
  check(repairFinal.length===7&&same(repairFinal.slice(0,6),repairAttempts),'six real incorrect submissions retained and one successful correction appended');
  check(await nativeVerdict('decimalsum',0,repairFinal.at(-1).value),'original grader still accepts removing the other addend');
  check(await page.locator('#thinking-feedback').isVisible()&&await repair.count()===0,'success retains bounded reflection, not an obsolete correction');
  check((await page.locator('#correction-build').textContent())==='纠错组件版本：378-correction-r2','actual imported correction module version is visible in records');
  // Mac screenshot is a previously passed position edited and checked again.
  await field('inversePart','2.78');await field('inverseResult','3');
  await wrongRepair('先核对逆算结果');
  const macWrong=structuredClone((await savedNative('decimalsum')).cases[0].attempts);
  check(macWrong.length===8&&same(macWrong.slice(0,7),repairFinal)&&macWrong[7].value.inversePart==='2.78'&&macWrong[7].value.inverseResult==='3','exact prior-pass screenshot path preserves all original attempts');
  await shot('378-mac-decimalsum-recheck-after-pass');
  await page.reload();await waitNative('decimalsum',0);
  check(await repair.isVisible()&&(await repair.locator('strong').innerText())==='先核对逆算结果','wrong recheck after historical success restores targeted diagnosis');
  await field('inverseResult','3.45');await submit();
  const macCorrect=(await savedNative('decimalsum')).cases[0].attempts;
  check(macCorrect.length===9&&same(macCorrect.slice(0,8),macWrong)&&await nativeVerdict('decimalsum',0,macCorrect[8].value),'historical success, new failure and correction all retained under original grader');
  check(await page.locator('#thinking-feedback').isVisible()&&await repair.count()===0,'no stale corrective feedback after corrected recheck');
  console.log('CORE_378_MAC_DECIMAL_RECHECK_OK '+JSON.stringify({source:'decimalsum:0',priorPass:true,wrongReturn:'3',correctReturn:'3.45',historyPreserved:true,loadedRevision:'378-correction-r2',childTrial:false}));
  await next();await waitNative('decimalsum',1);
  check(await repair.count()===0,'specific correction cannot leak to next question');
  console.log('CORE_378_MAC_DECIMAL_REPAIR_OK '+JSON.stringify({source:'decimalsum:0',wrongChecks:6,correctChecks:1,originalGraderUnchanged:true,childTrial:false}));

  // #378 user screenshot: reproduce the original 1/3 share using a keyboard X.
  // Correct math is not accepted by the frozen input parser until the symbol is
  // corrected. Explain that distinction; do not change the submitted values.
  await openFresh('sharesmallpart');await waitNative('sharesmallpart',0);
  const sharePlan=await nativePlan();
  const screenshotEquation=sharePlan.findLast(st=>st.field==='equation');
  check(screenshotEquation?.value==='1/12×4=1/3','exact screenshot source and correct equation');
  await runNative(sharePlan.map(st=>st.field==='equation'?{...st,value:'1/12X4=1/3'}:st));
  check(await page.locator('#check-feedback .feedback-next').count()===0,'no format diagnosis before Check');
  await submit();
  const symbolRepair=page.locator('#check-feedback .feedback-next');
  check(await symbolRepair.isVisible()&&(await symbolRepair.locator('strong').innerText())==='先核对乘号写法','specific keyboard multiplication syntax feedback');
  const shareWrong=structuredClone((await savedNative('sharesmallpart')).cases[0].attempts);
  check(shareWrong.length===1&&shareWrong[0].value.equation==='1/12X4=1/3'&&!await nativeVerdict('sharesmallpart',0,shareWrong[0].value),'original raw X attempt retained and grader rejects it');
  check(await page.locator('#thinking-feedback').count()===0,'format error cannot award successful reflection');
  await shot('378-sharesmallpart-keyboard-x');
  await page.reload();await waitNative('sharesmallpart',0);
  check(await symbolRepair.isVisible(),'format feedback restores after reload');
  check((await page.locator('#correction-build').textContent())==='纠错组件版本：378-correction-r2','actual loaded fraction correction module identity');
  // Reproduce the second Mac screenshot literally, including the missing RHS.
  await field('equation','1/12X4');await submit();
  check(await symbolRepair.isVisible()&&(await symbolRepair.locator('strong').innerText())==='先核对乘号写法'&&(await symbolRepair.innerText()).includes('补上等号和右边'),'incomplete X equation identifies both format problems in the same Check');
  await shot('378-mac-sharesmallpart-incomplete-x');
  await page.reload();await waitNative('sharesmallpart',0);
  check(await symbolRepair.isVisible()&&(await symbolRepair.innerText()).includes('补上等号和右边'),'combined format diagnosis restores after reload');
  await field('equation','1/12*4');await submit();
  check(await symbolRepair.isVisible()&&(await symbolRepair.locator('strong').innerText())==='先把等式写完整','accepted multiplication spelling still needs a complete equation');
  const shareIncomplete=structuredClone((await savedNative('sharesmallpart')).cases[0].attempts);
  check(shareIncomplete.length===3&&same(shareIncomplete.slice(0,1),shareWrong)&&shareIncomplete[1].value.equation==='1/12X4'&&shareIncomplete[2].value.equation==='1/12*4'&&!await nativeVerdict('sharesmallpart',0,shareIncomplete[1].value)&&!await nativeVerdict('sharesmallpart',0,shareIncomplete[2].value),'original incomplete submissions unchanged and both rejected');
  check(await page.locator('#thinking-feedback').count()===0,'incomplete equation cannot award success reflection');
  await field('equation','1/12*4=1/3');await submit();
  const shareCorrect=(await savedNative('sharesmallpart')).cases[0].attempts;
  check(shareCorrect.length===4&&same(shareCorrect.slice(0,3),shareIncomplete)&&shareCorrect[3].value.equation==='1/12*4=1/3','actual keyboard correction preserves every literal submission');
  check(await nativeVerdict('sharesmallpart',0,shareCorrect[3].value),'unchanged original grader accepts complete keyboard *');
  console.log('CORE_378_MAC_FRACSHARE_INCOMPLETE_OK '+JSON.stringify({source:'sharesmallpart:0',incompleteX:true,incompleteStar:true,completeStar:true,loadedRevision:'378-correction-r2',historyPreserved:true,childTrial:false}));
  check(await page.locator('#actions [data-do="next"]').isEnabled()&&await symbolRepair.count()===0,'ordinary Next available and obsolete format hint removed');
  await next();await waitNative('sharesmallpart',1);
  check(await symbolRepair.count()===0,'format hint does not leak to another question');
  console.log('CORE_378_MAC_FRACSHARE_SYMBOL_OK '+JSON.stringify({source:'sharesmallpart:0',wrong:'X',correct:'*',historyPreserved:true,originalGraderUnchanged:true,childTrial:false}));
  check(errors.length===0&&remote.length===0,'no page errors or remote calls during local learning flow');
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks,errors,remote,snapshots,childTrial:false,independentMathReview:false},null,2));
  console.log('P9_THINKING_FEEDBACK_BROWSER_OK '+JSON.stringify({checks:checks.length,errors,remote}));
 }catch(error){
  await shot('failure').catch(()=>{});
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks,errors,remote,snapshots,error:String(error)},null,2));
  console.error(error.stack);process.exitCode=1;
 }finally{await ctx.close();await browser.close();}
})().catch(error=>{console.error(error.stack);process.exitCode=1;});
