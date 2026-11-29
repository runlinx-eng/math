// #378: real native production controls for all 37 stage-3 main review-queue positions.
// Seven reference positions and 30 same-variant leads are independently exercised; no scope-wide approval.
// No solved model, attempts, grades, or history are injected. Only an empty cursor is seeded.
// For a final task, all earlier positions are completed through their real controls before testing the group summary.
// Run through the existing targeted Chromium CI; not a child or Mac acceptance claim.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {chromium}=require(process.env.MATH_PLAYWRIGHT_MODULE||'playwright');
const {newDesktopContext,STANDARD_DESKTOP_VIEWPORT}=require('./helpers/standard-desktop-viewport.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification/teaching-tool-production');
const base='http://127.0.0.1:43827/';
const checks=[],errors=[],observations=[],remote=[];
const check=(v,label)=>{assert.ok(v,label);checks.push(label)};
const sha=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
const json=(name,value)=>fs.writeFileSync(path.join(out,name),JSON.stringify(value,null,2)+'\n');
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const [{inventory},{reference,buildTemplateCandidates,verifyReferenceBlobs},{LESSONS},{TASKS,PRACTICE},{BRIDGES},{ensureB39Ready}]=await Promise.all([
  import('../scripts/teaching-tool-inventory.mjs'),import('../scripts/teaching-tool-template-candidates.mjs'),
  import('../dist/learning/catalog.js'),import('../dist/learning/tasks.js'),import('../dist/learning/bridges.js'),
  import('../dist/learning/phase4/async-batches.js')
 ]);
 await ensureB39Ready();verifyReferenceBlobs();
 const gradeData=JSON.parse(fs.readFileSync(path.join(root,'dist/data/grade-panorama-lite.json'),'utf8'));
 const inv=inventory({lessons:LESSONS,tasks:TASKS,practice:PRACTICE,bridges:BRIDGES,gradeData,thinkingIds:gradeData.specialRisks?.thinkingNodes?.ids||[]});
 for(const [k,v] of Object.entries({nodes:587,native:1996,bridgeSessions:776,bridge:1552}))assert.equal(inv.counts[k],v,k);
 const candidates=buildTemplateCandidates({...inv,checkoutSha:sha});
 assert.equal(candidates.counts.stage3Representatives,7);
 assert.equal(candidates.counts.similarVariantLeads,30);
 assert.equal(candidates.review.length,37);
 assert.equal(new Set(candidates.review.map(r=>r.key)).size,37);
 const models=new Map(await Promise.all([14,15,16,17,22,27,37].map(async b=>[b,await import('../dist/learning/phase5/b'+b+'-model.js')])));
 const types=new Map([['x-unitwalk',16],['x-fracrename',17],['x-p22-order',22],['x-g27-net',27],['x-r37-share',37]]);
 // Potential shared-view impact: scope and usage are kept separate from seven explicitly tested positions.
 const affected=[...inv.native,...inv.practice,...inv.bridges].filter(r=>types.has(r.type));
 json('inventory.json',{...inv,checkoutSha:sha});
 json('candidates.json',candidates);
 json('potential-shared-view-impact.json',{checkoutSha:sha,rows:affected,limits:'Type match is a potential view impact, not compatibility or approval.'});
 console.log('TEACHING_TOOL_INVENTORY '+JSON.stringify({checkoutSha:sha,counts:inv.counts,candidates:candidates.counts,possibleNative:affected.filter(r=>r.kind==='native').length,possibleBridge:affected.filter(r=>r.kind==='bridge').length,possiblePractice:affected.filter(r=>r.kind==='practice').length}));
 // Model/view contract sweep of every usage of the five affected task types.
 // This is separate from real-browser Check/Retry/Next evidence. No new migration admission.
 const views=new Map(await Promise.all([16,17,22,27,37].map(async b=>[b,await import('../dist/learning/phase5/b'+b+'-view.js')])));
 const candidateKeys=new Set(candidates.review.map(r=>r.key));
 const scopeCounts={native:53,bridge:66,practice:16};
 for(const [kind,count] of Object.entries(scopeCounts))assert.equal(affected.filter(r=>r.kind===kind).length,count,'shared-view '+kind+' baseline');
 assert.equal(affected.filter(r=>candidateKeys.has(r.key)).length,37,'candidate subset of impact');
 const sharedContracts=[];
 const seed=314159;
 function sweepSharedView(row){
  const label=row.key,task=row.kind==='native'?TASKS[row.sessionId][row.index]:row.kind==='practice'?PRACTICE[row.sessionId]:BRIDGES[row.sessionId].tasks[row.index];
  assert.ok(task,label+' original registration');
  assert.deepEqual([task.type,task.op||'',task.mode||''],[row.type,row.op,row.mode],label+' original variant');
  const b=types.get(task.type),M=models.get(b),V=views.get(b);
  assert.ok(M?.TYPES.has(task.type)&&V,label+' original model/view pair');
  const taskBefore=JSON.stringify(task),m=M.initial(task,seed);
  function renderState(phase){
   const before=structuredClone(m),html=V.render(task,m);
   assert.ok(typeof html==='string'&&html.includes('id="extra-controls"'),label+' '+phase+' original controls rendered');
   assert.deepEqual(m,before,label+' '+phase+' rendering does not mutate model');
   assert.equal(JSON.stringify(task),taskBefore,label+' '+phase+' rendering does not mutate task');
  }
  assert.ok(M.valid(task,m),label+' original initial model valid');
  renderState('initial');
  const steps=M.solveSteps(task,seed);
  for(const [i,s] of steps.entries()){
   if(s.field){
    const [key,index]=s.field.split('.');
    if(index===undefined)m[key]=s.value;else m[key][Number(index)]=s.value;
    M.field(task,m,s.field);
   }else M.act(task,m,b===27&&s.action==='turn-extra'?'g27-turn':s.action,s.data||{});
   renderState('step '+(i+1));
  }
  assert.deepEqual(m,M.example(task),label+' replay matches original example');
  const restored=JSON.parse(JSON.stringify(m));
  assert.ok(M.valid(task,restored),label+' serialized replay valid');
  assert.ok(M.inspect(task,restored).correct,label+' original grader accepts replay');
  return {...row,candidate:candidateKeys.has(row.key),steps:steps.length,initialRender:true,allReplayStatesRendered:true,originalGrade:true,serializedModelValid:true,realBrowserControls:false};
 }
 let browser;
 try{
  for(const row of affected){
   try{sharedContracts.push(sweepSharedView(row));}
   catch(error){throw Error('Shared-view contract failed '+row.key,{cause:error});}
  }
  assert.equal(sharedContracts.length,affected.length);
  console.log('TEACHING_TOOL_SHARED_VIEW_CONTRACT '+JSON.stringify({checkoutSha:sha,counts:scopeCounts,total:sharedContracts.length,candidateSubset:37,additional:sharedContracts.length-37,realBrowserControls:false}));
  browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  {
   const {width,height}=STANDARD_DESKTOP_VIEWPORT;
   const ctx=await newDesktopContext(browser,{reducedMotion:'reduce',serviceWorkers:'allow'});
   ctx.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(base))remote.push(r.url())});
   const page=await ctx.newPage();page.setDefaultTimeout(20000);
   page.on('pageerror',e=>errors.push(String(e)));
   await page.goto(base+'learn.html#equivalent');
   const wait=({sessionId,index})=>page.waitForFunction(({sessionId,index})=>{
    const s=window.mathLesson?.snapshot();return s?.id===sessionId&&s.index===index&&s.view==='task';
   },{sessionId,index});
   const reveal=async el=>{
    for(let i=0;i<10&&!await el.isVisible();i++){
     const closed=el.locator('xpath=ancestor::details[not(@open) and not(ancestor::details[not(@open)])]');
     assert.equal(await closed.count(),1,'control is hidden without one closed disclosure');
     await closed.locator(':scope > summary').click();
    }
    assert.ok(await el.isVisible(),'original control is visible');
   };
   const action=async(name,data={})=>{
    const selector='[data-x="'+name+'"]'+Object.entries(data).map(([k,v])=>'[data-'+k+'="'+v+'"]').join('');
    const el=page.locator(selector);assert.equal(await el.count(),1,selector);
    await reveal(el);await el.click();
   };
   const field=async(key,value)=>{
    const el=page.locator('[data-xfield="'+key+'"]');assert.equal(await el.count(),1,key);
    await reveal(el);
    if(await el.evaluate(e=>e.tagName)==='SELECT')await el.selectOption(String(value));
    else await el.fill(String(value));
   };
   const submit=()=>page.locator('#actions [data-do="check"]').click();
   const next=()=>page.locator('#actions [data-do="next"]').click();
   const saved=id=>page.evaluate(id=>JSON.parse(localStorage.getItem('math-explorer-v2')).lessons[id],id);
   const steps=async ss=>{for(const s of ss){if(s.field)await field(s.field,s.value);else await action(s.action,s.data)}};
   for(const row of candidates.review){
    const id=row.sessionId,index=row.index,task=TASKS[id][index],b=types.get(task.type),M=models.get(b);
    const label=width+'x'+height+'-'+id+'-'+index;
    assert.ok(M&&M.TYPES.has(task.type),label+' original model');
    // Last-position Next is gated by the whole group, not just the selected task.
    const finalPosition=index===TASKS[id].length-1,startIndex=finalPosition?0:index;
    // Only an empty lesson cursor is set. All mathematical events use visible native controls.
    await page.evaluate(async({id,index})=>{
     const [{KEY,fresh},{freshLesson},{ensureB39Ready}]=await Promise.all([
      import('./exploration-core.js'),import('./learning/state.js'),import('./learning/phase4/async-batches.js')
     ]);
     await ensureB39Ready();const state=fresh(),lesson=freshLesson(id);
     lesson.index=index;lesson.view='task';state.lessons[id]=lesson;
     localStorage.setItem(KEY,JSON.stringify(state));
    },{id,index:startIndex});
    await page.goto(base+'learn.html#'+id);await page.reload();await wait({sessionId:id,index:startIndex});
    for(let earlier=startIndex;earlier<index;earlier++){
     const prior=TASKS[id][earlier],priorModel=[...models.values()].find(model=>model.TYPES.has(prior.type));
     assert.ok(priorModel?.TYPES.has(prior.type),label+' preceding task has an original control plan');
     await steps(priorModel.solveSteps(prior));await submit();
     const previous=await saved(id),attempt=previous.cases[earlier].attempts;
     check(attempt.length===1&&priorModel.inspect(prior,attempt[0].value).correct,label+' prerequisite '+earlier+' completed via real controls');
     await next();await wait({sessionId:id,index:earlier+1});
    }
    const empty=await saved(id);
    check(!(empty.cases[index]?.attempts||[]).length,label+' no injected attempts');
    const shot=name=>page.screenshot({path:path.join(out,label+'-'+name+'.png'),fullPage:true});
    await shot('initial');
    const ss=M.solveSteps(task);
    const probabilityOrder=ss.filter(s=>s.action==='p22-put');
    if(b===22&&task.sampleBags){
     const [red,other]=task.sampleBags.reduce(([r,o],[a,z])=>[r+a,o+z],[0,0]);
     check(await page.locator('[data-bag-color="red"]').count()===red&&await page.locator('[data-bag-color="other"]').count()===other,label+' original compositions');
     check(await page.locator('[data-x="p22-put"]').count()===0,label+' ordering not shown before prediction and both draws');
     await steps(ss.slice(0,3));
     check(await page.locator('[data-x="p22-put"]').count()===0,label+' ordering not shown after only one draw');
     await steps(ss.slice(3));
     assert.equal(ss.find(s=>s.field==='answers.1')?.value,'vary',label+' sampled task contract');
     await field('answers.1','redo');
    }else if(b===22){
     // Exercise the actual ordering controls with an unsorted permutation, not a fixed answer field.
     assert.ok(probabilityOrder.length>1&&task.cards.some(c=>c.p!==task.cards[0].p),label+' distinct probabilities');
     const first=ss.findIndex(s=>s.action==='p22-put'),last=first+probabilityOrder.length;
     assert.deepEqual(ss.slice(first,last),probabilityOrder,label+' contiguous ordering plan');
     await steps(ss.slice(0,first));
     await steps([...probabilityOrder].reverse());
     await steps(ss.slice(last));
    }else if(b===27){
     for(let i=0;i<4;i++)await action('g27-piece',{index:i});
     await action('g27-predict',{index:'no'});
     await action('g27-fold');
     check(await page.locator('[data-x="g27-piece"]:disabled').count()===4,label+' folded paper cannot be edited');
     if(task.rotate)await action('turn-extra');
    }else{
     await steps(ss);
     if(b===16){assert.ok(task.n>0,label+' positive unit-step target');await field('answer','0');}
     else if(b===17)await field('reason','top');
     else {const answer=ss.find(s=>s.field==='answers.0');assert.ok(answer&&answer.value!=='0',label+' allocation question contract');await field('answers.0','0');}
    }
    await submit();
    let wrong=await saved(id),attempts=wrong.cases[index].attempts;
    check(attempts.length===1&&!M.inspect(task,attempts[0].value).correct,label+' genuine wrong Check stored');
    check((await page.evaluate(()=>mathLesson.snapshot())).index===index,label+' wrong Check does not advance');
    await shot('wrong');
    if(b===16)await field('answer',ss.find(x=>x.field==='answer').value);
    else if(b===17)await field('reason','recut');
    else if(b===22&&task.sampleBags)await field('answers.1','vary');
    else if(b===22){
     for(let i=0;i<probabilityOrder.length;i++)await action('p22-undo');
     await steps(probabilityOrder);
     await steps(ss.filter(s=>s.field?.startsWith('answers.')));
    }
    else if(b===37)await field('answers.0',ss.find(x=>x.field==='answers.0').value);
    else{
     await action('g27-unfold');
     check(await page.locator('[data-x="g27-piece"]:disabled').count()===0,label+' unfolded paper is editable');
     await action('g27-predict',{index:'yes'});await action('g27-fold');
     if(task.rotate)await action('turn-extra');
    }
    await submit();let correct=await saved(id);
    check(correct.cases[index].attempts.length===2,label+' wrong and corrected attempts retained');
    assert.deepEqual(correct.cases[index].attempts[0],wrong.cases[index].attempts[0],label+' earlier wrong attempt unchanged');
    check(M.valid(task,correct.models[index])&&M.inspect(task,correct.cases[index].attempts[1].value).correct,label+' original replay and grader accept corrected model');
    await shot('correct');
    await page.reload();await wait(row);
    let restored=await saved(id);
    assert.deepEqual(restored.cases[index].attempts,correct.cases[index].attempts,label+' attempt history survives reload');
    assert.deepEqual(restored.models[index],correct.models[index],label+' exact model survives reload');
    if(b===22&&task.sampleBags){
     check(restored.models[index].board.drawA.length===50&&restored.models[index].board.drawB.length===50,label+' both actual draws retained');
    }
    if(finalPosition)check((await page.evaluate(()=>mathLesson.snapshot())).summary.completed,label+' entire lesson complete before summary');
    await next();
    const expected={id,index:finalPosition?index:index+1,view:finalPosition?'summary':'task'};
    try{
     await page.waitForFunction(({id,index,view})=>{
      const s=window.mathLesson?.snapshot();return s?.id===id&&s.index===index&&s.view===view;
     },expected);
    }catch(error){
     const actual=await page.evaluate(()=>({snapshot:window.mathLesson?.snapshot()||null,warning:document.querySelector('#storage-warning')?.textContent}));
     await shot('next-failure');throw Error(label+' Next '+JSON.stringify({expected,actual}),{cause:error});
    }
    observations.push({label,id,index,key:row.key,nodeId:row.nodeId,reference:!!row.previewId,type:row.type,attempts:correct.cases[index].attempts,model:correct.models[index],next:await page.evaluate(()=>mathLesson.snapshot())});
    console.log('TEACHING_TOOL_CASE '+label+' passed');
   }
   await ctx.close();
  }
  assert.equal(observations.length,37);assert.equal(observations.filter(o=>o.reference).length,7);
 assert.deepEqual(observations.map(o=>o.key).sort(),candidates.review.map(r=>r.key).sort());
 assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
 console.log('TEACHING_TOOL_COVERAGE '+JSON.stringify({representatives:7,similarVariants:30,realControls:observations.length,manualVerified:false}));
 }catch(e){errors.push(String(e.stack||e));throw e}
 finally{
  json('shared-view-contract.json',{checkoutSha:sha,expectedCounts:scopeCounts,observations:sharedContracts,complete:sharedContracts.length===affected.length,limits:'Original model replay, server-side view rendering and serialization only. Not actual bridge/practice browser acceptance, not migration approval.'});
  json('results.json',{checkoutSha:sha,checks,errors,remote,observations,childTrial:false,manualVerified:false,seededCorrectWork:false});
  if(browser)await browser.close();
 }
})().catch(e=>{console.error(e.stack||e);process.exitCode=1});
