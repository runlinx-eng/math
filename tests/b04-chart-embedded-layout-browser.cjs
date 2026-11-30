'use strict';
// #378: diagnose the actual native map-embedded B04 path. No product change,
// fake completed model, direct iframe navigation or injected lesson index.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {chromium}=require(process.env.MATH_PLAYWRIGHT_MODULE||'playwright');
const {createOrigin}=require('./helpers/p9-basic-artifact.cjs');
const {newDesktopContext,STANDARD_DESKTOP_VIEWPORT}=require('./helpers/standard-desktop-viewport.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification/b04-chart-embedded-layout');
const sha=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
const topic='mt_u5HkSxZECM',id='datavocab';
const checks=[],observations=[],screenshots=[],errors=[];
const mark=(v,label)=>{assert.ok(v,label);checks.push(label);};
async function run(){
 fs.mkdirSync(out,{recursive:true});
 let origin,browser,failure=null,chromiumVersion=null;
 try{
  origin=await createOrigin(root);
  browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  chromiumVersion=browser.version();
  for(const layout of [53,54]){
   const context=await newDesktopContext(browser);
   let page;
   try{
    page=await context.newPage();
    page.on('pageerror',e=>errors.push({layout,message:String(e)}));
    page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin.base))errors.push({layout,message:'remote '+r.url()});});
    await page.goto(origin.base+'index.html?world=network&layout='+layout+'#space/node/'+topic);
    await page.waitForFunction(topic=>window.mathSpace?.snapshot()?.selected==='node:'+topic&&document.querySelector('#loading')?.hidden&&!mathSpace.motion().tween,topic,{timeout:60000});
    const open=page.locator('#focus-card [data-action="open"][data-id="'+topic+'"]:visible');
    await open.waitFor({timeout:60000});
    await open.click();
    await page.waitForFunction(id=>{
     const f=document.querySelector('#journey-frame'),w=f?.contentWindow,d=f?.contentDocument;
     return w?.mathLesson?.snapshot()?.id===id&&d?.body?.dataset.workbenchShell==='fixed'&&d.querySelector('#storage-warning')?.hidden;
    },id,{timeout:60000});
    const frame=page.frameLocator('#journey-frame'),start=frame.locator('[data-do="start"]');
    if(await start.isVisible())await start.click();
    await page.waitForFunction(id=>{
     const w=document.querySelector('#journey-frame')?.contentWindow,s=w?.mathLesson?.snapshot();
     return s?.id===id&&s.index===0&&s.view==='task'&&w.document.querySelector('#work[data-task-type="x-chartlab"]');
    },id,{timeout:60000});
    const shot=async tag=>{
     const name='v'+layout+'-'+tag+'.png';
     await page.screenshot({path:path.join(out,name),fullPage:false});screenshots.push(name);
    };
    const measure=async el=>el.evaluate(e=>{
     const d=e.ownerDocument,w=d.defaultView,f=w.frameElement,outer=f.ownerDocument;
     const rect=x=>{if(!x)return null;const r=x.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
     const r=rect(e),fr=rect(f),stage=d.querySelector('#workbench-stage'),bar=d.querySelector('#scene .execution-command'),sr=rect(stage),br=rect(bar);
     const points=[.2,.5,.8].map(part=>{
      const x=r.left+r.width*part,y=r.top+r.height/2,ox=fr.left+f.clientLeft+x,oy=fr.top+f.clientTop+y;
      const inside=x>=0&&x<w.innerWidth&&y>=0&&y<w.innerHeight,hit=inside?d.elementFromPoint(x,y):null;
      const outerHit=outer.elementFromPoint(ox,oy);
      return {x,y,ox,oy,inside,controlHit:!!hit&&(hit===e||e.contains(hit)),actionBarHit:!!hit&&!!bar&&bar.contains(hit),outerFrameHit:outerHit===f,hitTag:hit?.tagName||null};
     });
     const measuredViewport={width:w.innerWidth,height:w.innerHeight};
     return {childViewport:measuredViewport,frame:fr,frameLeftBorder:f.clientLeft,frameTopBorder:f.clientTop,control:r,stage:sr,command:br,commandPosition:bar?w.getComputedStyle(bar).position:null,stageScroll:stage.scrollTop,stageClientHeight:stage.clientHeight,stageScrollHeight:stage.scrollHeight,outerScroll:w.scrollY,points,centerReachable:points[1].controlHit&&points[1].outerFrameHit};
    });
    const y=frame.locator('[data-xfield="y"]'),answer=frame.locator('[data-xfield="answer"]'),check=frame.locator('#actions [data-do="check"]');
    mark(await y.count()===1&&await answer.count()===1,'v'+layout+' exact original y and difference controls');
    mark(await check.count()===1,'v'+layout+' single original Check');
    const initialY=await measure(y),initialAnswer=await measure(answer),initialCheck=await measure(check);
    observations.push({layout,stage:'initial',y:initialY,answer:initialAnswer,check:initialCheck});
    await shot('initial');
    mark(initialY.stageClientHeight>0&&initialY.stageScrollHeight>=initialY.stageClientHeight,'v'+layout+' actual stage has an independent scroll range');
    mark(initialY.stage.bottom<=initialY.command.top+2,'v'+layout+' independent mathematical stage and command do not overlap');
    mark(initialCheck.centerReachable,'v'+layout+' original Check hit target is not hidden');
    async function reach(el,key){
     const samples=[await measure(el)];
     for(let i=0;i<35&&!samples.at(-1).centerReachable;i++){
      const g=samples.at(-1),middle=(g.stage.top+g.stage.bottom)/2;
      const center=(g.control.top+g.control.bottom)/2;
      const x=g.frame.left+g.frameLeftBorder+(g.stage.left+g.stage.right)/2;
      const y=g.frame.top+g.frameTopBorder+middle;
      await page.mouse.move(x,y);
      await page.mouse.wheel(0,center<middle?-160:160);
      await page.waitForTimeout(160);
      samples.push(await measure(el));
     }
     const last=samples.at(-1);
     observations.push({layout,stage:'wheel-reach',key,samples});
     await shot('reached-'+key);
     mark(last.centerReachable,'v'+layout+' '+key+' reachable via real wheel, inner and outer hit tests');
     mark(last.points.every(p=>!p.actionBarHit),'v'+layout+' '+key+' sampled points not intercepted by command after scrolling');
     await page.mouse.click(last.points[1].ox,last.points[1].oy);
     mark(await el.evaluate(e=>e.ownerDocument.activeElement===e),'v'+layout+' '+key+' actually focused by mouse');
    }
    await reach(y,'y');
    await page.keyboard.press('Escape');
    await reach(answer,'answer');
    mark(await answer.inputValue()==='','v'+layout+' blank original difference, no answer prefill');
    await page.keyboard.type('7');
    mark(await answer.inputValue()==='7','v'+layout+' real keyboard input reaches difference control');
    const afterCheck=await measure(check);
    observations.push({layout,stage:'after-input',check:afterCheck});
    mark(afterCheck.centerReachable,'v'+layout+' original Check remains reachable after wheel and input');
    await shot('after-input');
    mark(errors.filter(e=>e.layout===layout).length===0,'v'+layout+' no page errors or external HTTP requests');
   }catch(e){
    if(page)await page.screenshot({path:path.join(out,'v'+layout+'-failure.png'),fullPage:false}).catch(()=>{});
    throw e;
   }finally{await context.close();}
  }
  console.log('B04_CHART_EMBEDDED_LAYOUT_CHROMIUM_OK '+JSON.stringify({testedCheckoutSha:sha,layouts:[53,54],checks:checks.length,observations:observations.length,screenshots:screenshots.length}));
 }catch(e){failure=String(e.stack||e);throw e;}
 finally{
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({schema:'b04-chart-embedded-layout-browser/1',testedCheckoutSha:sha,chromium:chromiumVersion,viewport:STANDARD_DESKTOP_VIEWPORT,originalControls:true,seededLessonPositionOnly:false,manualVerified:false,childVerified:false,checks,observations,screenshots,errors,failure},null,2)+'\n');
  await browser?.close().catch(()=>{});await origin?.close().catch(()=>{});
 }
}
run().catch(e=>{console.error(e.stack||e);process.exitCode=1;});
