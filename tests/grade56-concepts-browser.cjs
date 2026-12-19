'use strict';
// Exercise current, admitted lessons separately from the immutable #341 candidate archive.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require(process.env.MATH_PLAYWRIGHT_MODULE || 'playwright');
const {newDesktopContext} = require('./helpers/standard-desktop-viewport.cjs');
const {createOrigin, warmAndStop, capture} = require('./helpers/p9-basic-artifact.cjs');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'verification/grade56-concepts');

async function checkCards(page, base) {
  const cards = [
    ['mt_0u4KLbvBa1', /能被2整除的整数是偶数，不能被2整除的整数是奇数/, /0能被2整除，是偶数/],
    ['mt_y1XCVsIelg', /恰好有两个不同正因数.*质数.*不同正因数超过两个.*合数/, /1既不是素数也不是合数/],
    ['mt_hR2Y7NhMSY', /对称轴上的点不动.*轴外.*垂直.*距离相等/, /不在同一行.*不能重合/]
  ];
  for (const [id, definition, example] of cards) {
    await page.goto(base + '?layout=55#space/node/' + id);
    await page.waitForFunction(id => window.mathSpace?.relativeNavigation()?.selection?.id === id, id);
    const card = page.locator('#focus-card');
    const more = card.locator('#cylinder-node-details:not([open]) > summary');
    if (await more.count()) await more.click();
    const text = card.locator('.concept-definition');
    await text.waitFor({state:'visible'});
    assert.match(await text.innerText(), definition, id);
    await card.locator('.concept-alternatives > summary').click();
    const examples = card.locator('.concept-mode').filter({hasText:'举例与反例'});
    await examples.locator('summary').click();
    assert.match(await examples.innerText(), example, id);
    console.log('CARD_OK', id, await text.innerText());
  }
}

