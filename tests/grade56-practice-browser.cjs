'use strict';
const assert = require('node:assert/strict');
const {readFile} = require('node:fs/promises');
const {chromium} = require(process.env.MATH_PLAYWRIGHT_MODULE || 'playwright');
const {newDesktopContext} = require('./helpers/standard-desktop-viewport.cjs');
const expected = require('./helpers/grade56-answers.cjs');
const words = {
  land:'公顷', surface:'圆柱的表面积', cone:'圆锥体积', product:'小数乘小数', division:'小数除以小数',
  quotient:'商不变', group:'最大公因数', meet:'最小公倍数', fraction:'分数除法', chart:'扇形统计图',
  triangle:'三角形三边关系', move:'平移', mirror:'轴对称', turn:'旋转'
};

// Isolated real B37 controls with module dispatch. Do not write to the lesson store.
async function checkRatioControls(browser){
 const p=await browser.newPage({serviceWorkers:'block'});
 try{
  await p.route('**/grade56-controls.html',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}));
  await p.goto('http://127.0.0.1:43827/grade56-controls.html');
  await p.evaluate(async()=>{
    const {TASKS}=await import('./learning/phase5/b37.js');
    const M=await import('./learning/phase5/b37-model.js');
    const V=await import('./learning/phase5/b37-view.js');
    const {b06PresentationPrompt}=await import('./learning/phase5/b06-view.js');
    let t,m;
    function render(){
      document.body.innerHTML='<p></p>'+V.render(t,m);
      document.querySelector('p').textContent=b06PresentationPrompt(t);
    }
    window.openTask=(id,i)=>{
      t=TASKS[id][i];
      m=M.initial(t);
      render();
    };
    window.check=()=>M.inspect(t,m);
    document.oninput=e=>{
      const k=e.target.dataset.xfield;
      if(k.startsWith('answers.'))m.answers[k.split('.')[1]]=e.target.value;
      else m[k]=e.target.value;
      M.field(t,m,k);
    };
    document.onclick=e=>{
      if(!e.target.dataset.x)return;
      M.act(t,m,e.target.dataset.x,e.target.dataset);
      render();
    };
    openTask('ratioNotation37',1);
  });
  for(const x of ['4','6','2']){
    await p.fill('[data-xfield=value]',x);
    await p.click('[data-x=r37-step]');
    assert.match(await p.innerText('body'),x==='2'?/前项是多少/:/更小的正整数/);
  }
  await p.evaluate(()=>openTask('ratioDivide37',1));
  assert.doesNotMatch(await p.innerText('body'),/5[:∶]7/);
  await p.evaluate(()=>openTask('ratioShare37',2));
  for(let i=0;i<5;i++){
    if(i===2)await p.click('[data-x=r37-person][data-index="1"]');
    await p.click('[data-x=r37-slot][data-index="'+i+'"]');
  }
  await p.fill('[data-xfield="answers.1"]','30');
  for(const x of ['0.4','2/5','4/10']){
    await p.fill('[data-xfield="answers.0"]',x);
    const r=await p.evaluate(()=>check());
    assert.equal(r.correct,x!=='0.4');
    if(x==='0.4')assert.match(r.feedback,/数值对了.*分数/);
  }
  console.log('GRADE56_RATIO_CONTROLS_OK');
 }finally{await p.close();}
}
async function run(){
  const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  try{
    await checkRatioControls(browser);
    const context=await newDesktopContext(browser,{reducedMotion:'reduce',acceptDownloads:true});
    const page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(String(e)));
    const card=page.locator('#focus-card'),dlg=page.locator('dialog.g56[open]');
    const action=name=>dlg.locator('[data-practice="'+name+'"]');
    const input=j=>dlg.locator('[data-answer="'+j+'"]');
    const submit=()=>dlg.locator('button[type="submit"]').click();
    const feedback=dlg.locator('.g56-feedback');
    const native=()=>page.evaluate(()=>localStorage.getItem('math-explorer-v2'));
    const log=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('math-grade56-practice-v1')||'[]'));
    const launch=id=>card.locator('[data-action="grade56-practice"][data-topic="'+id+'"]');
    const select=async id=>{
      await page.locator('[data-action="search"]').click();
      await page.locator('#search-input').fill(words[id]);
      const first=page.locator('#search-results .search-result').first();
      assert.equal(await first.getAttribute('data-practice-topic'),id);
      const key=await first.getAttribute('data-key');
      await first.click();
      await page.waitForFunction(key=>window.mathSpace?.relativeNavigation()?.selection?.id===key.slice(5),key);
      await launch(id).waitFor();
      assert.equal(await card.locator('.try-here .g56-launch').first().getAttribute('data-topic'),id);
      assert.ok(await card.locator('.try-here [data-action="open"]').isVisible());
      await launch(id).click();
      await dlg.waitFor();
      assert.equal(await dlg.locator('select[data-topic]').inputValue(),id);
      return key;
    };
    await page.goto('http://127.0.0.1:43827/?layout=55#space/node/mt_9Y96vxG_LH');
    await page.waitForFunction(()=>window.mathSpace?.relativeNavigation()?.selection?.id==='mt_9Y96vxG_LH');
    assert.equal((await log()).length,0);
    for(const [id,pair] of Object.entries(expected)){
      const key=await select(id);
      const before=await native();
      assert.ok(before);
      for(const [i,values] of pair.entries()){
        if(i)await action('transfer').click();
        assert.equal(await dlg.locator('[aria-pressed="true"]').getAttribute('data-index'),String(i));
        assert.ok(await dlg.locator('svg[role="img"]').isVisible());
        assert.ok(await dlg.evaluate(e=>e.scrollWidth<=e.clientWidth+1),id);
        if(!i&&id==='land'){
          await submit();
          assert.deepEqual((await log()).map(e=>e.kind),['open']);
          await input(0).fill('100');
          await input(1).fill('180000');
          await input(2).fill('0.18');
          await submit();
          assert.equal(await feedback.getAttribute('data-state'),'revise');
          assert.equal(await input(0).getAttribute('aria-invalid'),'true');
          await action('hint').click();
          assert.ok(await dlg.locator('.g56-tip').isVisible());
        }
        if(!i&&['surface','cone','fraction'].includes(id)){
          const diagram=dlg.locator('svg');
          const beforeTool=await diagram.innerHTML();
          await action('tool').click();
          assert.notEqual(await diagram.innerHTML(),beforeTool);
          if(id==='cone'){
            await action('tool').click();
            assert.match(await dlg.locator('.g56-tool-status').innerText(),/还没有/);
            await action('tool').click();
            assert.match(await dlg.locator('.g56-tool-status').innerText(),/刚好/);
          }
        }
        if(['move','mirror','turn'].includes(id)&&!i){
          for(let j=0;j<6;j+=2){
            const k=Number(values[j])+9*Number(values[j+1]);
            await dlg.locator('[data-grid-point="'+k+'"]').click();
          }
          assert.deepEqual(await dlg.locator('[data-answer]').evaluateAll(xs=>xs.map(x=>x.value)),values);
        }else{
          for(const [j,v] of values.entries()){
            const field=input(j);
            if(await field.evaluate(e=>e.tagName==='SELECT'))await field.selectOption({label:v});
            else await field.fill(v);
          }
        }
        await submit();
        assert.equal(await feedback.getAttribute('data-state'),'correct',id+' '+i+' '+await feedback.innerText());
        assert.match(await feedback.innerText(),/请讲/);
        if(id==='land'&&!i){
          await input(2).fill('18');
          assert.ok(await action('transfer').isHidden());
          assert.doesNotMatch(await feedback.innerText(),/都对/);
          await input(2).fill('0.18');
          await submit();
        }
      }
      if(id==='fraction'){
        await dlg.locator('summary').click();
        assert.ok(await action('backup').isVisible());
        assert.match(await action('download').innerText(),/文字/);
        const download=page.waitForEvent('download');
        await action('download').click();
        const report=await readFile(await (await download).path(),'utf8');
        for(const term of ['查找','使用演示','换个情境','2/9','陪学者'])assert.ok(report.includes(term),term);
        assert.ok(!report.includes('小麦田'));
      }
      assert.equal(await page.evaluate(()=>window.mathSpace.relativeNavigation().selection?.id),key.slice(5));
      if(id==='land'){
        assert.equal(await feedback.evaluate(e=>document.activeElement===e),true);
        // Losing focus after a successful submission must not let map shortcuts fire.
        await feedback.blur();
      }
      await page.keyboard.press('Escape');
      await dlg.waitFor({state:'detached'});
      assert.equal(await native(),before,id);
      assert.equal(await page.evaluate(()=>window.mathSpace.relativeNavigation().selection?.id),key.slice(5));
      console.log('PRACTICE_OK',id,words[id]);
    }
    const events=await log();
    assert.equal(events.filter(e=>e.kind==='check').length,30);
    assert.equal(events.filter(e=>e.kind==='open').length,28);
    assert.ok(events.every(e=>e.via===(e.index?'练习内切换':'查找')));
    assert.equal(events.filter(e=>e.kind==='tool').length,3);
    await page.waitForFunction(async()=>!!navigator.serviceWorker.controller&&!!(await caches.match('./grade56-workshop.js')),{},{timeout:90000});
    await context.setOffline(true);
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>!!window.mathSpace);
    await select('fraction');
    await dlg.locator('summary').click();
    assert.match(await dlg.locator('[data-summary]').innerText(),/首次检查前用过提示或演示/);
    const reopened=await log();
    assert.deepEqual(reopened.slice(0,-1),events);
    assert.equal(reopened.at(-1).kind,'open');
    await dlg.locator('select[data-topic]').selectOption('land');
    await action('stage').nth(1).click();
    await action('hint').click();
    assert.equal((await log()).at(-1).via,'练习内切换');
    await action('close').click();
    await dlg.waitFor({state:'detached'});
    assert.deepEqual(errors,[]);
    console.log('OFFLINE_RESUME_OK',events.length,'prior events');
  }finally{await browser.close();}
}
run().catch(error=>{console.error(error);process.exitCode=1;});
