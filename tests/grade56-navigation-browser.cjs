'use strict';
const assert = require('node:assert/strict');
const {chromium} = require(process.env.MATH_PLAYWRIGHT_MODULE || 'playwright');
const {newDesktopContext} = require('./helpers/standard-desktop-viewport.cjs');
const base = 'http://127.0.0.1:43827/';

async function run() {
  const browser = await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  try {
    const context = await newDesktopContext(browser,{reducedMotion:'reduce'});
    const page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    const card = page.locator('#focus-card');
    const selected = id => page.waitForFunction(id => window.mathSpace?.relativeNavigation()?.selection?.id === id, id);
    const go = async id => {
      await page.goto(base+'?layout=55#space/node/'+id);
      await selected(id);
    };
    const waitFrame = (id,index) => page.waitForFunction(([id,index]) => {
      const s = document.querySelector('#journey-frame')?.contentWindow?.mathLesson?.snapshot();
      return s?.id === id && s.index === index;
    },[id,index]);
    const snapshot = () => page.evaluate(() => document.querySelector('#journey-frame').contentWindow.mathLesson.snapshot());
    await go('mt_9Y96vxG_LH');
    const direct = card.locator('[data-relation-kind="before"]');
    assert.equal(await direct.locator('[data-action="relative-locate"]').count(),2);
    assert.match(await direct.innerText(),/直接基础（2）/);
    assert.doesNotMatch(await card.innerText(),/34 个|一一对应地数|先看看/);
    assert.match(await card.locator('.try-here [data-action="open"]').innerText(),/开始学习/);
    await card.locator('#cylinder-node-details > summary').click();
    await card.locator('.relative-ancestors > summary').click();
    assert.equal(await card.locator('.relative-ancestors button').count(),34);
    console.log('DIRECT_OK',await direct.innerText());

    await page.locator('[data-action="search"]').click();
    const input=page.locator('#search-input'),rows=page.locator('#search-results .search-result');
    for(const [word,id] of [['比例尺','mt_1badik7iKJ'],['倒数','mt_9Y96vxG_LH'],['圆锥','mt_nRksLqt-iR'],['圆柱体积','mt_tAJH5BrpOx'],['最小公倍数','mt_xhoOWnhtHq'],['最大公因数','mt_xhoOWnhtHq']]){
      await input.fill(word);
      assert.equal(await rows.first().getAttribute('data-key'),'node:'+id,word);
      if(word==='倒数')assert.match(await rows.first().innerText(),/0 没有倒数/);
      if(word==='比例尺')assert.ok(await rows.count()>=2);
    }
    await rows.first().click();
    await selected('mt_xhoOWnhtHq');
    assert.ok(await card.locator('[data-action="grade56-practice"][data-topic="group"]').isVisible());
    await card.locator('[data-action="practice-entry"]').click();
    await waitFrame('primeforest',1);
    assert.equal((await snapshot()).summary.done,0);
    console.log('SEARCH_ENTRY_OK');

    await go('mt_svFa6_mjO_');
    assert.equal(await direct.locator('[data-relation-id="mt_tAJH5BrpOx"]').count(),0);
    assert.equal(await direct.locator('[data-relation-id="mt_xq3YHZ2zeR"]').count(),1);
    await card.locator('.lesson-connection').click();
    await selected('mt_tAJH5BrpOx');
    await card.locator('[data-action="practice-entry"]').click();
    await waitFrame('prismFormulas',2);
    const frame=page.frameLocator('#journey-frame');
    const field=name=>frame.locator('[data-xfield="'+name+'"]');
    const submit=()=>frame.locator('#actions [data-do="check"]').click();
    await frame.locator('[data-x="turn-extra"]').click();
    await field('base').fill('6.28');
    await field('volume').fill('50.24');
    await field('volumeUnit').selectOption('cm³');
    await field('answers.0').selectOption('base'); // Hold the formula fixed while testing the base area.
    await submit();
    assert.equal((await snapshot()).summary.done,0);
    const review=frame.locator('#check-feedback [data-review]');
    assert.equal(await review.getAttribute('data-node'),'mt_svFa6_mjO_');
    await field('base').fill('12.56');
    assert.ok(await review.isHidden());
    await submit();
    const summary=(await snapshot()).summary;
    assert.deepEqual(summary.cases.map(c=>c.complete),[false,false,true]);
    assert.equal(summary.completed,false);
    await frame.locator('#actions').getByRole('button',{name:/接着做第 1 题/}).click();
    await waitFrame('prismFormulas',0);
    await page.goto(base+'learn.html?startAt=3#prismFormulas');
    await page.waitForFunction(()=>window.mathLesson?.snapshot().id==='prismFormulas');
    const resumed=await page.evaluate(()=>window.mathLesson.snapshot());
    assert.equal(resumed.index,0);
    assert.equal(resumed.summary.done,1);
    console.log('CYLINDER_RESUME_OK');

    await page.goto(base+'learn.html#circleArea');
    await page.waitForFunction(()=>window.mathLesson?.snapshot().id==='circleArea');
    await page.locator('[data-x="a30-unroll"]').click();
    const circleField=name=>page.locator('[data-xfield="'+name+'"]');
    for(const [key,value] of Object.entries({radius:'3',diameter:'6',perimeter:'18.84',area:'28.26'}))await circleField(key).fill(value);
    await circleField('unit').selectOption('cm');
    await circleField('areaUnit').selectOption('cm');
    await page.locator('#actions [data-do="check"]').click();
    assert.equal(await page.evaluate(()=>mathLesson.snapshot().summary.done),0);
    await circleField('areaUnit').selectOption('cm²');
    await page.locator('#actions [data-do="check"]').click();
    assert.equal(await page.evaluate(()=>mathLesson.snapshot().summary.done),1);
    assert.deepEqual(errors,[]);
    console.log('CIRCLE_UNITS_OK');

    await go('mt_9Y96vxG_LH');
    await page.locator('[data-action="search"]').click();
    const queries=[
      ['长方体的表面积','mt_tegkuJA5gM'],['长方体表面积','mt_tegkuJA5gM'],
      ['圆的半径','mt_xq3YHZ2zeR'],['圆的直径','mt_xq3YHZ2zeR'],
      ['化简比','mt_XWSGuFW7It'],['比的化简','mt_XWSGuFW7It'],['最简整数比','mt_XWSGuFW7It'],
      ['按比例分配','mt_nOCPx5qw0Z'],['求比值','mt_yK51ZnKA8m'],
      ['异分母分数加减法','mt_14T5yPXUq_'],['分数减法','mt_-V7EnqU7gG','mt_14T5yPXUq_'],
      ['整数乘分数','mt_TgHxujL81r'],['三角形面积','mt_ML5t7n2-U8'],['三角形的面积','mt_ML5t7n2-U8']
    ];
    await input.fill('生成数列');
    assert.ok(await rows.count()>=3);
    await input.fill('成数');
    assert.equal(await rows.count(),1);
    assert.equal(await rows.first().getAttribute('data-key'),'node:mt_J339bO7qLe');
    assert.match(await rows.first().innerText(),/相关练习.*百分数/);
    for(const [word,...ids] of queries){
      await input.fill(word);
      const keys=await rows.evaluateAll(nodes=>nodes.map(node=>node.dataset.key));
      assert.deepEqual(keys.sort(),ids.map(id=>'node:'+id).sort(),word);
    }
    assert.match(await rows.first().innerText(),/第 2、3 题/);
    await rows.first().click();
    await selected('mt_ML5t7n2-U8');
    await card.locator('.try-here [data-action="open"]').click();
    await waitFrame('triArea',0);
    assert.equal((await snapshot()).summary.done,0);
    assert.deepEqual(errors,[]);
    console.log('GRADE56_TEXTBOOK_SEARCH_OK',queries.length,'成数 → 相关练习','三角形的面积 → triArea');
  } finally {
    await browser.close();
  }
}
run().catch(error=>{console.error(error);process.exitCode=1;});
