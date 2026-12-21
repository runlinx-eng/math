'use strict';
// Current offline path for the two selection-based briefs and the final
// manual one. The archived P081 replay stays byte-for-byte intact.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const {pathToFileURL} = require('node:url');
const {chromium} = require(process.env.MATH_PLAYWRIGHT_MODULE || 'playwright');
const {createOrigin, warmAndStop, capture} = require('./helpers/p9-basic-artifact.cjs');
const {newDesktopContext, STANDARD_DESKTOP_VIEWPORT} = require('./helpers/standard-desktop-viewport.cjs');

const root = path.resolve(__dirname, '..');
const out = path.resolve(path.join(root, 'verification/statistics-summary-offline'));
const entry = name => import(pathToFileURL(path.join(root, name)).href);
const sha = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim();
const checks = [], observations = [], screenshots = [], errors = [];
const ok = (v, l) => { assert.ok(v, l); checks.push(l); };
const ordered = v => Array.isArray(v) ? v.map(ordered) : (v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort((a,b)=>a.localeCompare(b,'en')).map(k=>[k,ordered(v[k])])) : v);

async function openControl(page, sel) {
  let c = page.locator(sel);
  if (await c.count() === 0 && sel.startsWith('#extra-controls ')) c = page.locator(sel.replace('#extra-controls ', '#extra-visual '));
  assert.equal(await c.count(), 1, 'unique: ' + sel);
  for (let i = 0; i < 8 && !(await c.isVisible()); i++) {
    const cl = c.locator('xpath=ancestor::details[not(@open) and not(ancestor::details[not(@open)])]');
    assert.equal(await cl.count(), 1); await cl.locator(':scope > summary').click();
  }
  return c;
}
async function runSteps(page, steps) {
  for (const s of steps) {
    if (s.field) {
      const inp = await openControl(page, '#extra-controls [data-xfield="' + s.field + '"]');
      if (await inp.evaluate(el => el.tagName) === 'SELECT') await inp.selectOption(String(s.value));
      else await inp.fill(String(s.value));
    } else {
      const sel = '#extra-controls [data-x="' + s.action + '"]' +
        (s.data?.index !== undefined ? '[data-index="' + s.data.index + '"]' : '') +
        (s.data?.value !== undefined ? '[data-value="' + s.data.value + '"]' : '');
      await (await openControl(page, sel)).click();
    }
  }
}
async function run() {
  fs.mkdirSync(out, {recursive: true});
  const {P081_SOURCES, replayP081StatBriefEvidence, submittedP081StatBriefEvidence} = await entry('dist/learning/p081-stat-brief-evidence.js');
  const {sessionTaskFor} = await entry('dist/learning/bridges.js');
  const b21 = await entry('dist/learning/phase5/b21-model.js');
  const cases = P081_SOURCES.map(s => ({source: s, id: s.sessionId, index: s.index, context: {sessionId: s.sessionId, index: s.index}, task: sessionTaskFor(s.sessionId, s.index)}));
  const verified = [];
  let origin, browser, learner, restore, page, restorePage, browserVersion = null;
  const proof = (row, snap) => submittedP081StatBriefEvidence(row.task, snap.model, snap.record, row.context);
  async function observe(p, row, stage) {
    const r = await capture(p, out, row.id + '-' + row.index, row, stage);
    observations.push({index: row.index, stage, attempts: r.attempts.length, correct: b21.inspect(row.task, r.model).correct, evidence: Boolean(proof(row, r))});
    return r;
  }
  async function picture(p, n) { await p.screenshot({path: path.join(out, n), fullPage: true}); screenshots.push(n); }
  try {
    origin = await createOrigin(root); browser = await chromium.launch({headless: true}); browserVersion = browser.version();
    learner = await newDesktopContext(browser); restore = await newDesktopContext(browser);
    page = await learner.newPage(); restorePage = await restore.newPage();
    for (const p of [page, restorePage]) {
      p.on('pageerror', err => errors.push(err.message));
      p.on('request', req => { if (!req.url().startsWith(origin.base) && !req.url().startsWith('data:') && !req.url().startsWith('blob:')) errors.push(req.url()); });
    }
    const release = fs.readFileSync(path.join(root, 'dist/sw.js'), 'utf8').match(/const CACHE = '([^']+)'/)[1];
    await page.goto(origin.base + 'v2.html#trail');
    await page.locator('#main [data-do="export"]').first().waitFor();
    await restorePage.goto(origin.base + 'v2.html#trail');
    await restorePage.locator('#main [data-do="import"]').first().waitFor();
    await restorePage.evaluate(async () => Boolean(await navigator.serviceWorker.ready));
    await restorePage.reload();
    await restorePage.waitForFunction(() => !!navigator.serviceWorker.controller);
    await warmAndStop(page, origin, release, ok, 'P081');
    let lastSid = null, cur = 0;
    for (const row of cases) {
      if (row.id !== lastSid) {
        ok((await page.goto(origin.base + 'learn.html#' + row.id))?.fromServiceWorker() === true, row.id + ' offline');
        await page.waitForFunction(() => window.mathLesson);
        const start = page.locator('[data-do="start"]'); if (await start.isVisible()) await start.click();
        lastSid = row.id; cur = 0;
      }
      while (cur < row.index) {
        await runSteps(page, b21.solveSteps(sessionTaskFor(row.id, cur)));
        await page.locator('#actions [data-do="check"]').click();
        await page.locator('#actions [data-do="next"]').click();
        cur++; await page.waitForFunction(i => window.mathLesson?.snapshot()?.index === i, cur);
      }
      const tag = row.id + '-' + row.index;
      ok(createHash('sha256').update(JSON.stringify(ordered(row.task))).digest('hex') === row.source.taskHash, tag + ' hash');
      const choices=row.index<2;
      if(choices){
        const values=row.index===0?{participants:'near',measurement:'timed',pair:'median',reason:'middle',scope:'records',outlier:'4.2'}:
          {pair:'mean','answers.0':'tail',scope:'records'};
        await runSteps(page,Object.entries(values).map(([field,value])=>({field,value})));
      }else{
        await runSteps(page, b21.solveSteps(row.task));
        await (await openControl(page, '#extra-controls [data-xfield="n"]')).fill('999'); await (await openControl(page, '#extra-controls [data-x="b21-report"]')).click();
      }
      await page.locator('#actions [data-do="check"]').click();
      ok(!proof(row, await observe(page, row, 'wrong-check')), tag + ' wrong rejected');
      await picture(page, tag + '-wrong.png');
      if(choices)await runSteps(page,[row.index===0?{field:'participants',value:'local'}:{field:'pair',value:'median'}]);
      else{
       await (await openControl(page, '#extra-controls [data-xfield="n"]')).fill(String(row.task.values.length)); await (await openControl(page, '#extra-controls [data-x="b21-report"]')).click();
      }
      const draft = await observe(page, row, 'corrected-draft');
      ok(Boolean(replayP081StatBriefEvidence(row.task, draft.model, row.context)) === !choices && !proof(row, draft), tag + ' needs Check');
      await page.locator('#actions [data-do="check"]').click();
      const good = await observe(page, row, 'correct-check');
      const accepted = proof(row, good);
      ok(good.attempts.length === 2 && Boolean(accepted), tag + ' verified');
      await picture(page, tag + '-correct.png');
      ok((await page.reload())?.fromServiceWorker() === true, tag + ' reload');
      await page.waitForFunction(i => window.mathLesson?.snapshot()?.index === i, row.index);
      assert.deepEqual(proof(row, await observe(page, row, 'offline-reload')), accepted);
      verified.push({row, good, accepted});
      const next = cases[cases.indexOf(row) + 1];
      if (next && next.id === row.id) {
        await page.locator('#actions [data-do="next"]').click(); cur++;
        await page.waitForFunction(i => window.mathLesson?.snapshot()?.index === i, cur);
      }
    }
    await page.goto(origin.base + 'v2.html#trail');
    await page.locator('#main [data-do="export"]').first().waitFor();
    const saving = page.waitForEvent('download'); await page.locator('#main [data-do="export"]').first().click();
    const bytes = fs.readFileSync(await (await saving).path());
    fs.writeFileSync(path.join(out, 'native-state-v2.json'), bytes);
    const upload = async (buf, name) => {
      const ch = restorePage.waitForEvent('filechooser'); await restorePage.locator('#main [data-do="import"]').first().click();
      await (await ch).setFiles({name, mimeType: 'application/json', buffer: buf});
      await restorePage.waitForFunction(() => document.querySelector('#import-file')?.value === '');
      return restorePage.locator('#toast').innerText();
    };
    ok((await upload(bytes, 'p081.json')).includes('备份已合并'), 'import');
    const rb = await restorePage.evaluate(() => localStorage.getItem('math-explorer-v2'));
    ok((await upload(bytes, 'p081r.json')).includes('备份已合并'), 'repeat');
    ok(await restorePage.evaluate(() => localStorage.getItem('math-explorer-v2')) === rb, 'idempotent');
    ok(!(await upload(Buffer.from('{'), 'bad.json')).includes('备份已合并'), 'corrupt');
    for(const {row,good} of verified){
      const saved=await restorePage.evaluate(async ({id,index})=>{
        const {unpackText}=await import('./storage.js');
        const lesson=JSON.parse(unpackText(localStorage.getItem('math-explorer-v2'))).lessons[id];
        return {model:lesson.models[index],attempts:lesson.cases[index].attempts};
      },{id:row.id,index:row.index});
      assert.deepEqual(saved.model,good.model);
      assert.deepEqual(saved.attempts,good.attempts);
      ok(Boolean(proof(row,{model:saved.model,record:{attempts:saved.attempts}})),row.id+' '+row.index+' imported Check');
    }
    const last = verified.at(-1);
    await restorePage.goto(origin.base + 'learn.html#' + last.row.id);
    await restorePage.waitForFunction(i => window.mathLesson?.snapshot()?.index === i, last.row.index);
    assert.deepEqual(proof(last.row, await observe(restorePage, last.row, 'restored-backup')), last.accepted);
    await page.goto(origin.base + 'learn.html#' + last.row.id);
    await page.waitForFunction(i => window.mathLesson?.snapshot()?.index === i, last.row.index);
    await (await openControl(page, '[data-do="p3-retry"]')).click();
    ok(proof(last.row, await observe(page, last.row, 'retry')) === null, 'retry');
    ok(errors.length === 0, 'no errors');
    console.log('STATISTICS_SUMMARY_OFFLINE_OK ' + JSON.stringify({testedCheckoutSha: sha, chromium: browserVersion, checks: checks.length, captures: observations.length}));
  } finally {
    fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify({schema:'math-statistics-summary-offline/1',testedCheckoutSha:sha,originalControls:true,seededLessonPositionOnly:false,chromium:browserVersion,viewport:STANDARD_DESKTOP_VIEWPORT,sources:P081_SOURCES,checks,observations,screenshots,errors},null,2)+'\n');
    await restore?.close().catch(()=>{}); await learner?.close().catch(()=>{}); await browser?.close().catch(()=>{}); await origin?.close().catch(()=>{});
  }
}
run().catch(e => { console.error(e.stack || e); process.exitCode = 1; });
