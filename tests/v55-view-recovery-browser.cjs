// V55 astrolabe and recovery: real Chromium interactions, isolated learner profile.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.MATH_PLAYWRIGHT_MODULE||'playwright');
const {newDesktopContext}=require('./helpers/standard-desktop-viewport.cjs');
const base=process.env.MATH_BASE_URL||'http://127.0.0.1:43827';
const out=path.resolve(__dirname,'../verification/v55-astrolabe');
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({headless:true,executablePath:process.env.MATH_BROWSER_EXECUTABLE,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const context=await newDesktopContext(browser,{reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(String(error)));
  const ready=()=>page.waitForFunction(()=>window.mathSpace?.snapshot().rendered&&document.querySelector('#space-app').classList.contains('ready'));
  const snap=()=>page.evaluate(()=>mathSpace.snapshot());
  const bezel=()=>page.evaluate(()=>mathSpace.cylinder().presentation.astrolabe);
  const paint=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const shot=name=>page.screenshot({path:path.join(out,name+'.png')});
  await page.goto(base+'/index.html?world=network&layout=55#atlas');await ready();await paint();
  assert.equal(await page.locator('.tool-rail').isVisible(),false);
  for(const action of ['overview','back','search','menu'])assert.ok(await page.locator('.top-tools [data-action="'+action+'"]').isVisible(),action);
  assert.equal(await page.locator('.space-label.theme').count(),0);
  const initial=await snap(),dims=await bezel();
  assert.equal(dims.sectors.length,5);assert.ok(Math.abs(dims.tiltDeg-15)<1e-8);
  assert.ok(dims.sectors.every(s=>s.floorOpacity===0));
  const arrow=page.locator('#v55-view-menu summary'),overview=page.locator('.top-tools [data-action="overview"]');
  await arrow.click();
  assert.ok(await page.locator('[data-action="reset-view"]').isVisible());
  await page.locator('#v55-view-menu [data-action="cylinder-origin"]').click();
  await page.locator('#cylinder-entry-nav').waitFor({state:'visible'});
  await overview.click();
  await page.locator('#cylinder-entry-nav').waitFor({state:'hidden'});
  await page.waitForFunction(()=>!mathSpace.motion().tween);
  const legend=page.locator('#network-legend [data-action="network-theme"]').first(),theme=await legend.getAttribute('data-id');
  await legend.hover();
  await page.waitForFunction(id=>mathSpace.cylinder().presentation.astrolabe.sectors.some(s=>s.themeId===id&&s.floorOpacity===.13&&s.arcOpacity===.95),theme);
  await shot('domain-hover');
  await legend.click();await page.mouse.move(8,8);
  await page.waitForFunction(id=>mathSpace.cylinder().presentation.astrolabe.sectors.some(s=>s.themeId===id&&s.floorOpacity===.13),theme);
  const focus=await bezel();
  assert.ok(focus.sectors.filter(s=>s.themeId!==theme).every(s=>s.arcOpacity<=.44*.12+1e-8&&s.floorOpacity===0));
  await shot('domain-selected');
  await overview.click();
  await page.waitForFunction(()=>mathSpace.cylinder().presentation.astrolabe.sectors.every(s=>s.floorOpacity===0)&&!mathSpace.motion().tween);
  // Real drag input: twelve 30-degree azimuth increments at each standard
  // elevation, inspecting the selected material and UV transform, not just
  // the requested direction. Archive four quarter-turns per elevation.
  const options=page.locator('.cylinder-extra-tools'),canvas=page.locator('#space-canvas canvas');
  for(const view of ['oblique','side','top']){
    if(!await options.evaluate(el=>el.open))await options.locator('summary').click();
    await options.locator('[data-action="network-view"][data-view="'+view+'"]').click();
    await page.waitForFunction(()=>!mathSpace.motion().tween);
    if(await options.evaluate(el=>el.open))await options.locator('summary').click();
    await page.mouse.move(8,8);await paint();
    const seen=new Map(dims.sectors.map(s=>[s.themeId,new Set()]));
    const r=await canvas.boundingBox(),dx=r.height/(.65*12);
    const start=await canvas.evaluate((el,dx)=>{
      const r=el.getBoundingClientRect();
      for(let y=r.top+r.height*.30;y<r.top+r.height*.70;y+=35)for(let x=r.left+r.width*.48;x<r.right-dx-90;x+=31)
        if(document.elementFromPoint(x,y)===el)return {x,y};
      return null;
    },dx);
    assert.ok(start,'unobstructed canvas drag start');
    for(let i=0;i<=12;i++){
      await paint();const b=await bezel();
      for(const s of b.sectors){
        assert.equal(s.flipped,s.facing<0);
        assert.equal(s.texture,s.flipped?'back':'front');
        assert.equal(s.uvFlipY,s.flipY);
        assert.ok(s.opacity>=0&&s.opacity<=.94+1e-8);
        seen.get(s.themeId).add(s.texture);
      }
      if(i%3===0)await shot(view+'-'+i);
      if(i<12){
        await page.mouse.move(start.x,start.y);await page.mouse.down();
        await page.mouse.move(start.x+dx,start.y,{steps:4});await page.mouse.up();
      }
    }
    assert.ok([...seen.values()].every(s=>s.size===2),'real '+view+' rotation visits both orientations for all five sectors');
    assert.deepEqual((await snap()).positions,initial.positions);
  }
  // Complete an original task with actual workbench actions. Advance to
  // the next question, park it and use the genuine recovery menu.
  const key='node:mt_Ep7TDFuYUa',search=page.locator('.top-tools [data-action="search"]');
  await search.click();await page.locator('#search-input').fill(key.slice(5));
  await page.locator('#search-results [data-key="'+key+'"]').click();
  await page.waitForFunction(key=>mathSpace.snapshot().selected===key&&mathSpace.snapshot().cylinderLocked,key);
  await page.waitForFunction(()=>mathSpace.cylinder().presentation.astrolabe.sectors.every(s=>s.arcOpacity<=.95*.22&&s.floorOpacity===0));
  await shot('locked');
  await page.locator('#focus-card [data-action="open"][data-id="'+key.slice(5)+'"]:visible').click();
  const work=page.frameLocator('#journey-frame');
  await work.locator('#actions [data-do="check"]').waitFor({timeout:60000});
  const waitStage=stage=>page.waitForFunction(stage=>document.querySelector('#journey-frame').contentDocument?.querySelector('#scene')?.dataset.stage===stage,stage);
  await work.locator('#actions [data-do="check"]').click();await waitStage('revise');
  for(const [row,index] of [[0,1],[1,2],[2,3]])await work.locator('#work [data-do="row-part"][data-row="'+row+'"][data-index="'+index+'"]').click();
  await work.locator('#actions [data-do="check"]').click();await waitStage('passed');
  const completed=await page.evaluate(()=>JSON.parse(localStorage.getItem('math-explorer-v2')).lessons.equivalent.cases[0]);
  assert.equal(completed.attempts.length,2,'real wrong and correct attempts exist');
  await work.locator('#actions [data-do="next"]').click();
  await page.waitForFunction(()=>document.querySelector('#journey-frame').contentWindow.mathLesson.snapshot().index===1);
  await page.locator('#workbench-later').click();
  await page.waitForFunction(()=>mathSpace.snapshot().journeySuspended);
  const prior=await page.evaluate(()=>localStorage.getItem('math-explorer-v2'));
  assert.ok(prior,'learning record must exist before recovery');
  await arrow.click();
  await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),page.locator('[data-action="reset-view"]').click()]);
  await ready();await paint();
  const restored=await snap();
  assert.equal(restored.selected,null);assert.equal(restored.cylinderLocked,false);
  assert.equal(restored.journeyOpen,false);assert.equal(restored.gradeStageFilter,'all');
  assert.equal(restored.networkView,'oblique');assert.equal(restored.counts.nodes,587);
  assert.deepEqual(restored.positions,initial.positions);
  assert.equal(await page.evaluate(()=>localStorage.getItem('math-explorer-v2')),prior,'view recovery must preserve all saved learning records');
  assert.equal(new URL(page.url()).searchParams.has('resetView'),false);
  await shot('reset');
  await page.reload();await ready();
  assert.equal((await snap()).selected,null,'clean view must survive a second reload');
  assert.equal(await page.evaluate(()=>localStorage.getItem('math-explorer-v2')),prior);
  assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({tiltDeg:dims.tiltDeg,sectors:dims.sectors.length,rotations:['oblique','side','top'],completedAttempts:completed.attempts.length,recordsPreserved:true,positionsPreserved:true,errors},null,2));
  console.log('V55_VIEW_RECOVERY_OK');
  await context.close();
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