async function checkFolds(page, restore, base) {
  const {sessionTaskFor} = await import('../dist/learning/bridges.js');
  const {P101_SOURCES, submittedP101AxisMirrorEvidence: proof, replayP101AxisMirrorEvidence: replay} =
    await import('../dist/learning/p101-axis-mirror-evidence.js');
  const {inspect} = await import('../dist/learning/phase5/b24-model.js');
  const id = 'mirrorfold', lesson = base + 'learn.html#' + id;
  const feedback = page.locator('#thinking-feedback');
  const saved = [];
  const read = (tab, index, stage) => capture(tab, out, id + '-' + index, {id,index}, stage);
  const wait = (tab, index) => tab.waitForFunction(i => {
    const snap = window.mathLesson?.snapshot();
    return snap?.id === 'mirrorfold' && snap.index === i;
  }, index);
  async function control(selector) {
    const el = page.locator(selector);
    await el.waitFor({state:'attached'});
    const closed = el.locator('xpath=ancestor::details[not(@open) and not(ancestor::details[not(@open)])]');
    for (let depth = 0; depth < 8 && await closed.count(); depth++) {
      await closed.locator(':scope > summary').click();
    }
    await el.waitFor({state:'visible'});
    return el;
  }
  const click = async selector => (await control(selector)).click();
  const act = name => click('#extra-controls [data-x="p24-' + name + '"]');
  const field = async (key, value, select = false) => {
    const el = await control('#extra-controls [data-xfield="' + key + '"]');
    if (select) await el.selectOption(String(value));
    else await el.fill(String(value));
    assert.equal(await el.inputValue(), String(value));
  };
  const plot = async (x, y) => { await field('x', x); await field('y', y); await act('plot'); };
  const submit = () => click('#actions [data-do="check"]');
  assert.equal(P101_SOURCES.length, 3);
  assert.ok((await page.goto(lesson))?.fromServiceWorker());
  await wait(page, 0);
  if (await page.locator('[data-do="start"]').isVisible()) await click('[data-do="start"]');
  for (const {index, sessionId, nodeId} of P101_SOURCES) {
    assert.equal(sessionId, id);
    assert.equal(nodeId, 'mt_hR2Y7NhMSY');
    if (index) await click('#actions [data-do="next"]');
    await wait(page, index);
    const context = {sessionId,index}, task = sessionTaskFor(id,index);
    const targets = task.half.filter(([x]) => x !== 0).map(([x,y]) => [-x,y]);
    const fixed = task.half.filter(([x]) => x === 0).map(p => '(' + p.join(',') + ')');
    assert.equal(fixed.length, 2);
    const [x,y] = targets[1];
    await plot(...targets[0]);
    await plot(x,y+1);
    await act('fold');
    for (const [i,q] of task.questions.entries()) await field('answers.' + i, q.value, !!q.options);
    await submit();
    const wrong = await read(page,index,'wrong');
    assert.equal(wrong.attempts.length, 1);
    assert.ok(wrong.model.board.folded && !inspect(task,wrong.attempts[0].value).correct);
    assert.ok(!proof(task,wrong.model,wrong.record,context));
    assert.equal(await feedback.count(), 0);
    const hint = page.locator('#check-feedback');
    assert.ok(await hint.isVisible());
    assert.match(await hint.innerText(), /镜线上的点不用再放.*镜线外.*垂直/);
    await act('undo');
    const [xmin,xmax,ymin] = task.domain;
    const dot = x - xmin + (y - ymin) * (xmax - xmin + 1);
    await click('#extra-visual [data-x="p24-dot"][data-index="' + dot + '"]');
    const moved = await read(page,index,'revised');
    assert.deepEqual(moved.model.board.placed, targets);
    assert.ok(!moved.model.board.folded && !replay(task,moved.model,context));
    await act('fold');
    const draft = await read(page,index,'draft');
    assert.ok(replay(task,draft.model,context)?.fold.matched && !proof(task,draft.model,draft.record,context));
    await submit();
    const good = await read(page,index,'correct');
    assert.equal(good.attempts.length, 2);
    assert.deepEqual(good.attempts[0], wrong.attempts[0]);
    assert.ok(inspect(task,good.attempts[1].value).correct);
    const accepted = proof(task,good.model,good.record,context);
    assert.ok(accepted?.fold.matched);
    assert.deepEqual(accepted.placed, targets);
    assert.equal(accepted.mappings.filter(m => m.fixed).length, 2);
    assert.ok(accepted.mappings.every(({original:[a,b],image:[c,d]}) => a+c === 0 && b === d));
    assert.ok((await feedback.textContent()).includes('轴上的 ' + fixed.join('、') + ' 保持原位'));
    assert.ok((await page.reload())?.fromServiceWorker());
    await wait(page,index);
    const verify = snap => {
      assert.deepEqual(snap.model, good.model);
      assert.deepEqual(snap.record, good.record);
      assert.deepEqual(proof(task,snap.model,snap.record,context), accepted);
    };
    verify(await read(page,index,'reloaded'));
    saved.push({index,verify});
    console.log('FOLD_OK', index, fixed, targets);
  }
  await page.goto(base + 'v2.html#trail');
  const download = page.waitForEvent('download');
  await page.locator('#main [data-do="export"]').first().click();
  const bytes = fs.readFileSync(await (await download).path());
  const backup = JSON.parse(bytes);
  assert.ok(backup.app === 'math-explorer' && backup.version === 2);
  const upload = async buffer => {
    const chooser = restore.waitForEvent('filechooser');
    await restore.locator('#main [data-do="import"]').first().click();
    await (await chooser).setFiles({name:'fold.json',mimeType:'application/json',buffer});
    await restore.waitForFunction(() => document.querySelector('#import-file')?.value === '');
    return restore.locator('#toast').innerText();
  };
  const stored = () => restore.evaluate(() => localStorage.getItem('math-explorer-v2'));
  assert.match(await upload(bytes), /备份已合并/);
  const restored = await stored();
  assert.match(await upload(bytes), /备份已合并/);
  assert.equal(await stored(), restored);
  assert.doesNotMatch(await upload(Buffer.from('{')), /备份已合并/);
  assert.equal(await stored(), restored);
  await restore.goto(lesson);
  await wait(restore,2);
  for (const {index,verify} of saved) verify(await read(restore,index,'restored'));
  await page.goto(lesson);
  await wait(page,2);
  await click('[data-do="p3-retry"]');
  const retry = await read(page,2,'retry');
  assert.equal(retry.model.history.length, 0);
  assert.equal(retry.attempts.length, 2);
  assert.equal(proof(sessionTaskFor(id,2),retry.model,retry.record,{sessionId:id,index:2}), null);
}

async function run() {
  fs.mkdirSync(out,{recursive:true});
  const browser = await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader'],
    ...(process.env.MATH_CHROMIUM_EXECUTABLE ? {executablePath:process.env.MATH_CHROMIUM_EXECUTABLE} : {})});
  const origin = await createOrigin(root), errors = [];
  async function tab() {
    const context = await newDesktopContext(browser,{reducedMotion:'reduce',acceptDownloads:true});
    context.on('request',r => { if (/^https?:/.test(r.url()) && !r.url().startsWith(origin.base)) errors.push(r.url()); });
    const page = await context.newPage();
    page.on('pageerror',e => errors.push(String(e)));
    return page;
  }
  try {
    const cards = await tab();
    await checkCards(cards,origin.base);
    await cards.context().close();
    const page = await tab(), restore = await tab();
    await restore.goto(origin.base + 'v2.html#trail');
    await restore.locator('#main [data-do="import"]').first().waitFor();
    await restore.evaluate(async () => Boolean(await navigator.serviceWorker.ready));
    await restore.reload();
    await restore.waitForFunction(() => !!navigator.serviceWorker.controller);
    const release = fs.readFileSync(path.join(root,'dist/sw.js'),'utf8').match(/const CACHE = '([^']+)'/)[1];
    await warmAndStop(page,origin,release,assert.ok,'mirrorfold');
    await checkFolds(page,restore,origin.base);
    assert.deepEqual(errors, []);
    console.log('GRADE56_CONCEPTS_OK', browser.version(), '3 cards, 3 offline folds, backup, restore, retry');
  } finally {
    await browser.close();
    await origin.close();
  }
}
run().catch(e => { console.error(e.stack); process.exitCode = 1; });
