'use strict';
const assert=require('node:assert/strict');
const {readFile}=require('node:fs/promises');
const {chromium}=require(process.env.MATH_PLAYWRIGHT_MODULE||'playwright');
const {newDesktopContext}=require('./helpers/standard-desktop-viewport.cjs');

const base='http://127.0.0.1:43827/?layout=55#space/node/mt_9Y96vxG_LH';
const backup=p=>p.locator('dialog.g56-backup[open]');
const control=(p,key)=>backup(p).locator('[data-backup="'+key+'"]');
const practice=p=>p.locator('dialog.g56:not(.g56-backup)[open]');
const history=p=>p.evaluate(()=>localStorage.getItem('math-grade56-practice-v1'));
const original=p=>p.evaluate(()=>Object.keys(localStorage).filter(k=>k==='math-explorer-v2'||
  k==='math-explorer-v2-before-import'||k.startsWith('math-explorer-feedback-v1:')).sort().map(k=>[k,localStorage.getItem(k)]));
const menu=async p=>{
  if(await p.locator('#menu-popover').isHidden())await p.locator('[data-action="menu"]').click();
};
async function fromMenu(p){
  await menu(p);
  await p.locator('#menu-popover [data-action="practice-backup"]').click();
  await backup(p).waitFor();
}
async function open(p){
  await p.goto(base,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.mathSpace?.relativeNavigation()?.selection?.id==='mt_9Y96vxG_LH');
  await p.locator('#focus-card [data-action="grade56-practice"][data-topic="fraction"]').waitFor();
}
async function launch(p){
  await p.locator('#focus-card [data-action="grade56-practice"][data-topic="fraction"]').click();
  await practice(p).waitFor();
}
async function choose(p,path){
  const picked=p.waitForEvent('filechooser');
  await control(p,'choose').click();
  await (await picked).setFiles(path);
}
async function waitMessage(p,pattern){
  await control(p,'status').filter({hasText:pattern}).waitFor({state:'visible'});
}
const json=text=>({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(text)});
async function run(){
  const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const errors=[];
  try{
    async function makePage(context){
      const p=await context.newPage();
      p.on('pageerror',e=>errors.push(String(e)));
      await open(p);
      return p;
    }
    const settings={reducedMotion:'reduce',acceptDownloads:true};
    const first=await newDesktopContext(browser,settings);
    const p=await makePage(first),before=await original(p);
    await launch(p);
    const w=practice(p);
    async function answer(values,state){
      for(const [j,x] of values.entries())await w.locator('[data-answer="'+j+'"]').fill(x);
      await w.locator('button[type="submit"]').click();
      assert.equal(await w.locator('.g56-feedback').getAttribute('data-state'),state);
    }
    await answer(['3','1/8','1/8'],'revise');
    await w.locator('[data-practice="hint"]').click();
    await answer(['3','1/8','1/2'],'correct');
    await w.locator('[data-practice="transfer"]').click();
    await answer(['2','1/12','2/9'],'correct');
    await w.locator('summary').click();
    await w.locator('[data-practice="backup"]').click();
    await backup(p).waitFor();
    const raw=await history(p),events=JSON.parse(raw);
    assert.deepEqual(events.map(r=>r.kind),['open','check','hint','check','open','check']);
    const downloaded=p.waitForEvent('download');
    await control(p,'export').click();
    const download=await downloaded,path=await download.path(),text=await readFile(path,'utf8');
    assert.match(download.suggestedFilename(),/补充练习.*\.json$/);
    const file=JSON.parse(text);
    assert.deepEqual(file.events,events);
    assert.ok(!text.includes('math-explorer-v2'));
    await p.keyboard.press('Escape');
    await backup(p).waitFor({state:'detached'});
    assert.equal(await w.locator('[data-answer="2"]').inputValue(),'2/9');
    assert.equal(await history(p),raw);
    assert.deepEqual(await original(p),before);
    console.log('BACKUP_DOWNLOAD_OK',events.length);

    const fresh=await newDesktopContext(browser,settings),q=await makePage(fresh);
    await menu(q);
    await q.locator('[data-feedback-open="map"]').click();
    await q.locator('#math-feedback-description').fill('合成反馈，不能写入补充练习');
    await q.locator('[data-feedback-save]').click();
    await q.locator('#math-feedback-status').filter({hasText:'已保存在本机'}).waitFor();
    await q.locator('[data-feedback-close]').click();
    const preserved=await original(q);
    assert.ok(preserved.some(([k])=>k.startsWith('math-explorer-feedback-v1:')));
    assert.ok(preserved.some(([k])=>k==='math-explorer-v2'));
    await q.waitForFunction(async()=>!!navigator.serviceWorker.controller&&!!(await caches.match('./grade56-backup.js'))&&
      !!(await caches.match('./grade56-backup-dialog.js')),null,{timeout:90000});
    await fresh.setOffline(true);
    await fromMenu(q);
    assert.ok(await control(q,'export').isDisabled());
    assert.equal(await history(q),null);
    await choose(q,path);
    await control(q,'preview').waitFor();
    assert.match(await control(q,'delta').innerText(),/新增 6 条/);
    assert.equal(await history(q),null);
    await control(q,'cancel').click();
    assert.equal(await history(q),null);
    assert.ok(await control(q,'confirm').isHidden());
    await choose(q,path);
    await control(q,'confirm').click();
    await waitMessage(q,/已合并/);
    assert.equal(await history(q),raw);
    assert.deepEqual(await original(q),preserved);
    assert.ok(await control(q,'export').isEnabled());
    await choose(q,path);
    await waitMessage(q,/无需重复导入/);
    assert.equal(await history(q),raw);
    const damaged=structuredClone(file);
    damaged.events[1].answers[0]='9';
    for(const [input,message] of [[JSON.stringify(damaged),/校验失败/],['{',/无法读取/],
      [JSON.stringify({app:'math-explorer',version:2,state:{}}),/请选择五六年级/]]){
      await choose(q,json(input));
      await waitMessage(q,message);
      assert.ok(await control(q,'confirm').isHidden());
      assert.equal(await history(q),raw);
    }
    await control(q,'close').click();
    await q.reload({waitUntil:'domcontentloaded'});
    await q.waitForFunction(()=>!!window.mathSpace);
    assert.equal(await history(q),raw);
    assert.deepEqual(await original(q),preserved);
    await launch(q);
    await practice(q).locator('summary').click();
    const summary=await practice(q).locator('[data-summary]').innerText();
    for(const phrase of ['首次未通过','首次检查后用过提示或演示','最近一次填对','首次填对'])assert.ok(summary.includes(phrase),summary);
    console.log('BACKUP_OFFLINE_RESTORE_OK',events.length);

    // Two tabs share a fresh profile. A check performed after preview must win.
    const shared=await newDesktopContext(browser,settings);
    const left=await makePage(shared),right=await makePage(shared);
    await fromMenu(left);
    await choose(left,path);
    await control(left,'preview').waitFor();
    await launch(right);
    const changed=await history(right);
    assert.equal(JSON.parse(changed).length,1);
    await control(left,'confirm').click();
    await waitMessage(left,/记录已变化/);
    assert.equal(await history(left),changed);
    await choose(left,path);
    await control(left,'confirm').click();
    await waitMessage(left,/已合并/);
    assert.deepEqual(JSON.parse(await history(right)),[...events,...JSON.parse(changed)]);
    assert.deepEqual(errors,[]);
    console.log('BACKUP_CONCURRENT_EDIT_OK');
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
