// #508: browser contract after removal of the optional five-step orientation.
// The legacy metadata is a synthetic V2 compatibility fixture, not an old browser capture.
// Ordinary task and spatial interaction tests remain separate.
const assert=require('node:assert/strict'),path=require('node:path');
const {newDesktopContext}=require('./standard-desktop-viewport.cjs');
const retired='#guide-panel,#guide-cues,[data-action^="guide-"],.guide-entry';
const snapshot=page=>page.evaluate(()=>mathSpace.snapshot());
const readState=page=>page.evaluate(async()=>JSON.parse((await import('./storage.js')).readStored('math-explorer-v2')));
const ready=(page,layout)=>page.waitForFunction(v=>window.mathSpace?.snapshot().networkVersion===v&&mathSpace.snapshot().visibleNodes.length===(v===53?537:587)&&document.querySelector('#space-app.ready'),layout);
async function noGuide(page,check,layout){
 check(await page.locator(retired).count()===0,'V'+layout+' has no retired guide entry, panel, cues or actions');
 const s=await snapshot(page);
 check(s.guide===null&&!s.guideSuspended&&!await page.locator('body').evaluate(e=>e.classList.contains('guide-mode')),'V'+layout+' does not restore retired guide state');
 check(await page.locator('#network-guide').isVisible(),'V'+layout+' retains observation tools');
 if(layout===55){
  check(!await page.locator('.tool-rail').isVisible()&&await page.locator('#v55-view-menu summary').isVisible()&&s.zoomEnabled,'V55 hides the old rail, retains native camera gestures and exposes recovery');
 }else check(await page.locator('.tool-rail [data-action="zoom"]').first().isVisible(),'V'+layout+' retains historical camera tools');
}
async function checkGuideRetirement(browser,{base,out,check,errors,layouts=[55],detailed=true}){
 for(const layout of layouts){
  const context=await newDesktopContext(browser,{reducedMotion:'reduce'});
  const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));
  try{
   const url=new URL(base);url.searchParams.set('world','network');url.searchParams.set('layout',String(layout));url.hash='#atlas';
   await page.goto(url.href);await ready(page,layout);
   const original=await snapshot(page),positions=JSON.stringify(original.positions);
   await noGuide(page,check,layout);
   if(layout!==53){
    const options=page.locator('#network-guide .cylinder-extra-tools');
    check(await options.locator(':scope > summary').isVisible()&&!await options.evaluate(el=>el.open),'V'+layout+' native view options remain available and collapsed');
    await options.locator(':scope > summary').click();await noGuide(page,check,layout);
    await options.locator(':scope > summary').click();
   }
   if(detailed&&layout===55){
    const fixture=await page.evaluate(async()=>{
     const Core=await import('./exploration-core.js'),Daily=await import('./learning/daily.js'),Learning=await import('./learning/state.js'),Bridge=await import('./learning/bridges.js');
     const atlas=await(await fetch('./data/atlas.json')).json(),at='2026-12-04T10:00:00.000Z';
     const state=Core.fresh(),nodeId=Bridge.sessionMeta('decimal').topicId,record=Learning.freshLesson('decimal');
     Learning.modelForLesson(record);Learning.addLessonNote(record,'retirement fixture: retained note');record.draft='retirement fixture: unfinished thought';
     state.lessons.decimal=record;state.visited[nodeId]=at;state.bookmarks.push(nodeId);
     const world={position:[100,100,2200],target:[0,0,0],selected:'node:'+nodeId,layout:'network',networkVersion:53,networkView:'oblique',cameraZoom:1,edgeDisplay:'outline'};
     const question=Daily.addQuestion(state,'retirement fixture: why are the decimals different?',{nodeId,world,scene:Daily.captureSession(record)},at);
     const done=Daily.addQuestion(state,'retirement fixture: completed question',{nodeId,world:structuredClone(world)},at);
     Daily.questionAction(state,done.id,'finish','2026-12-04T10:02:00.000Z');
     Daily.rememberSession(state,'decimal',null,at);
     const clean=Core.validate(state,atlas),legacy=structuredClone(clean);
     legacy.daily.guide={id:'structure-v1',step:3,active:true,updatedAt:at};
     legacy.daily.questions.find(q=>q.id===question.id).world.guideStep=3;
     localStorage.setItem(Core.KEY,JSON.stringify(legacy));
     return {legacy,expected:Core.validate(Core.merge(clean,clean),atlas),questionId:question.id,nodeId,doneId:done.id};
    });
    url.hash='#space';await page.goto(url.href);await page.reload();await ready(page,55);
    await noGuide(page,check,55);
    const s=await snapshot(page);
    check(!s.journeyOpen&&!s.selected&&JSON.stringify(s.positions)===positions,'old active guide does not launch a lesson or move source coordinates; pending question remains available');
    check(s.questionMarkers.includes(fixture.nodeId),'legacy question still has its normal map marker');
    const payload={name:'legacy-v2-guide-fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({app:'math-explorer',version:2,exportedAt:'2026-12-04T10:00:00.000Z',state:fixture.legacy}))};
    for(let i=0;i<2;i++){
     await page.locator('#import-file').setInputFiles(payload);
     await page.waitForFunction(()=>document.querySelector('#import-file').value===''&&document.querySelector('#toast').textContent.includes('备份已合并'));
     const saved=await readState(page);assert.deepEqual(saved,fixture.expected);
     check(!Object.hasOwn(saved.daily,'guide')&&saved.daily.questions.every(q=>!q.world||!Object.hasOwn(q.world,'guideStep')),'real file import '+(i+1)+' removes only retired guide metadata, preserving all ordinary records');
    }
    await page.reload();await ready(page,55);await noGuide(page,check,55);
    assert.deepEqual(await readState(page),fixture.expected);
    await page.locator('.save-status [data-action="questions"]').click();
    const questions=page.locator('#questions-popover');
    check(await questions.getByText('retirement fixture: why are the decimals different?',{exact:true}).isVisible(),'old question text remains visible in the actual questions UI');
    await questions.locator('[data-action="resume-question"][data-id="'+fixture.questionId+'"]').click();
    await page.waitForFunction(()=>window.mathSpace?.snapshot().journeyOpen&&document.querySelector('#journey-frame').contentWindow.mathLesson?.snapshot()?.id==='decimal');
    const resumed=await readState(page);
    const restored=resumed.daily.questions.find(q=>q.id===fixture.questionId),done=resumed.daily.questions.find(q=>q.id===fixture.doneId);
    check(restored.events.at(-1)?.kind==='resume'&&done.events.at(-1)?.kind==='finish'&&resumed.lessons.decimal.draft===fixture.expected.lessons.decimal.draft,'actual question resume restores the original draft and retains other question history');
    check(!Object.hasOwn(resumed.daily,'guide')&&!Object.hasOwn(restored.world,'guideStep'),'resuming an old question cannot recreate guide metadata');
    await page.locator('#workbench-later').click();
    await page.waitForFunction(()=>mathSpace.snapshot().journeySuspended);
    await page.locator('[data-action="nav-learn"]').click();
    await page.waitForFunction(()=>!mathSpace.snapshot().journeySuspended&&document.querySelector('#journey-frame').contentWindow.mathLesson?.snapshot()?.id==='decimal');
    check((await snapshot(page)).guide===null,'parked lesson resumes normally without retired guidance');
    await page.locator('[data-action="close-journey"]:visible').click();
    await page.waitForFunction(()=>!mathSpace.snapshot().journeyOpen);
    await noGuide(page,check,55);
   }else{
    const key='node:mt_TqDq6jyOmL';
    await page.locator('[data-action="search"]').click();
    await page.locator('#search-input').fill(key.slice(5));
    await page.locator('#search-results [data-key="'+key+'"]').click();
    await page.waitForFunction(key=>mathSpace.snapshot().selected===key,key);
    check(await page.locator('#focus-card').isVisible()&&JSON.stringify((await snapshot(page)).positions)===positions,'V'+layout+' ordinary knowledge selection remains accessible on unchanged coordinates');
    check(await page.locator(retired).count()===0,'ordinary selection cannot restore retired controls');
   }
   await page.screenshot({path:path.join(out,'guide-retirement-v'+layout+'.png')});
  }catch(error){
   console.error('GUIDE_RETIREMENT_FAILURE V'+layout+' '+JSON.stringify(await page.evaluate(()=>({url:location.href,snapshot:{selected:window.mathSpace?.snapshot().selected,journeyOpen:window.mathSpace?.snapshot().journeyOpen,guide:window.mathSpace?.snapshot().guide},toast:document.querySelector('#toast')?.textContent,warning:document.querySelector('#storage-warning')?.textContent})).catch(()=>null)));
   await page.screenshot({path:path.join(out,'guide-retirement-v'+layout+'-failure.png')}).catch(()=>{});throw error;
  }finally{await context.close();}
 }
}
module.exports={checkGuideRetirement};
