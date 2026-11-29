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
const checks=[],errors=[],observations=[],remote=[],timeplotObservations=[],timeplotContracts=[],transformObservations=[],transformContracts=[],investigationObservations=[],pairStageObservations=[];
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
 const models=new Map(await Promise.all([14,15,16,17,20,22,24,27,37].map(async b=>[b,await import('../dist/learning/phase5/b'+b+'-model.js')])));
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
 const timeplotRows=[...inv.native,...inv.practice,...inv.bridges].filter(r=>r.type==='x-timeplot');
 const timeplotMain=timeplotRows.filter(r=>r.kind==='native'&&r.scope==='stage3-main');
 assert.deepEqual(timeplotMain.map(r=>r.key).sort(),['native:linequestions:0','native:linequestions:1','native:linequestions:2','native:timebuilder:0','native:timebuilder:1','native:timebuilder:2']);
 const timeplotV=await import('../dist/learning/phase5/b20-view.js'),timeplotM=models.get(20);
 const transformRows=[...inv.native,...inv.practice,...inv.bridges].filter(r=>r.type==='x-p24-transform');
 const transformMain=transformRows.filter(r=>r.kind==='native'&&r.scope==='stage3-main');
 assert.deepEqual(transformMain.map(r=>r.key).sort(),['axisrules','flipandmove','gridmotion','pointmove'].flatMap(id=>[0,1,2].map(i=>'native:'+id+':'+i)).sort());
 const transformM=models.get(24),transformV=await import('../dist/learning/phase5/b24-view.js');
 let browser;
 try{
  // Original model replay and visual state for every shared transform registration.
  for(const row of transformRows){
   const t=row.kind==='native'?TASKS[row.sessionId][row.index]:row.kind==='practice'?PRACTICE[row.sessionId]:BRIDGES[row.sessionId].tasks[row.index];
   const m=transformM.initial(t,seed),before=JSON.stringify(t);
   const render=()=>{
    const copy=structuredClone(m),html=transformV.render(t,m),b=m.board,g=b.image?b.op:t.goal;
    assert.deepEqual(m,copy,row.key+' view is read-only');
    assert.equal(JSON.stringify(t),before,row.key+' task unchanged');
    if(g.kind==='mirror'||g.center){
     const guide=g.kind==='mirror'?g.line:g.center.join(',');
     assert.ok(html.includes('data-p24-guide="'+guide+'" data-p24-guide-source="'+(b.image?'operation':'task')+'"'),row.key+' actual guide');
    }else assert.doesNotMatch(html,/data-p24-guide=/,row.key+' no unrelated guide');
    if(b.prediction){
     const x=Number(b.prediction.x),y=Number(b.prediction.y),[xmin,xmax,ymin,ymax]=t.domain;
     if(x>=xmin&&x<=xmax&&y>=ymin&&y<=ymax)assert.ok(html.includes('data-p24-prediction="'+[x,y].join(',')+'"'),row.key+' saved prediction remains visible');
    }else assert.doesNotMatch(html,/data-p24-prediction=/,row.key+' no premature prediction');
   };
   assert.ok(transformM.valid(t,m),row.key+' valid initial');
   render();
   for(const step of transformM.solveSteps(t,seed)){
    if(step.field){const [k,i]=step.field.split('.');if(i===undefined)m[k]=step.value;else m[k][+i]=step.value;transformM.field(t,m,step.field);}
    else transformM.act(t,m,step.action,step.data||{});
    render();
   }
   assert.deepEqual(m,transformM.example(t),row.key+' original example unchanged');
   const restored=JSON.parse(JSON.stringify(m));
   assert.ok(transformM.valid(t,restored)&&transformM.inspect(t,restored).correct,row.key+' original grader/replay');
   transformContracts.push({...row,goalKind:t.goal.kind,originalGrade:true,realBrowserControls:false});
  }
  console.log('TEACHING_TOOL_TRANSFORM_CONTRACT '+JSON.stringify({checkoutSha:sha,total:transformRows.length,main:transformMain.length}));

  // Review all registrations of this chart mechanism, without admitting extension/bridge/practice to migration.
  for(const row of timeplotRows){
   const t=row.kind==='native'?TASKS[row.sessionId][row.index]:row.kind==='practice'?PRACTICE[row.sessionId]:BRIDGES[row.sessionId].tasks[row.index];
   assert.equal(t.type,'x-timeplot',row.key);
   const m=timeplotM.initial(t),original=JSON.stringify(t);
   const render=()=>{
    const before=structuredClone(m),html=timeplotV.render(t,m);
    assert.match(html,/class="b20-graph"/,row.key);
    if(t.kind==='time'){
     const expected=[];for(let x=t.xDomain[0];x<=t.xDomain[1]+1e-9;x+=t.xTicks?.[0]||1)expected.push(x);
     assert.deepEqual([...html.matchAll(/data-time-grid="([^"]+)"/g)].map(v=>Number(v[1])),expected,row.key+' time ticks use real domain');
     if(t.build){
      const n=m.board.points.filter(Boolean).length,progress='已落点 '+n+'/'+t.points.length+(n===t.points.length?(m.board.connected?' · 已连线':' · 待连线'):'');
      assert.ok(html.includes('data-time-progress>'+progress+'</small>'),row.key+' progress follows actual board');
      assert.ok(html.indexOf('data-time-record')<html.indexOf('class="b20-graph"'),row.key+' current record next to chart');
     }else assert.doesNotMatch(html,/data-time-progress|data-time-record/,row.key+' read-only plot has no placement status');
    }else assert.doesNotMatch(html,/data-time-grid|data-time-progress|data-time-record/,row.key+' independent category chart unchanged');
    assert.deepEqual(m,before,row.key);assert.equal(JSON.stringify(t),original,row.key);return html;
   };
   assert.ok(timeplotM.valid(t,m),row.key+' initial replay');
   const initial=render();
   if(t.build)assert.ok(!initial.includes('<polyline '),row.key+' no premature line');
   for(const step of timeplotM.solveSteps(t)){
    if(step.field){const [k,i]=step.field.split('.');if(i===undefined)m[k]=step.value;else m[k][+i]=step.value;timeplotM.field(t,m,step.field);}
    else timeplotM.act(t,m,step.action,step.data);
    render();
   }
   assert.deepEqual(m,timeplotM.example(t),row.key+' original replay');
   const restored=JSON.parse(JSON.stringify(m));
   assert.ok(timeplotM.valid(t,restored)&&timeplotM.inspect(t,restored).correct,row.key+' original grader');
   const html=render();
   if(t.kind==='category'){assert.ok(!html.includes('<polyline '),row.key+' category is not time');assert.equal((html.match(/<rect /g)||[]).length,t.points.length,row.key+' separate bars');}
   else assert.ok(html.includes('<polyline '),row.key+' time line');
   timeplotContracts.push({...row,build:!!t.build,kindOfData:t.kind,changeScale:!!t.changeScale,period:!!t.period,originalGrade:true,realBrowserControls:false});
  }
  assert.equal(timeplotContracts.length,timeplotRows.length);
  console.log('TEACHING_TOOL_TIMEPLOT_CONTRACT '+JSON.stringify({checkoutSha:sha,total:timeplotRows.length,native:timeplotRows.filter(r=>r.kind==='native').length,main:timeplotMain.length,bridge:timeplotRows.filter(r=>r.kind==='bridge').length,practice:timeplotRows.filter(r=>r.kind==='practice').length}));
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
   // All six main-scope time-plot positions: actual graph, wrong Check, repair, saved replay and Next.
   for(const row of timeplotMain){
    const id=row.sessionId,index=row.index,t=TASKS[id][index],M=timeplotM,label=width+'x'+height+'-timeplot-'+id+'-'+index;
    const finalPosition=index===TASKS[id].length-1,startIndex=finalPosition?0:index;
    await page.evaluate(async({id,index})=>{
     const [{KEY,fresh},{freshLesson},{ensureB39Ready}]=await Promise.all([import('./exploration-core.js'),import('./learning/state.js'),import('./learning/phase4/async-batches.js')]);
     await ensureB39Ready();const state=fresh(),lesson=freshLesson(id);lesson.index=index;lesson.view='task';state.lessons[id]=lesson;localStorage.setItem(KEY,JSON.stringify(state));
    },{id,index:startIndex});
    await page.goto(base+'learn.html#'+id);await page.reload();await wait({sessionId:id,index:startIndex});
    for(let earlier=startIndex;earlier<index;earlier++){
     const prior=TASKS[id][earlier];assert.equal(prior.type,'x-timeplot',label+' prerequisite type');
     await steps(M.solveSteps(prior));await submit();
     const attempts=(await saved(id)).cases[earlier].attempts;
     check(attempts.length===1&&M.inspect(prior,attempts[0].value).correct,label+' prerequisite '+earlier);
     await next();await wait({sessionId:id,index:earlier+1});
    }
    const empty=await saved(id);check(!(empty.cases[index]?.attempts||[]).length,label+' no injected attempts');
    const graph=page.locator('svg.b20-graph');
    assert.equal(await graph.count(),1,label+' graph');
    const coordinates=()=>graph.locator('circle').evaluateAll(es=>es.map(e=>[Number(e.getAttribute('cx')),Number(e.getAttribute('cy'))]));
    const progress=async(n,connected=false)=>{
     const el=page.locator('[data-time-progress]');
     if(!t.build){assert.equal(await el.count(),0,label+' no placement state in read task');return;}
     const expected='已落点 '+n+'/'+t.points.length+(n===t.points.length?(connected?' · 已连线':' · 待连线'):'');
     assert.equal(await el.textContent(),expected,label+' real placement status');
    };
    const grid=await graph.locator('[data-time-grid]').evaluateAll(es=>es.map(e=>[Number(e.getAttribute('data-time-grid')),Number(e.getAttribute('x1')),Number(e.getAttribute('x2'))]));
    const expectedGrid=[];for(let x=t.xDomain[0];x<=t.xDomain[1]+1e-9;x+=t.xTicks?.[0]||1){const X=62+(x-t.xDomain[0])/(t.xDomain[1]-t.xDomain[0])*560;expectedGrid.push([x,X,X]);}
    assert.deepEqual(grid,expectedGrid,label+' vertical guides use actual time spacing');
    const geometry=async(scale,points=t.points)=>{
     const actual=await coordinates(),ymax=t.changeScale?t.yDomain[1]*scale/t.yTicks[0]:t.yDomain[1];
     assert.equal(actual.length,points.length,label+' exactly one marker per record');
     for(const [i,[x,y]] of points.entries()){
      const X=62+(x-t.xDomain[0])/(t.xDomain[1]-t.xDomain[0])*560,Y=258-(y-t.yDomain[0])/(ymax-t.yDomain[0])*212;
      assert.ok(Math.abs(actual[i][0]-X)<1e-6&&Math.abs(actual[i][1]-Y)<1e-6,label+' real time/vertical scale '+i);
     }
     const polyline=graph.locator('polyline');assert.equal(await polyline.count(),1,label+' connected');
     const connected=(await polyline.getAttribute('points')).trim().split(/\s+/).map(p=>p.split(',').map(Number));
     assert.deepEqual(connected,actual.slice().sort((a,b)=>a[0]-b[0]),label+' line joins actual markers in time order');
    };
    const shot=name=>page.screenshot({path:path.join(out,label+'-'+name+'.png'),fullPage:true});
    await shot('initial');await progress(0);
    const ss=M.solveSteps(t);
    if(t.build){
     check((await coordinates()).length===0&&await graph.locator('polyline').count()===0,label+' no answer plotted initially');
     check(await page.locator('[data-x="b20-connect"]').count()===0,label+' no premature connect control');
     const badY=t.points[0][1]+(t.points[0][1]<t.yDomain[1]?1:-1);
     const firstY=ss.findIndex(s=>s.field==='y');
     assert.ok(firstY>=0,label+' original point step');
     for(const [i,s] of ss.entries()){
      await steps([i===firstY?{...s,value:String(badY)}:s]);
      if(s.action==='b20-point'&&i===firstY+1){check((await coordinates()).length===1&&await graph.locator('polyline').count()===0,label+' first placed point remains unconnected');await progress(1);}
      if(s.action==='b20-connect')await progress(t.points.length,true);
     }
     await geometry(t.yTicks[0],[[t.points[0][0],badY],...t.points.slice(1)]);
    }else{
     await geometry(t.yTicks[0]);
     const before=await coordinates();await steps(ss);
     if(t.changeScale){
      await geometry(t.yTicks[1]);const after=await coordinates();
      assert.deepEqual(after.map(p=>p[0]),before.map(p=>p[0]),label+' time scale unchanged');
      check(after.some((p,i)=>p[1]!==before[i][1]),label+' vertical scale changes only appearance');
     }
     const answer=ss.find(s=>s.field==='answers.0');
     assert.ok(answer&&Number.isFinite(Number(answer.value)),label+' numeric read answer');
     await field('answers.0',String(Number(answer.value)+1));
    }
    await submit();
    const wrong=await saved(id),wrongAttempts=wrong.cases[index].attempts;
    check(wrongAttempts.length===1&&!M.inspect(t,wrongAttempts[0].value).correct,label+' real wrong Check retained');
    check((await page.evaluate(()=>mathLesson.snapshot())).index===index,label+' wrong Check stays on task');
    await shot('wrong');
    if(t.build){
     await action('b20-row',{index:0});await field('x',t.points[0][0]);await field('y',t.points[0][1]);await action('b20-point');
     check(await graph.locator('polyline').count()===0,label+' editing invalidates old line');
     await progress(t.points.length,false);await action('b20-connect');await progress(t.points.length,true);
    }else await field('answers.0',ss.find(s=>s.field==='answers.0').value);
    await geometry(t.changeScale?t.yTicks[1]:t.yTicks[0]);
    await submit();const corrected=await saved(id),attempts=corrected.cases[index].attempts;
    check(attempts.length===2&&M.inspect(t,attempts[1].value).correct,label+' corrected original grade');
    assert.deepEqual(attempts[0],wrongAttempts[0],label+' wrong attempt preserved');
    assert.ok(M.valid(t,corrected.models[index]),label+' valid original event replay');
    assert.deepEqual(corrected.models[index].board.points,t.points,label+' original records preserved');
    await shot('correct');await page.reload();await wait(row);
    const restored=await saved(id);assert.deepEqual(restored.cases[index].attempts,attempts,label+' attempts survive reload');
    assert.deepEqual(restored.models[index],corrected.models[index],label+' model survives reload');
    await geometry(t.changeScale?t.yTicks[1]:t.yTicks[0]);await progress(t.points.length,true);
    if(finalPosition)check((await page.evaluate(()=>mathLesson.snapshot())).summary.completed,label+' real prerequisite completion');
    await next();
    const expected={id,index:finalPosition?index:index+1,view:finalPosition?'summary':'task'};
    await page.waitForFunction(({id,index,view})=>{const s=window.mathLesson?.snapshot();return s?.id===id&&s.index===index&&s.view===view;},expected);
    timeplotObservations.push({...row,build:!!t.build,period:!!t.period,changeScale:!!t.changeScale,attempts,model:corrected.models[index],next:await page.evaluate(()=>mathLesson.snapshot()),realBrowserControls:true});
    console.log('TEACHING_TOOL_TIMEPLOT_CASE '+label+' passed');
   }
   assert.deepEqual(timeplotObservations.map(r=>r.key).sort(),timeplotMain.map(r=>r.key).sort());
   // All 12 core transform positions: retained guess, wrong real operation, correction, reload and Next.
   for(const row of transformMain){
    const id=row.sessionId,index=row.index,t=TASKS[id][index],M=transformM,label=width+'x'+height+'-transform-'+id+'-'+index;
    const finalPosition=index===TASKS[id].length-1,startIndex=finalPosition?0:index;
    await page.evaluate(async({id,index})=>{
     const [{KEY,fresh},{freshLesson},{ensureB39Ready}]=await Promise.all([import('./exploration-core.js'),import('./learning/state.js'),import('./learning/phase4/async-batches.js')]);
     await ensureB39Ready();const state=fresh(),lesson=freshLesson(id);lesson.index=index;lesson.view='task';state.lessons[id]=lesson;localStorage.setItem(KEY,JSON.stringify(state));
    },{id,index:startIndex});
    await page.goto(base+'learn.html#'+id);await page.reload();await wait({sessionId:id,index:startIndex});
    for(let earlier=startIndex;earlier<index;earlier++){
     const prior=TASKS[id][earlier];assert.equal(prior.type,'x-p24-transform',label+' prerequisite type');
     await steps(M.solveSteps(prior));await submit();
     const attempts=(await saved(id)).cases[earlier].attempts;
     check(attempts.length===1&&M.inspect(prior,attempts[0].value).correct,label+' prerequisite '+earlier);
     await next();await wait({sessionId:id,index:earlier+1});
    }
    check(!((await saved(id)).cases[index]?.attempts||[]).length,label+' no injected attempts');
    const ss=M.solveSteps(t),prediction=page.locator('[data-p24-prediction]'),guide=page.locator('[data-p24-guide]');
    const shot=name=>page.screenshot({path:path.join(out,label+'-'+name+'.png'),fullPage:true});
    await shot('initial');assert.equal(await prediction.count(),0,label+' no premature guess');
    const op=t.goal.kind==='move'?'dx':t.goal.kind==='mirror'?'axis':'angle';
    const correct=ss.find(s=>s.field===op);assert.ok(correct,label+' original operation field');
    const wrong=op==='dx'?String(Number(correct.value)+1):op==='axis'?(correct.value==='x'?'y':'x'):'-90';
    assert.notEqual(wrong,correct.value,label+' distinct incorrect operation');
    for(const step of ss)await steps([step.field===op?{...step,value:wrong}:step]);
    const guess=[Number(ss.find(s=>s.field==='predX').value),Number(ss.find(s=>s.field==='predY').value)].join(',');
    assert.equal(await prediction.getAttribute('data-p24-prediction'),guess,label+' guess retained after wrong operation');
    if(op==='axis'){assert.equal(await guide.getAttribute('data-p24-guide'),wrong,label+' wrong mirror actually shown');assert.equal(await guide.getAttribute('data-p24-guide-source'),'operation');}
    await submit();const first=await saved(id),attempts=first.cases[index].attempts;
    check(attempts.length===1&&!M.inspect(t,attempts[0].value).correct,label+' real wrong Check retained');
    await shot('wrong');
    await field(op,correct.value);await action('p24-operate');
    if(t.needsMeasure)await action('p24-measure');
    await steps(ss.filter(s=>s.field?.startsWith('answers.')));
    assert.equal(await prediction.getAttribute('data-p24-prediction'),guess,label+' original guess retained after repair');
    if(op==='axis')assert.equal(await guide.getAttribute('data-p24-guide'),correct.value,label+' corrected actual mirror');
    await submit();const repaired=await saved(id),record=repaired.cases[index].attempts;
    check(record.length===2&&M.inspect(t,record[1].value).correct,label+' original grader accepts repair');
    assert.deepEqual(record[0],attempts[0],label+' wrong attempt unchanged');
    assert.ok(M.valid(t,repaired.models[index]),label+' original replay');
    await shot('correct');await page.reload();await wait(row);
    const restored=await saved(id);assert.deepEqual(restored.models[index],repaired.models[index],label+' model survives reload');
    assert.deepEqual(restored.cases[index].attempts,record,label+' attempts survive reload');
    assert.equal(await prediction.getAttribute('data-p24-prediction'),guess,label+' guess restored');
    if(finalPosition)check((await page.evaluate(()=>mathLesson.snapshot())).summary.completed,label+' real prerequisite completion');
    await next();const expected={id,index:finalPosition?index:index+1,view:finalPosition?'summary':'task'};
    await page.waitForFunction(({id,index,view})=>{const s=window.mathLesson?.snapshot();return s?.id===id&&s.index===index&&s.view===view;},expected);
    transformObservations.push({...row,goalKind:t.goal.kind,attempts:record,model:repaired.models[index],next:await page.evaluate(()=>mathLesson.snapshot()),realBrowserControls:true});
    console.log('TEACHING_TOOL_TRANSFORM_CASE '+label+' passed');
   }
   assert.deepEqual(transformObservations.map(r=>r.key).sort(),transformMain.map(r=>r.key).sort());
   // Two stage-3 core investigation studios: use actual recorded rows and the verified table while plotting.
   const investigationMain=inv.native.filter(r=>r.scope==='stage3-main'&&r.type==='x-datastudio');
   assert.deepEqual(investigationMain.map(r=>r.key).sort(),['native:ownstudy:0','native:studyplan:1']);
   const investigationM=await import('../dist/learning/phase5/b19-model.js');
   for(const row of investigationMain){
    const id=row.sessionId,index=row.index,t=TASKS[id][index],M=investigationM,label=width+'x'+height+'-investigation-'+id+'-'+index;
    await page.evaluate(async({id,index})=>{
     const [{KEY,fresh},{freshLesson},{ensureB39Ready}]=await Promise.all([import('./exploration-core.js'),import('./learning/state.js'),import('./learning/phase4/async-batches.js')]);
     await ensureB39Ready();const state=fresh(),lesson=freshLesson(id);lesson.index=index;lesson.view='task';state.lessons[id]=lesson;localStorage.setItem(KEY,JSON.stringify(state));
    },{id,index});
    await page.goto(base+'learn.html#'+id);await page.reload();await wait(row);
    const ss=M.solveSteps(t),shot=name=>page.screenshot({path:path.join(out,label+'-'+name+'.png'),fullPage:true});
    check(!((await saved(id)).cases[index]?.attempts||[]).length,label+' no injected attempts');
    await shot('initial');
    const lastRecord=ss.findLastIndex(s=>s.action==='b19-record'),tableStep=ss.findIndex(s=>s.action==='b19-table');
    assert.ok(lastRecord>=0&&tableStep>lastRecord,label+' original record and table steps');
    await steps(ss.slice(0,lastRecord+1));
    const recordNodes=page.locator('[data-b19-analysis-records] [data-b19-record-id]');
    const rows=await recordNodes.evaluateAll(es=>es.map(e=>[e.getAttribute('data-b19-record-id'),e.getAttribute('data-b19-record-value')]));
    assert.deepEqual(rows,t.rows.map(r=>[r.id,String(r.values[t.analysis])]),label+' actual saved analysis column');
    assert.equal(await page.locator('[data-b19-verified-table]').count(),0,label+' no premature verified table');
    await shot('records');
    await steps(ss.slice(lastRecord+1,tableStep+1));
    const reference=page.locator('[data-b19-verified-table] tbody tr');
    const counts=await reference.evaluateAll(es=>es.map(e=>Number(e.cells[1].textContent)));
    assert.deepEqual(counts,M.expected(t),label+' verified frequencies remain visible while charting');
    await shot('table');
    await steps(ss.slice(tableStep+1));
    const gap=ss.find(s=>s.field==='gap');
    assert.ok(gap,label+' original report gap');
    await field('gap',Number(gap.value)+1);await submit();
    const wrong=await saved(id),attempts=wrong.cases[index].attempts;
    check(attempts.length===1&&!M.inspect(t,attempts[0].value).correct,label+' real incorrect report check');
    await shot('wrong');await field('gap',gap.value);await action('b19-report');await submit();
    const correct=await saved(id),history=correct.cases[index].attempts;
    check(history.length===2&&M.inspect(t,history[1].value).correct,label+' corrected report');
    assert.deepEqual(history[0],attempts[0],label+' earlier attempt retained');
    assert.ok(M.valid(t,correct.models[index]),label+' original evidence replay');
    await shot('correct');await page.reload();await wait(row);
    const restored=await saved(id);assert.deepEqual(restored.models[index],correct.models[index],label+' saved records and model restored');
    assert.deepEqual(restored.cases[index].attempts,history,label+' attempts restored');
    await next();await wait({sessionId:id,index:index+1});
    investigationObservations.push({...row,realBrowserControls:true,attempts:history,model:correct.models[index]});
    console.log('TEACHING_TOOL_INVESTIGATION_CASE '+label+' passed');
   }
   assert.equal(investigationObservations.length,2);
   // Four positions of the actual parity lesson, starting empty. No example
   // state or earlier attempts are injected; every required count is typed.
   const pairM=await import('../dist/learning/phase5/b07-model.js');
   await page.evaluate(async()=>{
    const [{KEY,fresh},{freshLesson},{ensureB39Ready}]=await Promise.all([import('./exploration-core.js'),import('./learning/state.js'),import('./learning/phase4/async-batches.js')]);
    await ensureB39Ready();const state=fresh(),lesson=freshLesson('parity');lesson.index=0;lesson.view='task';state.lessons.parity=lesson;localStorage.setItem(KEY,JSON.stringify(state));
   });
   await page.goto(base+'learn.html#parity');await page.reload();await wait({sessionId:'parity',index:0});
   for(const [index,t] of TASKS.parity.entries()){
    const label=width+'x'+height+'-pair-stage-parity-'+index,shot=name=>page.screenshot({path:path.join(out,label+'-'+name+'.png'),fullPage:true});
    const countFields=()=>page.locator('[data-xfield^="counts."]').count();
    const summaryFields=()=>page.locator('[data-b7-pair-stage="summary"]').count();
    check(!(await saved('parity')).cases[index]?.attempts?.length,label+' empty original attempt history');
    if(t.equation){assert.equal(await countFields(),0);assert.equal(await summaryFields(),t.n===0?1:0);}
    await shot('initial');
    for(let j=0;j+1<t.n;j+=2){
     await action('pv-pair',{index:j});await action('pv-pair',{index:j+1});
     if(t.equation){assert.equal(await countFields(),j/2+1);assert.equal(await summaryFields(),j+2===t.n?1:0);await field('counts.'+(j/2),j+2);}
    }
    if(t.equation&&t.n){
     await action('pv-unpair',{index:0});assert.equal(await summaryFields(),0);assert.equal(await countFields(),t.n/2-1);
     const partial=await saved('parity');await page.reload();await wait({sessionId:'parity',index});
     assert.deepEqual((await saved('parity')).models[index],partial.models[index]);assert.equal(await summaryFields(),0);
     await action('pv-pair',{index:0});await action('pv-pair',{index:1});assert.equal(await summaryFields(),1);assert.equal(await countFields(),t.n/2);
     assert.equal(await page.locator('[data-xfield="counts.'+(t.n/2-1)+'"]').inputValue(),String(t.n));
    }
    await field('pairsCount',Math.floor(t.n/2));await field('leftover',t.n%2);await field('kind',t.n%2?'odd':'even');
    if(t.equation){await field('a',t.n/2);await field('b',t.n/2);}
    await field('leftover',t.n%2===0?1:0);await submit();
    const wrong=await saved('parity'),attempt=wrong.cases[index].attempts;
    check(attempt.length===1&&!pairM.inspect(t,attempt[0].value).correct,label+' wrong work rejected');
    await shot('wrong');await field('leftover',t.n%2);await submit();
    const good=await saved('parity'),history=good.cases[index].attempts;
    check(history.length===2&&pairM.inspect(t,history[1].value).correct,label+' original grading accepts correction');assert.deepEqual(history[0],attempt[0]);
    await shot('correct');await page.reload();await wait({sessionId:'parity',index});
    assert.deepEqual((await saved('parity')).models[index],good.models[index]);assert.deepEqual((await saved('parity')).cases[index].attempts,history);
    const final=index===TASKS.parity.length-1;await next();
    if(final)await page.waitForFunction(()=>window.mathLesson?.snapshot()?.id==='parity'&&window.mathLesson.snapshot().view==='summary');
    else await wait({sessionId:'parity',index:index+1});
    pairStageObservations.push({key:'native:parity:'+index,type:t.type,initialStaged:!!t.equation,realBrowserControls:true,attempts:history,model:good.models[index],next:await page.evaluate(()=>mathLesson.snapshot())});
    console.log('TEACHING_TOOL_PAIR_STAGE_CASE '+label+' passed');
   }
   assert.equal(pairStageObservations.length,4);
   await ctx.close();
  }
  assert.equal(observations.length,37);assert.equal(observations.filter(o=>o.reference).length,7);
 assert.deepEqual(observations.map(o=>o.key).sort(),candidates.review.map(r=>r.key).sort());
 assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
 console.log('TEACHING_TOOL_COVERAGE '+JSON.stringify({representatives:7,similarVariants:30,realControls:observations.length,manualVerified:false}));
 }catch(e){errors.push(String(e.stack||e));throw e}
 finally{
  json('shared-view-contract.json',{checkoutSha:sha,expectedCounts:scopeCounts,observations:sharedContracts,complete:sharedContracts.length===affected.length,limits:'Original model replay, server-side view rendering and serialization only. Not actual bridge/practice browser acceptance, not migration approval.'});
  json('results.json',{checkoutSha:sha,checks,errors,remote,observations,timeplotObservations,timeplotContracts,transformObservations,transformContracts,investigationObservations,pairStageObservations,childTrial:false,manualVerified:false,seededCorrectWork:false});
  if(browser)await browser.close();
 }
})().catch(e=>{console.error(e.stack||e);process.exitCode=1});
