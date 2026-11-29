// #378: B28 measurement / unit-conversion template, independent from the B24 candidate.
// All 11 explicitly scoped core positions use native controls; other registrations are contract-only.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {chromium}=require(process.env.MATH_PLAYWRIGHT_MODULE||'playwright');
const {newDesktopContext,STANDARD_DESKTOP_VIEWPORT}=require('./helpers/standard-desktop-viewport.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification/teaching-tool-measurement');
const base='http://127.0.0.1:43827/',checks=[],errors=[],observations=[],contracts=[],remote=[];
const check=(v,label)=>{assert.ok(v,label);checks.push(label)};
const sha=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const [{inventory},{LESSONS},{TASKS,PRACTICE},{BRIDGES},{ensureB39Ready},M,V]=await Promise.all([
  import('../scripts/teaching-tool-inventory.mjs'),import('../dist/learning/catalog.js'),import('../dist/learning/tasks.js'),
  import('../dist/learning/bridges.js'),import('../dist/learning/phase4/async-batches.js'),
  import('../dist/learning/phase5/b28-model.js'),import('../dist/learning/phase5/b28-view.js')
 ]);
 await ensureB39Ready();
 const gradeData=JSON.parse(fs.readFileSync(path.join(root,'dist/data/grade-panorama-lite.json'),'utf8'));
 const inv=inventory({lessons:LESSONS,tasks:TASKS,practice:PRACTICE,bridges:BRIDGES,gradeData,thinkingIds:gradeData.specialRisks?.thinkingNodes?.ids||[]});
 for(const [k,v] of Object.entries({nodes:587,native:1996,bridgeSessions:776,bridge:1552}))assert.equal(inv.counts[k],v,k);
 const types=new Set(['x-m28-scale','x-m28-convert']);
 const rows=[...inv.native,...inv.practice,...inv.bridges].filter(r=>types.has(r.type));
 const keys=['readscales','decimalunits','unitstories'].flatMap((id,j)=>Array.from({length:j===0?5:3},(_,i)=>'native:'+id+':'+i));
 const core=rows.filter(r=>keys.includes(r.key));
 assert.deepEqual(core.map(r=>r.key).sort(),keys.sort());
 assert.ok(core.every(r=>r.kind==='native'&&r.scope==='stage3-main'));
 const seed=314159;
 const taskOf=r=>r.kind==='native'?TASKS[r.sessionId][r.index]:r.kind==='practice'?PRACTICE[r.sessionId]:BRIDGES[r.sessionId].tasks[r.index];
 function apply(t,m,s){if(s.field){const[k,i]=s.field.split('.');if(i===undefined)m[k]=s.value;else m[k][+i]=s.value;M.field(t,m,s.field);}else M.act(t,m,s.action,s.data||{});}
 let browser;
 try{
  for(const row of rows){
   const t=taskOf(row),m=M.initial(t,seed),before=JSON.stringify(t);
   const render=()=>{
    const copy=structuredClone(m),html=V.visual(t,m),b=m.board;
    assert.deepEqual(m,copy,row.key+' rendering read-only');assert.equal(JSON.stringify(t),before,row.key+' source read-only');
    if(t.type==='x-m28-scale'){
     assert.equal(html.includes('data-m28-reading'),!!b.saved,row.key+' actual saved reading only');
     if(t.kind==='ruler'){
      assert.match(html,/data-m28-ruler-end/);
      assert.equal((html.match(/data-m28-tick="half"/g)||[]).length,Math.round(t.max-t.min),row.key+' midpoint ticks');
     }
    }else{
     assert.equal(html.includes('data-m28-compare-note'),!!b.saved,row.key+' last comparison only');
     assert.equal((html.match(/data-m28-convert-row=/g)||[]).length,t.rows.length,row.key+' separate quantity comparisons');
     assert.equal((html.match(/data-m28-convert-state="empty"/g)||[]).length,b.saved?0:t.rows.length,row.key+' no premature answer bar');
    }
    return html;
   };
   assert.ok(M.valid(t,m));render();
   for(const s of M.solveSteps(t)){apply(t,m,s);render();}
   assert.deepEqual(m,M.example(t),row.key+' original replay');
   const restored=JSON.parse(JSON.stringify(m));
   assert.ok(M.valid(t,restored)&&M.inspect(t,restored).correct,row.key+' original grader');
   contracts.push({...row,originalGrade:true,readOnlyRender:true,realBrowserControls:false});
  }
  console.log('TEACHING_TOOL_MEASUREMENT_CONTRACT '+JSON.stringify({checkoutSha:sha,total:rows.length,core:core.length}));
  browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const {width,height}=STANDARD_DESKTOP_VIEWPORT;
  const ctx=await newDesktopContext(browser,{reducedMotion:'reduce',serviceWorkers:'allow'});
  ctx.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(base))remote.push(r.url())});
  const page=await ctx.newPage();page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(base+'learn.html#readscales');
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

  for(const row of core){
   const id=row.sessionId,index=row.index,t=taskOf(row),scale=t.type==='x-m28-scale',label=width+'x'+height+'-measurement-'+id+'-'+index;
   const finalPosition=index===TASKS[id].length-1,startIndex=finalPosition?0:index;
   await page.evaluate(async({id,index})=>{
    const [{KEY,fresh},{freshLesson},{ensureB39Ready}]=await Promise.all([import('./exploration-core.js'),import('./learning/state.js'),import('./learning/phase4/async-batches.js')]);
    await ensureB39Ready();const state=fresh(),lesson=freshLesson(id);lesson.index=index;lesson.view='task';state.lessons[id]=lesson;localStorage.setItem(KEY,JSON.stringify(state));
   },{id,index:startIndex});
   await page.goto(base+'learn.html#'+id);await page.reload();await wait({sessionId:id,index:startIndex});
   for(let earlier=startIndex;earlier<index;earlier++){
    const prior=TASKS[id][earlier];assert.ok(types.has(prior.type));await steps(M.solveSteps(prior));await submit();
    const attempts=(await saved(id)).cases[earlier].attempts;
    check(attempts.length===1&&M.inspect(prior,attempts[0].value).correct,label+' real prerequisite '+earlier);
    await next();await wait({sessionId:id,index:earlier+1});
   }
   check(!((await saved(id)).cases[index]?.attempts||[]).length,label+' no seeded attempts');
   const shot=name=>page.screenshot({path:path.join(out,label+'-'+name+'.png'),fullPage:true});
   const note=page.locator(scale?'[data-m28-reading]':'[data-m28-compare-note]');
   assert.equal(await note.count(),0,label+' no premature saved display');await shot('initial');
   const ss=M.solveSteps(t),fieldKey=scale?'measure':'values.0',answer=ss.find(s=>s.field===fieldKey).value;
   const wrong=String(scale?Number(answer)+1:index%2===0?-Number(answer):Number(answer)*2);
   assert.notEqual(wrong,answer);
   await steps(ss.map(s=>s.field===fieldKey?{...s,value:wrong}:s));
   assert.equal(await note.count(),1,label+' actual saved display');
   const firstRow=page.locator('[data-m28-convert-row="0"]');
   if(scale)assert.ok((await note.textContent()).includes(wrong),label+' displayed recorded value');
   else assert.equal(await firstRow.getAttribute('data-m28-convert-state'),index%2===0?'negative':'overflow',label+' wrong comparison geometry');
   await submit();const attempts=(await saved(id)).cases[index].attempts;
   check(attempts.length===1&&!M.inspect(t,attempts[0].value).correct,label+' real wrong Check');
   await shot('wrong');
   await field(fieldKey,answer);
   if(scale)assert.ok((await note.textContent()).includes(wrong),label+' editing not recording');
   else assert.equal(await firstRow.getAttribute('data-m28-convert-state'),index%2===0?'negative':'overflow',label+' editing not comparing');
   await action(scale?'m28-record':'m28-convert');
   if(scale)assert.ok((await note.textContent()).includes(answer),label+' corrected recorded reading');
   else{assert.equal(await firstRow.getAttribute('data-m28-convert-state'),'visible');assert.equal(Number(await firstRow.locator('[data-m28-convert-bar]').getAttribute('width')),320,label+' equal physical quantity');}
   await submit();const done=await saved(id),record=done.cases[index].attempts;
   check(record.length===2&&M.inspect(t,record[1].value).correct,label+' original grader accepts correction');
   assert.deepEqual(record[0],attempts[0],label+' previous wrong record kept');
   assert.ok(M.valid(t,done.models[index]));await shot('correct');
   await page.reload();await wait(row);
   const restored=await saved(id);assert.deepEqual(restored.models[index],done.models[index]);assert.deepEqual(restored.cases[index].attempts,record);
   assert.equal(await note.count(),1,label+' saved display restored');
   if(finalPosition)check((await page.evaluate(()=>mathLesson.snapshot())).summary.completed,label+' group actually complete');
   await next();await page.waitForFunction(({id,index,view})=>{const s=window.mathLesson?.snapshot();return s?.id===id&&s.index===index&&s.view===view;},{id,index:finalPosition?index:index+1,view:finalPosition?'summary':'task'});
   observations.push({...row,attempts:record,model:done.models[index],realBrowserControls:true,next:await page.evaluate(()=>mathLesson.snapshot())});
   console.log('TEACHING_TOOL_MEASUREMENT_CASE '+label+' passed');
  }
  assert.equal(observations.length,11);assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
  await ctx.close();
 }catch(e){errors.push(String(e.stack||e));throw e;}
 finally{
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checkoutSha:sha,contracts,observations,checks,errors,remote,manualVerified:false,childTrial:false,seededCorrectWork:false},null,2)+'\n');
  if(browser)await browser.close();
 }
})().catch(e=>{console.error(e.stack||e);process.exitCode=1});
