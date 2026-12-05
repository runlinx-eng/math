// V55 recovery smoke check. Uses a fresh isolated browser profile, not personal learning data.
const assert=require('node:assert/strict');
const {chromium}=require(process.env.MATH_PLAYWRIGHT_MODULE||'playwright');
const base=process.env.MATH_BASE_URL||'http://127.0.0.1:43827';
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const ready=()=>page.waitForFunction(()=>window.mathSpace?.snapshot().rendered&&document.querySelector('#space-app').classList.contains('ready'));
  const snap=()=>page.evaluate(()=>mathSpace.snapshot());
  await page.goto(base+'/index.html?world=network&layout=55#atlas');await ready();
  assert.equal(await page.locator('.tool-rail').isVisible(),false);
  for(const action of ['overview','back','search','menu'])assert.ok(await page.locator('.top-tools [data-action="'+action+'"]').isVisible(),action);
  const arrow=page.locator('#v55-view-menu summary');
  await arrow.click();
  assert.ok(await page.locator('[data-action="reset-view"]').isVisible());
  await page.locator('#v55-view-menu [data-action="cylinder-origin"]').click();
  await page.locator('#cylinder-entry-nav').waitFor({state:'visible'});
  await page.locator('.top-tools [data-action="overview"]').click();
  await page.locator('#cylinder-entry-nav').waitFor({state:'hidden'});
  const key=await page.evaluate(()=>mathSpace.snapshot().positions.find(o=>o.key.startsWith('node:')).key);
  await page.locator('.top-tools [data-action="search"]').click();
  await page.locator('#search-input').fill(key.slice(5));
  await page.locator('#search-results [data-key="'+key+'"]').click();
  await page.waitForFunction(key=>mathSpace.snapshot().selected===key,key);
  const prior=await page.evaluate(()=>localStorage.getItem('math-explorer-v2'));
  assert.ok(prior,'learning record must exist before recovery');
  await arrow.click();
  await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),page.locator('[data-action="reset-view"]').click()]);
  await ready();
  const restored=await snap();
  assert.equal(restored.selected,null);assert.equal(restored.cylinderLocked,false);
  assert.equal(restored.journeyOpen,false);assert.equal(restored.gradeStageFilter,'all');
  assert.equal(restored.networkView,'oblique');assert.equal(restored.counts.nodes,587);
  assert.equal(await page.evaluate(()=>localStorage.getItem('math-explorer-v2')),prior,'view recovery must not change persisted learning records');
  assert.equal(new URL(page.url()).searchParams.has('resetView'),false);
  await page.reload();await ready();
  assert.equal((await snap()).selected,null,'clean view must survive a second reload');
  console.log('V55_VIEW_RECOVERY_OK');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
