// Real Chromium preview; isolated profiles, never a personal learning profile.
// Run the normal local server first, then node scripts/verify_spatial_cylinder.cjs.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.MATH_PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const {newDesktopContext,STANDARD_DESKTOP_VIEWPORT}=require('../tests/helpers/standard-desktop-viewport.cjs');
const base=process.env.MATH_BASE_URL||'http://127.0.0.1:43827';
const dir=path.resolve(process.env.MATH_V54_EVIDENCE||'verification/spatial-cylinder-v54');
const release=fs.readFileSync(path.resolve(__dirname,'../dist/sw.js'),'utf8').match(/^const CACHE = '([^']+)';/m)?.[1];
assert.ok(release,'read exact current offline release from service worker');
const atlas=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../dist/data/atlas.json'),'utf8'));
const url=version=>base+'/index.html?world=network&layout='+version+'#atlas';
const darkCard=async(page,selector)=>{
 const el=page.locator(selector).first();await el.waitFor({state:'visible'});
 const rgb=await el.evaluate(n=>getComputedStyle(n).backgroundColor.match(/[\d.]+/g).slice(0,3).map(Number));
 assert.ok(rgb.length===3&&rgb.every(v=>v<80),selector+' must have a dark readable surface: '+rgb);
};
// Actual computed colors and geometry: local glyph/outline contrast, not an opaque card.
const assertLabelContrast=async(label)=>{
 const colors=await label.evaluate(el=>{
   const text=el.querySelector('span')||el,s=getComputedStyle(el),t=getComputedStyle(text);
   return {foreground:t.color,background:s.backgroundColor,stroke:t.webkitTextStrokeColor,strokeWidth:t.webkitTextStrokeWidth,border:s.borderTopWidth,shadow:s.boxShadow};
 });
 const parse=s=>{const a=s.match(/[\d.]+/g)?.map(Number)||[];assert.ok(a.length>=3&&(a.length===3||a[3]===1),'expected opaque text/stroke: '+s);return a.slice(0,3);};
 const lum=rgb=>rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
 assert.equal(colors.background,'rgba(0, 0, 0, 0)');assert.equal(colors.border,'0px');assert.equal(colors.shadow,'none');
 assert.ok(parseFloat(colors.strokeWidth)>=2);
 const a=lum(parse(colors.foreground)),b=lum(parse(colors.stroke)),contrast=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 assert.ok(contrast>=4.5,'annotation glyph/outline contrast must be >= 4.5: '+JSON.stringify(colors));
 return contrast;
};
const assertPointFocus=async(page,key)=>{
 await page.waitForFunction(key=>{const p=window.mathSpace.cylinder().presentation;return p.primaryPoint===key&&p.focusHalo&&document.querySelector('.cylinder-point-primary[data-key="'+key+'"]:not([hidden])');},key);
 const check=await page.evaluate(key=>{
   const canvas=document.querySelector('#space-canvas').getBoundingClientRect(),p=window.mathSpace.project(key),label=document.querySelector('.cylinder-point-primary[data-key="'+key+'"]'),r=label.getBoundingClientRect(),x=p.x+canvas.left,y=p.y+canvas.top;
   return {primary:document.querySelectorAll('.cylinder-point-primary:not([hidden])').length,
     gap:Math.hypot(Math.max(r.left-x,x-r.right,0),Math.max(r.top-y,y-r.bottom,0)),
     halo:window.mathSpace.cylinder().presentation.focusHalo,position:window.mathSpace.snapshot().positions.find(o=>o.key===key).position,
     labels:[...document.querySelectorAll('.cylinder-point-label:not([hidden])')].map(el=>{const s=getComputedStyle(el);return {background:s.backgroundColor,border:s.borderTopWidth};})};
 },key);
 assert.equal(check.primary,1);assert.ok(check.gap>=5&&check.gap<=22,'annotation must stay beside the actual point: '+check.gap);
 assert.deepEqual(check.halo,check.position);assert.ok(check.labels.every(o=>o.background==='rgba(0, 0, 0, 0)'&&o.border==='0px'));
};
// Actual rendered DOM, not a screenshot heuristic or the placement model.
const visualReduction=page=>page.evaluate(()=>{
 const rect=el=>{const r=el.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height};};
 const visible=el=>!el.hidden&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden';
 const rail=document.querySelector('.tool-rail'),details=document.querySelector('.cylinder-extra-tools');
 const buttons=[...rail.querySelectorAll('button')].filter(visible).map(el=>{
   const range=document.createRange();range.selectNodeContents(el);
   const r=el.getBoundingClientRect(),text=range.getBoundingClientRect(),lines=[...range.getClientRects()].filter(r=>r.width&&r.height);
   return {action:el.dataset.action,text:el.textContent.trim(),nowrap:getComputedStyle(el).whiteSpace==='nowrap',oneLine:lines.every(b=>Math.abs(b.top-lines[0].top)<1),fit:text.width<=r.width+1,hit:el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)),rect:rect(el)};
 });
 const captions=[...document.querySelectorAll('.cylinder-reference-caption')].filter(visible).map(el=>({stage:el.dataset.stage,text:el.textContent,rect:rect(el)}));
 const obstacles=[...document.querySelectorAll('.space-label:not([hidden]),#cylinder-origin-marker:not([hidden]),#network-guide,#focus-card,#cylinder-entry-nav,#cylinder-hover-inspector,.tool-rail,.topbar,.bottom-bar')].filter(visible).map(rect);
 const overlaps=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 return {detailsOpen:details.open,descriptionVisible:visible(document.querySelector('#network-view-description')),lensVisible:visible(document.querySelector('.lens-indicator')),rail:rect(rail),buttons,captions,captionOverlap:captions.some(a=>obstacles.some(b=>overlaps(a.rect,b))),stage:mathSpace.snapshot().gradeStageFilter,reference:mathSpace.cylinder().presentation.referenceCaption};
});
const assertQuietVisual=async(page,stage='all')=>{
 const v=await visualReduction(page);
 assert.equal(v.stage,stage);assert.equal(v.detailsOpen,false);assert.equal(v.descriptionVisible,false);assert.equal(v.lensVisible,false);
 assert.ok(v.buttons.length>=10&&v.buttons.every(b=>b.nowrap&&b.oneLine&&b.fit&&b.hit),'camera controls stay single-line and reachable: '+JSON.stringify(v.buttons));
 assert.ok(v.buttons.every(b=>Math.abs(b.rect.y-v.buttons[0].rect.y)<1),'one horizontal camera row');
 assert.ok(v.captions.length<=(stage==='all'?0:1)&&v.captions.every(c=>c.stage===stage)&&!v.captionOverlap,'low priority caption, no text collisions');
 if(v.captions.length)assert.equal(v.reference.stage,stage);
 return v;
};
const assertOriginMarker=async(page)=>{
 await page.waitForFunction(()=>window.mathSpace.cylinder().presentation.originMarker.visible);
 const evidence=await page.evaluate(()=>{
   const marker=document.querySelector('#cylinder-origin-marker'),r=marker.querySelector('.cylinder-origin-compass').getBoundingClientRect(),host=document.querySelector('#space-canvas').getBoundingClientRect(),origin=window.mathSpace.cylinder().presentation.originMarker;
   return {x:r.x+r.width/2-host.x,y:r.y+r.height/2-host.y,projected:origin.projected,position:origin.position,key:marker.dataset.key||null,sourcePoint:window.mathSpace.snapshot().positions.some(o=>JSON.stringify(o.position)===JSON.stringify(origin.position))};
 });
 assert.equal(evidence.key,null);assert.equal(evidence.sourcePoint,false);
 assert.ok(Math.hypot(evidence.x-evidence.projected.x,evidence.y-evidence.projected.y)<=2,'navigation marker is projected from its own fixed world anchor');
 return evidence.position;
};
const assertInspector=async(page,selector,id,lockedCount=null)=>{
 const card=page.locator(selector);await card.waitFor({state:'visible'});
 const thinking=new Set(atlas.nodes.filter(n=>n.domainId==='thinking').map(n=>n.id));
 const direct=atlas.edges.filter(e=>e.prerequisiteId===id||e.topicId===id);
 const unique=values=>[...new Set(values)];
 const expected={
   before:unique(direct.filter(e=>e.strength==='hard'&&e.topicId===id&&e.prerequisiteId!==id).map(e=>e.prerequisiteId)),
   after:unique(direct.filter(e=>e.strength==='hard'&&e.prerequisiteId===id&&e.topicId!==id).map(e=>e.topicId)),
   thinking:unique(direct.map(e=>e.topicId===id?e.prerequisiteId:e.topicId).filter(n=>n!==id&&thinking.has(n)!==thinking.has(id)))
 };
 for(const [kind,ids] of Object.entries(expected)){
   const row=card.locator('[data-relation-kind="'+kind+'"]');
   assert.equal(await row.getAttribute('data-relation-count'),String(ids.length));
   const color=await row.locator('b').evaluate(el=>getComputedStyle(el).color.replace(/\s/g,''));
   assert.equal(color,kind==='before'?'rgb(255,208,133)':kind==='after'?'rgb(124,226,255)':'rgb(213,180,255)');
   const shown=await row.locator('[data-relation-id]').evaluateAll(els=>els.map(el=>({id:el.dataset.relationId,name:el.textContent.trim()})));
   assert.deepEqual(shown.map(n=>n.id),ids.slice(0,3));assert.ok(shown.every(n=>n.name&&n.name!==n.id));
 }
 const upstream=card.locator('[data-upstream-count]');
 if(lockedCount===null)assert.equal(await upstream.count(),0);
 else {assert.equal(await upstream.getAttribute('data-upstream-count'),String(lockedCount));assert.ok(await upstream.isVisible());}
 const bounds=await card.boundingBox(),viewport=page.viewportSize();
 assert.ok(bounds&&bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.width<=viewport.width+1&&bounds.y+bounds.height<=viewport.height+1,'inspection must stay in viewport');
};

const assertRelationPaint=async(page,active,locked)=>{
 await page.waitForFunction(locked=>!!document.querySelector('.spatial-focus-links path[data-relation-depth="1"]')&&(!locked||!!document.querySelector('.spatial-focus-links path[data-relation-depth]:not([data-relation-depth="1"])')),locked);
 const distances=new Map([[active,0]]),queue=[active];
 for(let i=0;i<queue.length;i++)for(const e of atlas.edges)if(e.strength==='hard'&&e.topicId===queue[i]&&!distances.has(e.prerequisiteId)){
  distances.set(e.prerequisiteId,distances.get(queue[i])+1);queue.push(e.prerequisiteId);
 }
 const thinking=new Set(atlas.nodes.filter(n=>n.domainId==='thinking').map(n=>n.id));
 const rows=await page.locator('.spatial-focus-links path[data-relation-depth]').evaluateAll(els=>els.map(el=>{
  const s=getComputedStyle(el);
  return {from:decodeURIComponent(el.dataset.relationFrom),to:decodeURIComponent(el.dataset.relationTo),depth:Number(el.dataset.relationDepth),stroke:s.stroke.replace(/\s/g,''),width:parseFloat(s.strokeWidth),opacity:Number(s.opacity),soft:el.hasAttribute('stroke-dasharray')};
 }));
 assert.ok(rows.length>0);
 for(const r of rows){
  const e=atlas.edges.find(e=>e.prerequisiteId===r.from&&e.topicId===r.to&&(e.strength==='soft')===r.soft);
  assert.ok(e,'painted edge must match an original source edge');
  const direct=r.from===active||r.to===active;
  assert.ok(direct||locked&&e.strength==='hard'&&distances.has(r.from)&&distances.has(r.to));
  assert.equal(r.depth,direct?1:1+Math.min(distances.get(r.from),distances.get(r.to)));
  assert.equal(r.stroke,thinking.has(r.from)||thinking.has(r.to)?'rgb(213,180,255)':r.from===active?'rgb(124,226,255)':'rgb(255,208,133)');
  assert.ok(Math.abs(r.width-(direct?(r.soft?1.75:2.6):r.depth===2?1.35:1.05))<.01);
  assert.ok(Math.abs(r.opacity-(direct?(r.soft?.82:.94):r.depth===2?.56:.35))<.01);
 }
 if(locked){
  const direct=rows.filter(r=>r.depth===1),indirect=rows.filter(r=>r.depth>1);
  assert.ok(Math.min(...direct.map(r=>r.width))>Math.max(...indirect.map(r=>r.width)));
  assert.ok(Math.min(...direct.map(r=>r.opacity))>Math.max(...indirect.map(r=>r.opacity)));
 }
 return rows;
};
const ready=async(page,version,count)=>{
 await page.waitForFunction(({version,count})=>{const loading=document.querySelector('#loading');if(loading&&!loading.hidden&&loading.querySelector('h1'))throw Error('Map startup failed: '+loading.innerText);const s=window.mathSpace?.snapshot();return s?.networkVersion===version&&s?.visibleNodes.length===count&&document.querySelector('#space-app')?.classList.contains('ready');},{version,count},{timeout:45000});
 return page.evaluate(()=>window.mathSpace.snapshot());
};
async function verifyNodeTierPresentation({page,ctx,dir,topic,beforeKey,workbench,learnerState,foreground,ready,url,atlas,assertPointFocus}) {
  // Read only the actual live Chromium scene. No test hooks in production,
  // patched renderer, simulated state, fabricated storage, or DOM mutations.
  const snap=()=>page.evaluate(()=>mathSpace.snapshot());
  const paint=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const cdp=await ctx.newCDPSession(page);
  const readRings=async(keys)=>{
    const objectGroup='v54-tier-read';
    try {
      const prototype=await cdp.send('Runtime.evaluate',{expression:"import(new URL('./spatial-scene.js',location.href).href).then(m=>m.SpatialScene.prototype)",awaitPromise:true,objectGroup});
      assert.ok(prototype.result.objectId&&!prototype.exceptionDetails,'read actual SpatialScene prototype');
      const objects=await cdp.send('Runtime.queryObjects',{prototypeObjectId:prototype.result.objectId,objectGroup});
      const reply=await cdp.send('Runtime.callFunctionOn',{
        objectId:objects.objects.objectId,
        functionDeclaration:function(keys){
          const live=this.filter(s=>s.cylinderMap&&s.canvas===document.querySelector('#space-canvas>canvas'));
          if(live.length!==1)throw Error('Expected one live V54 scene, got '+live.length);
          const s=live[0];
          const inspect=(mesh,i)=>{
            const a=mesh.instanceMatrix.array.subarray(i*16,i*16+16);
            return {radius:Math.hypot(a[0],a[1],a[2]),position:[a[12],a[13],a[14]],geometry:mesh.geometry.type,tube:mesh.geometry.parameters.tube??null,opacity:mesh.material.opacity,renderOrder:mesh.renderOrder,visible:mesh.visible&&(mesh.parent===s.scene||mesh.parent?.visible&&mesh.parent.parent===s.scene)};
          };
          return {keys:keys.map(key=>{
            const i=s.nodeList.findIndex(o=>o.key===key);
            if(i<0)throw Error('Unknown node '+key);
            const el=document.querySelector('.space-label.node[data-key="'+key+'"]');
            return {key,tier:s.states[i].tier||1,label:el?.dataset.progress,aria:el?.getAttribute('aria-label'),position:s.nodeList[i].position,core:inspect(s.progressMesh,i),secondary:inspect(s.evidenceMesh,i),spine:s.space.cylinderSpineIds.has(s.nodeList[i].id),milestone:inspect(s.cylinderVisuals.milestoneMesh,i)};
          }),pixelsPerUnit:s.globalScale(),tiers:[...new Set(s.states.map(x=>x.tier||1))].sort(),halo:s.halo.visible?{position:s.halo.position.toArray(),renderOrder:s.halo.renderOrder,radius:s.halo.scale.x,tube:s.halo.geometry.parameters.tube}:null};
        }.toString(),arguments:[{value:keys}],returnByValue:true
      });
      assert.ok(!reply.exceptionDetails,JSON.stringify(reply.exceptionDetails));
      return reply.result.value;
    }finally{await cdp.send('Runtime.releaseObjectGroup',{objectGroup});}
  };
  const expectedText={1:'未学习',2:'学习中',3:'核心完成'};
  const partialKey='node:mt_WcfaSfVT33',coreKey='node:'+topic;
  assert.notEqual(partialKey,coreKey);
  const expected=new Map([[partialKey,2],[coreKey,3]]);
  const state=async()=>JSON.parse(await learnerState());
  const openLesson=async(key,id,index)=>{
    await page.locator('[data-action="nav-explore"]').click();
    await page.locator('[data-action="search"]:visible').first().click();
    await page.locator('#search-input').fill(key.slice(5));
    await page.locator('#search-results [data-key="'+key+'"]').click();
    await page.waitForFunction(key=>mathSpace.snapshot().selected===key&&mathSpace.snapshot().cylinderLocked,key);
    await page.locator('#focus-card [data-action="open"][data-id="'+key.slice(5)+'"]:visible').click();
    await page.waitForFunction(({id,index})=>{
      const s=document.querySelector('#journey-frame')?.contentWindow?.mathLesson?.snapshot?.();
      return s?.id===id&&s.index===index&&s.view==='task';
    },{id,index},{timeout:60000});
    await foreground('learn');
  };
  const closeLesson=async()=>{
    await page.locator('#journey-surface>header [data-action="menu"]').click();
    await page.locator('#menu-popover [data-action="close-journey"]').click();
    await page.waitForFunction(()=>!mathSpace.snapshot().journeyOpen&&document.querySelector('#journey-frame').contentWindow.location.href==='about:blank');
  };
  const tier=async(key,level)=>{
    await page.waitForFunction(({key,level})=>document.querySelector('.space-label.node[data-key="'+key+'"]')?.dataset.progress==='tier-'+level&&mathSpace.completionMarker(key)===(level===3),{key,level},{timeout:30000});
    await paint();
  };
  const readAndAssert=async(keys,haloKey)=>{
    const actual=await readRings(keys);
    assert.ok(actual.tiers.every(n=>n>=1&&n<=3),'no fourth tier in real renderer');
    for(const o of actual.keys){
      const n=expected.get(o.key);
      assert.equal(o.tier,n);assert.equal(o.label,'tier-'+n);assert.ok(o.aria?.endsWith('，'+expectedText[n]),o.aria);
      assert.equal(o.core.radius>0,n===3);assert.equal(o.secondary.radius>0,n>=2);
      for(const ring of [o.core,o.secondary]){
        assert.equal(ring.geometry,'TorusGeometry');assert.ok(ring.visible&&ring.opacity>0);
        if(ring.radius>0)assert.ok(ring.position.every((v,i)=>Math.abs(v-o.position[i])<.001),'progress ring remains centered on source point');
      }
      assert.ok(o.secondary.opacity<o.core.opacity,'working ring has weaker paint than completion');
      assert.equal(o.milestone.geometry,'PlaneGeometry','spine decoration must not be a closed ring');
      if(o.milestone.radius>0)assert.ok(o.spine,'only a real spine node can bear the bar');
      if(n===3){
        const gap=(o.secondary.radius*(1-o.secondary.tube)-o.core.radius*(1+o.core.tube))*actual.pixelsPerUnit;
        assert.ok(gap>=1.5,'actual painted radial bands need at least 1.5 CSS px of clear space: '+gap);o.radialGapPx=gap;
      }
    }
    if(haloKey){
      assert.ok(actual.halo);const position=(await snap()).positions.find(o=>o.key===haloKey).position;
      assert.deepEqual(actual.halo.position,position);
      assert.ok(actual.keys.every(o=>actual.halo.renderOrder>o.core.renderOrder&&actual.halo.renderOrder>o.secondary.renderOrder),'focus is a separate overlay');
      const focused=actual.keys.find(o=>o.key===haloKey),outer=Math.max(...[focused.core,focused.secondary].map(r=>r.radius*(1+r.tube)));
      if(outer>0){const gap=(actual.halo.radius*(1-actual.halo.tube)-outer)*actual.pixelsPerUnit;assert.ok(gap>=1.6,'focus halo must not touch either progress band: '+gap);actual.halo.radialGapPx=gap;}
    }else assert.equal(actual.halo,null);
    return actual;
  };
  try{
    // The existing joint scenario has already performed real wrong and
    // correct checks on equivalent[0]. Complete the two remaining originals.
    await tier(coreKey,2);
    await openLesson(coreKey,'equivalent',1);
    for(const [index,value] of [[1,'4'],[2,'6']]){
      await workbench.locator('input[data-field="mark"]').fill(value);
      await workbench.locator('#actions [data-do="check"]').click();
      await page.waitForFunction(()=>document.querySelector('#journey-frame').contentDocument?.querySelector('#scene')?.dataset.stage==='passed');
      if(index===1){
        await tier(coreKey,2);
        await workbench.locator('#actions [data-do="next"]').click();
        await page.waitForFunction(()=>document.querySelector('#journey-frame').contentWindow.mathLesson.snapshot().index===2);
      }
    }
    await tier(coreKey,3);
    const full=(await state()).lessons.equivalent;
    assert.equal(Object.keys(full.cases).filter(k=>full.cases[k].attempts?.length).length,3);
    assert.deepEqual([0,1,2].map(i=>full.cases[i].attempts.length),[2,1,1]);
    await closeLesson();
    // Separate real source node: the original B06 duplicate-count error.
    // No completed lesson is manufactured just to exercise the star map.
    await tier(partialKey,1);
    await openLesson(partialKey,'countonce',0);
    await tier(partialKey,1);
    for(const index of [0,1,2,2,3,4,5,6])await workbench.locator('[data-x="count-tap"][data-index="'+index+'"]').click();
    await workbench.locator('[data-xfield="total"]').fill('7');
    await workbench.locator('#actions [data-do="check"]').click();
    await page.waitForFunction(()=>document.querySelector('#journey-frame').contentDocument?.querySelector('#scene')?.dataset.stage==='revise');
    await tier(partialKey,2);
    const partial=(await state()).lessons.countonce;
    assert.equal(partial.cases[0].attempts.length,1);
    assert.equal(partial.cases[1]?.attempts?.length||0,0);
    await closeLesson();
    await page.locator('[data-action="nav-explore"]').click();
    await page.locator('.tool-rail [data-action="front"]').click();
    await page.waitForFunction(()=>!mathSpace.snapshot().selected&&!mathSpace.motion().tween);
    await page.mouse.move(8,8);
    await page.waitForFunction(()=>!mathSpace.hoverPreview().key&&!mathSpace.cylinder().presentation.focusHalo);
    await paint();
    // The actual projected points must be in the same unobscured viewport.
    // Pick a genuine untouched source node, preferably the previously viewed
    // prerequisite, without treating a visit as an attempt.
    const candidate=async()=>page.evaluate(({partialKey,coreKey,beforeKey})=>{
      const canvas=document.querySelector('#space-canvas>canvas'),r=canvas.getBoundingClientRect();
      const visible=new Set(mathSpace.snapshot().visibleNodes);
      const projected=key=>{
        const p=mathSpace.project(key);
        if(!p?.visible||!visible.has(key))return null;
        const x=p.x+r.left,y=p.y+r.top;
        if(x<20||y<20||x>innerWidth-20||y>innerHeight-20)return null;
        const hit=document.elementFromPoint(x,y);
        if(hit!==canvas&&hit?.closest('.space-label')?.dataset.key!==key)return null;
        return {key,x,y};
      };
      const a=projected(partialKey),b=projected(coreKey);
      if(!a||!b||Math.hypot(a.x-b.x,a.y-b.y)<24)return null;
      const unseen=[...document.querySelectorAll('.space-label.node[data-progress="tier-1"]')].filter(el=>el.getAttribute('aria-label')?.endsWith('，未学习')).map(el=>el.dataset.key);
      const c=[beforeKey,...unseen].filter(key=>unseen.includes(key)).map(projected).find(p=>p&&[a,b].every(q=>Math.hypot(p.x-q.x,p.y-q.y)>=24));
      return c?[a,b,c]:null;
    },{partialKey,coreKey,beforeKey});
    let points=await candidate();
    if(!points){
      await page.locator('[data-action="network-view"][data-view="top"]').click();
      await page.waitForFunction(()=>mathSpace.snapshot().networkView==='map'&&!mathSpace.motion().tween);
      await paint();points=await candidate();
    }
    assert.ok(points,'three real projected stars must share one unobscured screen');
    const unseenKey=points[2].key;
    assert.ok(atlas.nodes.some(n=>'node:'+n.id===unseenKey));
    expected.set(unseenKey,1);
    const keys=[unseenKey,partialKey,coreKey],recordBefore=await learnerState(),poseBefore=await snap();
    const overview=await readAndAssert(keys,null);
    assert.ok(overview.keys.some(o=>o.spine&&o.milestone.radius>0),'include an actual visible spine bar in the three-state evidence');
    await page.screenshot({path:path.join(dir,'v54-three-node-tiers-overview.png')});
    for(const p of points)await page.screenshot({path:path.join(dir,'v54-three-node-tier-'+expected.get(p.key)+'.png'),clip:{x:Math.round(p.x)-18,y:Math.round(p.y)-18,width:36,height:36}});
    // Use actual pointer hit targets, not dispatchEvent or direct selection.
    const hover=async p=>{
      await page.mouse.move(p.x,p.y);
      await page.waitForFunction(key=>mathSpace.hoverPreview().key===key,p.key,{timeout:10000});
      await paint();
    };
    const otherHover=[];
    for(const p of [points[1],points[2]]){
      await hover(p);
      await assertPointFocus(page,p.key);
      assert.equal((await snap()).selected,null);
      otherHover.push(await readAndAssert(keys,p.key));
      assert.equal(await learnerState(),recordBefore,'hover cannot write State-v2 for any tier');
      await page.screenshot({path:path.join(dir,'v54-three-node-tier-'+expected.get(p.key)+'-hover.png')});
      await page.mouse.move(8,8);
      await page.waitForFunction(()=>!mathSpace.hoverPreview().key&&!mathSpace.cylinder().presentation.focusHalo);
    }
    await hover(points[0]);
    assert.equal((await snap()).selected,null);
    await assertPointFocus(page,partialKey);
    const hovered=await readAndAssert(keys,partialKey);
    assert.equal(await learnerState(),recordBefore,'hover does not write State-v2');
    await page.screenshot({path:path.join(dir,'v54-three-node-tiers-hover.png')});
    await page.mouse.click(points[0].x,points[0].y);
    await page.waitForFunction(key=>mathSpace.snapshot().selected===key&&mathSpace.snapshot().cylinderLocked,partialKey);
    await paint();
    const locked=await readAndAssert(keys,partialKey);
    await page.screenshot({path:path.join(dir,'v54-three-node-tiers-selected.png')});
    // The locked view deliberately suppresses ordinary map-hover previews.
    const lockedTarget=await page.evaluate(points=>{
      const canvas=document.querySelector('#space-canvas>canvas');
      return points.find(p=>{const hit=document.elementFromPoint(p.x,p.y);return hit===canvas||hit?.closest('.space-label')?.dataset.key===p.key;})||null;
    },[points[1],points[2]]);
    assert.ok(lockedTarget,'a different real point remains reachable while locked');
    await page.mouse.move(lockedTarget.x,lockedTarget.y);
    await paint();
    assert.equal((await snap()).selected,partialKey);
    assert.equal(await page.evaluate(()=>mathSpace.hoverPreview().key),null);
    const lockedHover=await readAndAssert(keys,partialKey);
    const afterSelection=await state(),beforeSelection=JSON.parse(recordBefore);
    assert.deepEqual(afterSelection.lessons,beforeSelection.lessons);
    assert.deepEqual(afterSelection.activities,beforeSelection.activities);
    assert.deepEqual((await snap()).positions,poseBefore.positions);
    const afterPose=await snap();
    assert.deepEqual([afterPose.position,afterPose.target,afterPose.cameraZoom],[poseBefore.position,poseBefore.target,poseBefore.cameraZoom]);
    await page.locator('#focus-card [data-action="deselect"]').click();
    await page.waitForFunction(()=>!mathSpace.snapshot().selected);
    await page.mouse.move(8,8);
    await page.waitForFunction(()=>!mathSpace.hoverPreview().key&&!mathSpace.cylinder().presentation.focusHalo);
    await paint();
    const deselected=await readAndAssert(keys,null);
    const saved=await state();
    await page.waitForFunction(()=>{const view=JSON.parse(localStorage.getItem('math-explorer-network-cylinder-view-v1')||'null');return view?.selected===null&&!view.journeyOpen;});
    await page.reload();await ready(page,54,587);
    for(const [key,n] of expected)await tier(key,n);
    await page.mouse.move(8,8);
    await page.waitForFunction(()=>!mathSpace.snapshot().selected&&!mathSpace.hoverPreview().key&&!mathSpace.cylinder().presentation.focusHalo);
    const restored=await readAndAssert(keys,null);
    assert.deepEqual((await state()).lessons,saved.lessons);
    assert.deepEqual((await state()).activities,saved.activities);
    assert.deepEqual((await snap()).positions,poseBefore.positions);
    await page.screenshot({path:path.join(dir,'v54-three-node-tiers-restored.png')});
    return {points,overview,otherHover,hovered,locked,lockedTarget,lockedHover,deselected,restored,realAttempts:{equivalent:[0,1,2].map(i=>full.cases[i].attempts.length),countonce:[partial.cases[0].attempts.length,partial.cases[1]?.attempts?.length||0]},manualVerified:false,seededState:false};
  }finally{await cdp.detach();}
}
(async()=>{
 fs.mkdirSync(dir,{recursive:true});const results=[];
 const browser=await chromium.launch({headless:true,...(process.env.MATH_BROWSER_EXECUTABLE?{executablePath:process.env.MATH_BROWSER_EXECUTABLE}:{}),args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-crash-reporter']});
 try{
   // Same standard viewport for reference and product, following #239.
   // High-narrow visual checks are reserved for actual Mac acceptance under #239.
   if(process.env.MATH_V54_REFERENCE_HTML){
     const reference=path.resolve(process.env.MATH_V54_REFERENCE_HTML);
     const ctx=await newDesktopContext(browser,{reducedMotion:'reduce'});
     try{const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
       await page.goto(pathToFileURL(reference).href);await page.locator('canvas').first().waitFor();
       await page.waitForFunction(()=>document.querySelector('canvas').width>0);
       await page.waitForTimeout(700);assert.deepEqual(errors,[]);
       fs.copyFileSync(reference,path.join(dir,'reference.html'));
       await page.screenshot({path:path.join(dir,'reference-overview.png')});
     }finally{await ctx.close();}
   }
   for(const {width,height} of [STANDARD_DESKTOP_VIEWPORT]){
     const ctx=await newDesktopContext(browser,{reducedMotion:'reduce'}),page=await ctx.newPage(),errors=[];
     page.on('pageerror',e=>errors.push(e.message));const row={width,height,errors};results.push(row);
     assert.deepEqual(page.viewportSize(),STANDARD_DESKTOP_VIEWPORT);
     try{
       await page.goto(url(54));let first=await ready(page,54,587);
       const metadata=await page.evaluate(()=>window.mathSpace.cylinder());assert.equal(metadata.thinking.length,50);assert.equal(metadata.bridgeCount,5);assert.equal(metadata.sectors.length,5);assert.equal(metadata.thinkingCount,50);assert.deepEqual(metadata.domainCounts,{numbers:274,measure:88,data:65,space:76,patterns:34});
       assert.equal(first.counts.edges,1223);assert.equal(first.counts.nodes,587);
       await page.locator('.space-label.cylinder-milestone:visible').first().waitFor();
       const milestoneKeys=await page.locator('.space-label.cylinder-milestone:visible').evaluateAll(labels=>labels.map(el=>el.dataset.key.slice(5)));
       assert.ok(milestoneKeys.length<=10&&milestoneKeys.every(id=>metadata.milestones.includes(id)));
       await assertOriginMarker(page);
       await page.screenshot({path:path.join(dir,width+'x'+height+'-overview.png')});
       {
         const camera=s=>({position:s.position,target:s.target,cameraZoom:s.cameraZoom});
         const before=await page.evaluate(()=>window.mathSpace.snapshot());
         row.quietDefault=await assertQuietVisual(page);
         assert.equal(await page.locator('#continue-card').isVisible(),false);
         assert.equal(await page.locator('#cylinder-core-key small').textContent(),'50');
         await page.locator('.cylinder-extra-tools summary').click();
         await page.locator('#network-edge-controls [data-edge-display="all"]').waitFor({state:'visible'});
         assert.ok(await page.locator('#network-view-description').isVisible(),'full explanation available only in the explicit disclosure');
         const opt=key=>page.locator('[data-action="cylinder-option"][data-option="'+key+'"]');
         const presentation=()=>page.evaluate(()=>window.mathSpace.cylinder().presentation);
         const allOptions=await presentation();assert.equal(allOptions.spines,true);assert.ok(allOptions.rings>0&&allOptions.coreGuides>0);assert.equal(allOptions.crossBackgroundEdges,0);
         assert.equal(await opt('orbit').isDisabled(),true);
         for(const [key,field,off,on] of [['spines','spines',false,true],['thinking','coreGuides',0,allOptions.coreGuides],['rings','rings',0,allOptions.rings]]){
           await opt(key).click();
           await page.waitForFunction(({field,off})=>window.mathSpace.cylinder().presentation[field]===off,{field,off});
           assert.equal((await page.evaluate(()=>window.mathSpace.snapshot())).visibleNodes.length,587);
           await opt(key).click();await page.waitForFunction(({field,on})=>window.mathSpace.cylinder().presentation[field]===on,{field,on});
         }
         await opt('crossEdges').click();await page.waitForFunction(()=>window.mathSpace.cylinder().presentation.crossBackgroundEdges>0);
         await opt('crossEdges').click();await page.waitForFunction(()=>window.mathSpace.cylinder().presentation.crossBackgroundEdges===0);
         assert.deepEqual(camera(await page.evaluate(()=>window.mathSpace.snapshot())),camera(before));
         await page.locator('.cylinder-extra-tools summary').click();
         await page.mouse.move(width-8,height-8);
         const key=await page.locator('.space-label.cylinder-milestone:visible').first().getAttribute('data-key');
         const label=page.locator('.space-label[data-key="'+key+'"]');
         await label.hover();
         await page.waitForFunction(key=>window.mathSpace.hoverPreview().key===key,key);
         await page.locator('#cylinder-hover-inspector').waitFor({state:'visible'});
         const preview=await page.evaluate(()=>window.mathSpace.hoverPreview());
         const source=atlas.edges.filter(e=>e.prerequisiteId===key.slice(5)||e.topicId===key.slice(5));
         const edgeKeys=es=>es.map(e=>e.from+'>'+e.to+':'+e.soft).sort();
         assert.deepEqual(edgeKeys(preview.edges),edgeKeys(source.map(e=>({from:'node:'+e.prerequisiteId,to:'node:'+e.topicId,soft:e.strength==='soft'}))));
         await assertInspector(page,'#cylinder-hover-inspector',key.slice(5));
         row.hoverLabelContrast=await assertLabelContrast(label);
         row.hoverRelationPaint=await assertRelationPaint(page,key.slice(5),false);
         await assertPointFocus(page,key);
          await page.screenshot({path:path.join(dir,'1920x1080-hover.png')});
         await label.click();await page.waitForFunction(key=>window.mathSpace.snapshot().selected===key&&window.mathSpace.snapshot().cylinderLocked,key);
         row.lockedLabelContrast=await assertLabelContrast(label);
         await assertPointFocus(page,key);row.pointFirstLabels=true;
         assert.equal(await page.locator('#cylinder-node-details').evaluate(el=>el.open),false);
         assert.deepEqual(camera(await page.evaluate(()=>window.mathSpace.snapshot())),camera(before));
         await label.click();await page.waitForFunction(()=>!window.mathSpace.snapshot().selected);
         await label.click();await page.waitForFunction(key=>window.mathSpace.snapshot().selected===key,key);
         const blank=await page.evaluate(()=>{
           const canvas=document.querySelector('#space-canvas canvas'),r=canvas.getBoundingClientRect(),nodes=window.mathSpace.snapshot().visibleNodes.map(key=>window.mathSpace.project(key)).filter(p=>p?.visible);
           for(let y=140;y<r.height-100;y+=65)for(let x=300;x<r.width-100;x+=65)if(document.elementFromPoint(x+r.left,y+r.top)===canvas&&nodes.every(p=>Math.hypot(p.x-x,p.y-y)>30))return [x+r.left,y+r.top];
           return null;
         });
         assert.ok(blank,'find a genuinely blank canvas location');await page.mouse.click(...blank);
         await page.waitForFunction(()=>!window.mathSpace.snapshot().selected);
         assert.deepEqual(camera(await page.evaluate(()=>window.mathSpace.snapshot())),camera(before));
         row.observationSwitches=true;row.pointerLock=true;
         assert.deepEqual(await page.locator('#network-legend .cylinder-theme-count').allTextContents(),await page.locator('#network-legend [data-id]').evaluateAll((buttons,counts)=>buttons.map(b=>String(counts[b.dataset.id])),metadata.domainCounts));
         await page.locator('#network-legend [data-id="numbers"]').click();
         await page.waitForFunction(()=>window.mathSpace.snapshot().cylinderThemeFilter==='numbers');
         const theme=await page.evaluate(()=>window.mathSpace.snapshot());assert.deepEqual(theme.positions,before.positions);assert.deepEqual(camera(theme),camera(before));assert.equal(theme.visibleNodes.length,587);assert.equal(theme.selected,null);
         await page.mouse.move(width-8,height-8);
         assert.equal(await page.locator('#focus-card').isVisible(),false);
         await page.screenshot({path:path.join(dir,'1920x1080-theme-numbers.png')});
         await page.locator('#grade-map-filter [data-action="grade-map-stage"][data-stage="stage-1"]').click();
         await page.waitForFunction(()=>window.mathSpace.snapshot().gradeStageFilter==='stage-1');
         const combined=await page.evaluate(()=>window.mathSpace.snapshot());assert.equal(combined.cylinderThemeFilter,'numbers');assert.equal(combined.selected,null);assert.deepEqual(combined.positions,before.positions);assert.deepEqual(camera(combined),camera(before));
         await page.screenshot({path:path.join(dir,'1920x1080-theme-stage.png')});
         // Explicit secondary directory action preserves the real theme hierarchy.
         await page.locator('.cylinder-extra-tools summary').click();
         await page.locator('#cylinder-theme-directory').click();
         await darkCard(page,'#focus-card .focus-sticky');await darkCard(page,'#focus-card .theme-pack-choice');
         assert.match(await page.locator('#focus-card .theme-thinking-count').innerText(),/在中央思维轴核/);
         await page.locator('#network-legend [data-id="numbers"]').click();await page.waitForFunction(()=>!window.mathSpace.snapshot().selected&&!window.mathSpace.snapshot().cylinderThemeFilter);
         await page.locator('.cylinder-extra-tools summary').click();
         await page.mouse.move(width-8,height-8);
         await page.waitForFunction(()=>window.mathSpace.snapshot().gradeStageFilter==='stage-1');
         const filtered=await page.evaluate(()=>window.mathSpace.snapshot());
         assert.equal(filtered.visibleNodes.length,587);assert.deepEqual(filtered.positions,before.positions);assert.deepEqual(camera(filtered),camera(before));
         row.stageCaptions=[];
         for(const stage of ['stage-1','stage-2','stage-3']){
           await page.locator('#grade-map-filter [data-action="grade-map-stage"][data-stage="'+stage+'"]').click();
           await page.mouse.move(width-8,height-8);
           await page.waitForFunction(stage=>mathSpace.snapshot().gradeStageFilter===stage,stage);
           await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
           const evidence=await assertQuietVisual(page,stage);row.stageCaptions.push(evidence);
           await page.screenshot({path:path.join(dir,'1920x1080-'+stage+'-quiet.png')});
         }
         assert.ok(row.stageCaptions.some(v=>v.captions.length===1),'at least one real reference caption fits the standard desktop');
         await page.locator('#grade-map-filter [data-action="grade-map-stage"][data-stage="stage-1"]').click();
         await page.mouse.move(width-8,height-8);
         await page.waitForFunction(()=>mathSpace.snapshot().gradeStageFilter==='stage-1');
         await page.screenshot({path:path.join(dir,'1920x1080-stage1.png')});
         await page.locator('#grade-map-filter [data-action="grade-map-stage"][data-stage="all"]').click();
         await page.locator('[data-action="network-view"][data-view="top"]').click();
         await page.waitForFunction(()=>window.mathSpace.snapshot().networkView==='map'&&!window.mathSpace.motion().tween);
         assert.deepEqual((await page.evaluate(()=>window.mathSpace.snapshot())).positions,before.positions);
         await page.screenshot({path:path.join(dir,'1920x1080-top.png')});
         await page.locator('[data-action="network-view"][data-view="oblique"]').click();
         await page.waitForFunction(()=>window.mathSpace.snapshot().networkView==='oblique'&&!window.mathSpace.motion().tween);
         // Pick a real node with more than one hard prerequisite hop and
         // compare the actual rendered lock against independent source traversal.
         const lockFor=id=>{const ancestors=new Set([id]),queue=[id];for(let i=0;i<queue.length;i++)for(const e of atlas.edges)if(e.strength==='hard'&&e.topicId===queue[i]&&!ancestors.has(e.prerequisiteId)){ancestors.add(e.prerequisiteId);queue.push(e.prerequisiteId);}return {ancestors,edges:atlas.edges.filter(e=>e.prerequisiteId===id||e.topicId===id||e.strength==='hard'&&ancestors.has(e.prerequisiteId)&&ancestors.has(e.topicId))};};
         const hasIndirect=id=>{const view=lockFor(id);return view.ancestors.size>3&&view.edges.some(e=>e.prerequisiteId!==id&&e.topicId!==id);};
         const id=metadata.milestones.find(hasIndirect)||atlas.nodes.find(n=>hasIndirect(n.id))?.id;
         assert.ok(id,'select a real node with an indirect relationship');
         await page.goto(base+'/index.html?world=network&layout=54#space/node/'+id);
         await ready(page,54,587);
         await page.waitForFunction(id=>window.mathSpace.snapshot().selected==='node:'+id&&window.mathSpace.snapshot().cylinderLocked,id);
         const locked=await page.evaluate(()=>window.mathSpace.snapshot());
         assert.deepEqual(locked.positions,before.positions);
         const keys=es=>es.map(e=>e.from+'>'+e.to+':'+e.strength).sort();
         assert.deepEqual(keys(locked.focusFilterEdges),keys(lockFor(id).edges.map(e=>({from:e.prerequisiteId,to:e.topicId,strength:e.strength}))));
         row.lockedRelationPaint=await assertRelationPaint(page,id,true);
         const lockedCamera=camera(locked);
         await page.locator('#focus-card [data-action="deselect"]').click();
         await page.waitForFunction(()=>!window.mathSpace.snapshot().selected);
         assert.deepEqual(camera(await page.evaluate(()=>window.mathSpace.snapshot())),lockedCamera);
         // Re-enter and preserve existing detailed card checks.
         await page.goto(base+'/index.html?world=network&layout=54#space/node/'+id);
         await page.waitForFunction(id=>window.mathSpace?.snapshot().selected==='node:'+id&&window.mathSpace.snapshot().cylinderLocked,id);
         await darkCard(page,'#focus-card .focus-sticky');
         assert.equal(await page.locator('#cylinder-node-details').evaluate(el=>el.open),false);
         assert.equal(await page.locator('#focus-card .primary-button:visible').count(),1);
         await assertInspector(page,'#focus-card',id,lockFor(id).ancestors.size-1);
          row.inspectorNamesAndUpstream=true;
          await page.screenshot({path:path.join(dir,'1920x1080-focus.png')});
         await page.locator('#cylinder-node-details summary').first().click();
         await darkCard(page,'#focus-card .grade-node-position');await darkCard(page,'#focus-card .focus-filter');
         await page.screenshot({path:path.join(dir,'1920x1080-focus-details.png')});
         assert.equal(await page.locator('.cylinder-link-flow').count(),0);
         await page.emulateMedia({reducedMotion:'no-preference'});
         if(lockFor(id).edges.some(e=>e.strength==='hard'))await page.locator('.cylinder-link-flow').first().waitFor({state:'attached'});
         await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>!document.querySelector('.cylinder-link-flow'));
         row.compactInspector=true;row.directionFlow=true;
         await page.goto(url(54));await ready(page,54,587);
         await page.locator('.tool-rail [data-action="front"]').click();
         await page.waitForFunction(()=>!window.mathSpace.snapshot().selected&&!window.mathSpace.motion().tween);
         const resetCamera=camera(await page.evaluate(()=>window.mathSpace.snapshot()));
         const originPosition=await assertOriginMarker(page);
         await page.locator('#cylinder-origin-marker').click();await page.locator('#cylinder-entry-nav').waitFor({state:'visible'});
         await page.waitForFunction(()=>!window.mathSpace.motion().tween);
         await page.locator('[data-action="cylinder-entry-close"]').click();
         await page.locator('.tool-rail [data-action="front"]').click();
         await page.waitForFunction(()=>!window.mathSpace.motion().tween&&!window.mathSpace.snapshot().selected);
         assert.deepEqual(await assertOriginMarker(page),originPosition);
         await page.locator('[data-action="cylinder-origin"]').click();await page.locator('#cylinder-entry-nav').waitFor({state:'visible'});
         await page.waitForFunction(()=>!window.mathSpace.motion().tween);
         const roots=metadata.spines.filter(s=>s.index===0),rootKeys=roots.map(s=>'node:'+s.rootId).sort();
         const choices=page.locator('#cylinder-entry-nav [data-action="cylinder-entry"]');
         const classifications=await choices.evaluateAll(els=>els.map(el=>({key:el.dataset.key,theme:el.dataset.theme,kind:el.dataset.entryKind,incoming:+el.dataset.incoming,text:el.textContent})));
         assert.deepEqual(classifications.map(x=>x.key).sort(),rootKeys);
         for(const r of classifications){
           const incoming=atlas.edges.filter(e=>e.topicId===r.key.slice(5)).length,sp=roots.find(s=>'node:'+s.rootId===r.key);
           assert.equal(r.incoming,incoming);assert.equal(r.theme,sp.themeId);
           assert.equal(sp.isGlobalRoot,incoming===0);assert.equal(r.kind,incoming?'growth':'root');
           assert.match(r.text,incoming?/生长入口/:/真正起点/);
         }
         assert.ok(classifications.some(x=>x.kind==='root')&&classifications.some(x=>x.kind==='growth'));
         const entrance=await page.evaluate(()=>window.mathSpace.snapshot());assert.deepEqual(entrance.positions,before.positions);assert.notDeepEqual(camera(entrance),resetCamera);
         await page.screenshot({path:path.join(dir,'1920x1080-entry.png')});
         const readEntryRecords=()=>page.evaluate(()=>localStorage.getItem('math-explorer-v2'));
         const beforeHover=await readEntryRecords(),root=classifications[0].key,second=classifications[1].key;
         const assertEntryHover=async(key,selected,locked,pose)=>{
           const sp=roots.find(s=>'node:'+s.rootId===key),edgeKeys=sp.edges.map(e=>e.prerequisiteId+'>'+e.topicId);
           await page.locator('#cylinder-entry-nav [data-action="cylinder-entry"][data-key="'+key+'"]').hover();
           await page.waitForFunction(({key,edges})=>{
             const data=mathSpace.cylinder().presentation,chosen=data.entryEdges.filter(e=>edges.includes(e.key)),other=data.entryEdges.filter(e=>!edges.includes(e.key));
             return data.entryPreview?.key===key&&mathSpace.nodeRadius(key)>=5.5&&chosen.length===edges.length&&chosen.length>0&&Math.min(...chosen.map(e=>e.opacity))>Math.max(...other.map(e=>e.opacity));
           },{key,edges:edgeKeys});
           const actual=await page.evaluate(()=>({snapshot:mathSpace.snapshot(),presentation:mathSpace.cylinder().presentation}));
           assert.equal(actual.snapshot.selected,selected);assert.equal(!!actual.snapshot.cylinderLocked,locked);assert.deepEqual(camera(actual.snapshot),pose);
           assert.deepEqual(actual.snapshot.positions,before.positions);
           assert.deepEqual(actual.presentation.entryPreview.nodeIds,sp.nodeIds);
           assert.deepEqual(actual.presentation.entryPreview.edgeKeys,edgeKeys);
           assert.ok(edgeKeys.every(key=>atlas.edges.some(e=>e.prerequisiteId+'>'+e.topicId===key)));
         };
         await assertEntryHover(root,null,false,camera(entrance));
         assert.equal(await readEntryRecords(),beforeHover,'entry hover is not a learning visit');
         await page.screenshot({path:path.join(dir,'1920x1080-entry-hover.png')});
         await page.mouse.move(width-8,8);await page.waitForFunction(()=>!mathSpace.cylinder().presentation.entryPreview);
         assert.deepEqual(camera(await page.evaluate(()=>mathSpace.snapshot())),camera(entrance));
         const choice=key=>page.locator('#cylinder-entry-nav [data-action="cylinder-entry"][data-key="'+key+'"]');
         const chooseEntry=async(key,oldPose)=>{
           await choice(key).click();
           await page.waitForFunction(key=>mathSpace.snapshot().selected===key&&mathSpace.snapshot().cylinderLocked&&!mathSpace.motion().tween&&document.querySelector('#cylinder-entry-nav').dataset.compact==='true',key);
           const actual=await page.evaluate(key=>{
             const navEl=document.querySelector('#cylinder-entry-nav'),nav=navEl.getBoundingClientRect(),card=document.querySelector('#focus-card').getBoundingClientRect(),p=mathSpace.project(key);
             const hit=el=>{const r=el.getBoundingClientRect(),points=[[(r.left+r.right)/2,(r.top+r.bottom)/2],[r.left+5,r.top+5],[r.right-5,r.top+5],[r.left+5,r.bottom-5],[r.right-5,r.bottom-5]];return r.width>10&&r.height>10&&points.every(([x,y])=>el.contains(document.elementFromPoint(x,y)));};
             const controls=[...navEl.querySelectorAll('button'),document.querySelector('.top-tools [data-action="overview"]')];
             return {snapshot:mathSpace.snapshot(),clear:nav.bottom+6<=card.top&&card.bottom<=innerHeight&&nav.right<=innerWidth,rootVisible:p.visible&&p.x>=0&&p.x<nav.left&&p.y>=94&&p.y<=innerHeight-88,allControlsHit:controls.every(hit),floatingOverviewHidden:document.querySelector('#local-overview-exit').getClientRects().length===0};
           },key);
           assert.notDeepEqual(camera(actual.snapshot),oldPose,'explicit entry click re-composes the camera');
           assert.ok(actual.clear&&actual.rootVisible&&actual.allControlsHit&&actual.floatingOverviewHidden,'entry and compact inspector share a clear slot; all entry controls and the topbar Overview are unobstructed: '+JSON.stringify({clear:actual.clear,rootVisible:actual.rootVisible,allControlsHit:actual.allControlsHit,floatingOverviewHidden:actual.floatingOverviewHidden}));
           assert.equal(await choice(key).getAttribute('aria-pressed'),'true');
           assert.equal(await choices.count(),5);assert.deepEqual(actual.snapshot.positions,before.positions);
           assert.equal(actual.snapshot.journeyOpen,false,'selecting an entry never starts a lesson');
           return camera(actual.snapshot);
         };
         const firstPose=await chooseEntry(root,camera(entrance)),firstRecord=await readEntryRecords();
         await assertEntryHover(second,root,true,firstPose);
         assert.equal(await readEntryRecords(),firstRecord,'comparison hover keeps the locked visit');
         await page.mouse.move(width-8,8);await page.waitForFunction(()=>!mathSpace.cylinder().presentation.entryPreview);
         assert.equal(await page.evaluate(()=>mathSpace.snapshot().selected),root);
         const secondPose=await chooseEntry(second,firstPose);
         await page.screenshot({path:path.join(dir,'1920x1080-entry-switch.png')});
         const thirdPose=await chooseEntry(root,secondPose);
         // Closing the comparison restores the existing local return button.
         // It must not unlock the knowledge or move the camera.
         await page.locator('[data-action="cylinder-entry-close"]').click();
         await page.locator('#cylinder-entry-nav').waitFor({state:'hidden'});
         await page.locator('#local-overview-exit').waitFor({state:'visible'});
         const closed=await page.evaluate(()=>mathSpace.snapshot());
         assert.equal(closed.selected,root);assert.equal(closed.cylinderLocked,true);assert.deepEqual(camera(closed),thirdPose);
         await page.locator('.tool-rail [data-action="cylinder-origin"]').click();
         await page.locator('#cylinder-entry-nav').waitFor({state:'visible'});
         await page.waitForFunction(()=>!mathSpace.motion().tween);
         const reopened=await page.evaluate(()=>mathSpace.snapshot());
         await chooseEntry(root,camera(reopened));
         await page.locator('[data-action="cylinder-entry-home"]').click();
         await page.waitForFunction(()=>!mathSpace.snapshot().selected&&!mathSpace.motion().tween&&document.querySelector('#cylinder-entry-nav').dataset.compact==='false');
         assert.equal(await choices.count(),5);
         await page.locator('.tool-rail [data-action="front"]').click();await page.waitForFunction(()=>!window.mathSpace.snapshot().selected&&!window.mathSpace.motion().tween);
         assert.deepEqual(camera(await page.evaluate(()=>window.mathSpace.snapshot())),resetCamera);
         row.entryNavigation=true;row.entryComparison={classifications,hoverSourceOnly:true,lockedHoverRetained:true,explicitCamera:true,retainedSwitcher:true,returnedOrigin:true,unobstructedControls:true,restoredLocalOverviewOnClose:true};
         await page.emulateMedia({reducedMotion:'no-preference'});
         await page.locator('.cylinder-extra-tools summary').click();
         await page.waitForFunction(()=>!document.querySelector('[data-option="orbit"]').disabled);
         const idle=await page.evaluate(()=>window.mathSpace.snapshot().position);
         await opt('orbit').click();await page.mouse.move(width-8,height-8);
         await page.waitForFunction(p=>window.mathSpace.cylinder().presentation.orbit&&window.mathSpace.snapshot().position.some((x,i)=>Math.abs(x-p[i])>.01),idle);
         await opt('orbit').click();await page.waitForFunction(()=>!window.mathSpace.cylinder().presentation.orbit);
         await page.locator('.cylinder-extra-tools summary').click();
         await page.emulateMedia({reducedMotion:'reduce'});
         await page.locator('.tool-rail [data-action="front"]').click();
         await page.waitForFunction(()=>!mathSpace.motion().tween);
         row.resetQuiet=await assertQuietVisual(page);
         row.orbit=true;
         await page.waitForFunction(async release=>{const c=navigator.serviceWorker.controller;if(!c||c.state!=='activated')return false;const cache=await caches.open(release);return !!(await cache.match(new URL('./spatial-cylinder-visuals.js',location.href)));},release,{timeout:90000});
         await ctx.setOffline(true);await page.reload();await ready(page,54,587);
         await ctx.setOffline(false);row.offline=true;
         await page.locator('[data-action="menu"]').click();
         await page.locator('[data-action="map-version"]').click();await ready(page,53,537);
         await page.screenshot({path:path.join(dir,'1920x1080-v53.png')});
         await page.locator('[data-action="menu"]').click();
         await page.locator('[data-action="map-version"]').click();await ready(page,54,587);
         row.switch=true;row.ghosting=true;
         // Joint A/B route. Keep all previous A checks and the independent B
         // workbench suite. Use source-linked native work, not injected records.
         const topic='mt_Ep7TDFuYUa',session='equivalent',activeKey='node:'+topic;
         const learnerState=()=>page.evaluate(()=>localStorage.getItem('math-explorer-v2'));
         const workbench=page.frameLocator('#journey-frame');
         const waitLesson=async()=>{
           await page.waitForFunction(id=>window.mathSpace?.snapshot().journeyOpen&&document.querySelector('#journey-frame').contentWindow.mathLesson?.snapshot()?.id===id,session,{timeout:60000});
         };
         const foreground=mode=>page.waitForFunction(mode=>document.body.dataset.workbenchForeground===mode,mode);
         // A dark map and a light native lesson are separate color surfaces.
         // Compare the computed CSS, not an assumed class or a golden pixel.
         const foregroundStyles=()=>page.evaluate(()=>{
           const get=s=>getComputedStyle(document.querySelector(s));
           const context=document.querySelector('#learning-map-context');
           const rgb=s=>{const a=s.match(/[0-9.]+/g)?.map(Number)||[];if(a.length!==3&&!(a.length===4&&a[3]===1))throw Error('Expected an opaque context color: '+s);return a.slice(0,3);};
           const lum=s=>rgb(s).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
           const contrasts=[...context.querySelectorAll('.learning-map-title,.learning-map-eyebrow,.learning-map-neighbor span,.learning-map-neighbor strong,.learning-map-neighbor small,.learning-map-neighbor em,.learning-map-footer>span')].map(el=>{
             const bg=el.closest('.learning-map-neighbor')||context,fg=getComputedStyle(el).color,background=getComputedStyle(bg).backgroundColor;
             const a=lum(fg),b=lum(background);
             return {role:el.className||el.tagName,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
           });
           return {filter:get('#space-canvas>canvas').filter,labels:Number(get('#space-canvas .space-labels').opacity),card:Number(get('#focus-card').opacity),lesson:Number(get('#journey-surface').opacity),contextBackground:get('#learning-map-context').backgroundColor,contrasts};
         });
         const assertLearningForeground=async()=>{
           const actual=await foregroundStyles();
           assert.ok(actual.filter.split(' ').includes('brightness(0.42)'),actual.filter);
           assert.ok(actual.filter.split(' ').includes('blur(1.1px)'),actual.filter);
           assert.equal(actual.labels,.34);assert.equal(actual.card,.76);assert.equal(actual.lesson,1);
          assert.ok(await page.locator('#network-guide').isHidden(),'V54 learning does not show an empty map tool shell');
          assert.ok(await page.locator('.save-status [data-action="questions"]').isHidden(),'saved questions move to More while learning');
           assert.equal(actual.contextBackground,'rgb(255, 254, 249)');
           assert.ok(actual.contrasts.length>=6&&actual.contrasts.every(item=>item.ratio>=4.5),'all context text must be readable: '+JSON.stringify(actual));
           return actual;
         };
         const assertMapForeground=async()=>{
           const actual=await page.evaluate(()=>({
             filter:getComputedStyle(document.querySelector('#space-canvas>canvas')).filter,
             labels:Number(getComputedStyle(document.querySelector('#space-canvas .space-labels')).opacity),
             lessonHidden:document.querySelector('#journey-surface').hidden,
             pending:document.querySelector('[data-action="nav-learn"]').dataset.pending,
             pointLabels:document.querySelectorAll('.space-label.node.cylinder-point-label:not([hidden])').length
           }));
           assert.equal(actual.filter,'none');assert.equal(actual.labels,1);
           assert.equal(actual.lessonHidden,true);assert.equal(actual.pending,'true');assert.ok(actual.pointLabels>0);
           return actual;
         };
         const lessonStage=stage=>workbench.locator('#scene').getAttribute('data-stage').then(value=>assert.equal(value,stage));
         const waitStage=stage=>page.waitForFunction(stage=>document.querySelector('#journey-frame').contentDocument?.querySelector('#scene')?.dataset.stage===stage,stage);
         const learner=async()=>JSON.parse(await learnerState()).lessons[session];
         const check=workbench.locator('#actions [data-do="check"]'),next=workbench.locator('#actions [data-do="next"]');
         const pause=page.locator('#workbench-later'),resume=page.locator('[data-action="nav-learn"]');
         const paused=()=>page.waitForFunction(()=>window.mathSpace.snapshot().journeyOpen&&window.mathSpace.snapshot().journeySuspended&&document.querySelector('#journey-surface').hidden);
         const compareOpened=async(raw)=>{
           const expected=JSON.parse(raw),actual=JSON.parse(await learnerState());
           expected.lessons[session].updatedAt=actual.lessons[session].updatedAt;
           expected.daily.continuation.at=actual.daily.continuation.at;
           assert.deepEqual(actual,expected,'only original native reopen timestamps may change');
         };
         await page.goto(base+'/index.html?world=network&layout=54#space/node/'+topic);
         await ready(page,54,587);
         await page.waitForFunction(key=>window.mathSpace.snapshot().selected===key&&window.mathSpace.snapshot().cylinderLocked,activeKey);
         const learningEntry=page.locator('#focus-card [data-action="open"][data-id="'+topic+'"]:visible');
         assert.equal(await learningEntry.count(),1);
         const lockedBefore=await page.evaluate(()=>window.mathSpace.snapshot());
         await learningEntry.click();await waitLesson();await foreground('learn');
         const learningStyles=await assertLearningForeground();
         await page.screenshot({path:path.join(dir,'ab-v54-learning-foreground.png')});
         assert.equal(await workbench.locator('body').getAttribute('data-workbench-shell'),'fixed');
         assert.equal(await workbench.locator('#workbench-beats li').count(),4);
         assert.equal(await workbench.locator('#workbench-curriculum').getAttribute('data-topic-id'),topic);
         assert.equal(await workbench.locator('#status').getAttribute('data-task-ordinal'),'1');
         assert.equal(await workbench.locator('#actions').count(),1);
         const opened=await page.evaluate(()=>window.mathSpace.snapshot());
         assert.equal(opened.networkVersion,54);assert.deepEqual(opened.positions,lockedBefore.positions);
         assert.deepEqual(camera(opened),camera(lockedBefore));
         const token=await workbench.locator('body').evaluate(el=>el.ownerDocument.defaultView.__abDocumentToken='ab-live-'+Math.random());
         const sameDocument=async()=>assert.equal(await workbench.locator('body').evaluate(el=>el.ownerDocument.defaultView.__abDocumentToken),token);

         // #377: inspect native roles and real keyboard interaction.
         const visualRoles=()=>workbench.locator('body').evaluate(body=>{
           const doc=body.ownerDocument,one=s=>doc.querySelector(s),get=el=>doc.defaultView.getComputedStyle(el);
           const describe=el=>{const s=get(el),r=el.getBoundingClientRect();return {background:s.backgroundColor,color:s.color,border:s.borderTopColor,borderStyle:s.borderTopStyle,outline:s.outlineStyle,outlineWidth:s.outlineWidth,outlineOffset:s.outlineOffset,right:r.right,disabled:el.disabled||false};};
           const primary=one('#actions .primary'),hint=one('#actions [data-do="hint"]'),support=one('#learning-support>summary');
           const lum=s=>s.match(/[0-9.]+/g).slice(0,3).map(Number).map(n=>n/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
           const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
           const p=describe(primary),h=describe(hint),d=describe(support);
           return {primary:p,hint:h,support:d,action:primary.dataset.do,primaryCount:[...doc.querySelectorAll('#actions .primary')].filter(el=>!el.hidden&&el.getClientRects().length).length,beatControls:one('#workbench-beats').querySelectorAll('button,a,input,select,textarea,[tabindex]').length,
             primaryRatio:ratio(p.color,p.background),hintRatio:ratio(h.color,h.background),supportRatio:ratio(d.color,d.background),hintBoundary:ratio(h.border,h.background),supportBoundary:ratio(d.border,d.background),
             supportChevron:get(support).display==='flex'&&doc.defaultView.getComputedStyle(support,'::after').content!=='none'};
         });
         const assertVisualRoles=async(action)=>{
           const v=await visualRoles();
           assert.equal(v.action,action);assert.equal(v.primaryCount,1);assert.equal(v.beatControls,0);
           assert.equal(v.primary.disabled,false);assert.ok(['rgb(49, 95, 85)','rgb(37, 77, 67)'].includes(v.primary.background),v.primary.background);
           assert.equal(v.hint.borderStyle,'dashed');assert.equal(v.support.borderStyle,'dashed');
           assert.notEqual(v.hint.background,v.primary.background);assert.ok(v.supportChevron);
           for(const key of ['primaryRatio','hintRatio','supportRatio'])assert.ok(v[key]>=4.5,key+' '+JSON.stringify(v));
           for(const key of ['hintBoundary','supportBoundary'])assert.ok(v[key]>=3,key+' '+JSON.stringify(v));
           return v;
         };
         const initialRoles=await assertVisualRoles('check'),beforeSupport=await learnerState();
         const supportSummary=workbench.locator('#learning-support>summary'),supportPanel=workbench.locator('#learning-support-drawer-panel');
         await supportSummary.press('Enter');
         await page.waitForFunction(()=>{const d=document.querySelector('#journey-frame').contentDocument;return d.querySelector('#learning-support').open&&d.querySelector('#workbench-stage').inert;});
         assert.ok(await supportPanel.isVisible());
         await page.screenshot({path:path.join(dir,'ab-v54-semantic-help.png')});
         await supportPanel.focus();await supportPanel.press('Escape');
         await page.waitForFunction(()=>{const d=document.querySelector('#journey-frame').contentDocument;return !d.querySelector('#learning-support').open&&!d.querySelector('#workbench-stage').inert&&d.activeElement===d.querySelector('#learning-support>summary');});
         const closedRoles=await visualRoles();
         assert.equal(closedRoles.support.outline,'solid');assert.equal(closedRoles.support.outlineWidth,'2px');
         assert.equal(await learnerState(),beforeSupport,'opening and closing reference help must not add a learner event');
         row.workbenchVisualRoles={initial:initialRoles,focusRestored:closedRoles.support,helpPreservesState:true};
         await check.click();await waitStage('revise');
         const wrong=structuredClone((await learner()).cases[0].attempts[0]);
         for(const [r,i] of [[0,1],[1,2],[2,3]])await workbench.locator('#work [data-do="row-part"][data-row="'+r+'"][data-index="'+i+'"]').click();
         await waitStage('recheck');
         const edited=await learnerState();
         const beforeKey=await page.locator('#learning-map-context [data-direction="before"] [data-source-key]').getAttribute('data-source-key');
         assert.ok(beforeKey&&beforeKey!==activeKey&&beforeKey.startsWith('node:'));
         const beforeId=beforeKey.slice(5);
         assert.ok(atlas.edges.some(e=>e.prerequisiteId===beforeId&&e.topicId===topic),'shown prerequisite has a real directed source edge');
         const pack=atlas.packs.find(p=>p.nodeIds.includes(beforeId));
         assert.ok(pack,'prerequisite belongs to a source pack');
         assert.ok(await page.locator('#workbench-focus-toggle').isHidden(),'v54 has no third foreground state');
         // Real hit-tested blank canvas click, away from points and overlays.
         const pausePoint=await page.evaluate(()=>{
           const canvas=document.querySelector('#space-canvas>canvas'),r=canvas.getBoundingClientRect(),nodes=window.mathSpace.snapshot().positions.filter(o=>o.key.startsWith('node:')).map(o=>({p:window.mathSpace.project(o.key),radius:window.mathSpace.nodeRadius(o.key)||0}));
           for(let y=r.top+110;y<r.bottom-100;y+=27)for(let x=r.left+35;x<r.right-35;x+=29){
             if(document.elementFromPoint(x,y)!==canvas)continue;
             if(nodes.every(({p,radius})=>!p?.visible||Math.hypot(x-r.left-p.x,y-r.top-p.y)>radius+12))return {x,y};
           }
           return null;
         });
         assert.ok(pausePoint,'real exposed blank map hit target');
         await page.mouse.click(pausePoint.x,pausePoint.y);await paused();
         await sameDocument();assert.equal(await learnerState(),edited);
         // Choose the actual linked knowledge through the ordinary search UI.
         // The fixed native document must not be reloaded or replaced.
         await page.locator('[data-action="search"]:visible').first().click();
         await page.locator('#search-input').fill(beforeId);
         await page.locator('#search-results [data-key="'+beforeKey+'"]').click();
         await page.waitForFunction(key=>window.mathSpace.snapshot().selected===key,beforeKey);
         await paused();await sameDocument();
         await page.waitForFunction(()=>document.querySelector('.space-label.node.cylinder-point-label:not([hidden])'));
         const mapStyles=await assertMapForeground();
         const explored=await learnerState(),expected=JSON.parse(edited),actual=JSON.parse(explored);
         assert.ok(actual.visited[beforeId]);
         if(!Object.hasOwn(expected.visited,beforeId)){expected.visited[beforeId]=actual.visited[beforeId];expected.openedPacks[pack.id]??=actual.openedPacks[pack.id];}
         assert.deepEqual(actual,expected,'only original source visit entries may change');
         assert.deepEqual(camera(await page.evaluate(()=>window.mathSpace.snapshot())),camera(opened));
         assert.equal(await workbench.locator('#workbench-curriculum').getAttribute('data-topic-id'),topic);
         await page.screenshot({path:path.join(dir,'ab-v54-prerequisite.png')});
         await page.locator('.top-tools [data-action="overview"]').click();
         await page.waitForFunction(()=>window.mathSpace.snapshot().selected===null);
         await paused();await sameDocument();assert.equal(await learnerState(),explored);
         await page.locator('[data-action="back"]').click();
         await page.waitForFunction(key=>window.mathSpace.snapshot().selected===key,beforeKey);
         await paused();await sameDocument();assert.equal(await learnerState(),explored);
         await resume.click();await foreground('learn');await sameDocument();await lessonStage('recheck');
         const returnedStyles=await assertLearningForeground();
         await page.screenshot({path:path.join(dir,'ab-v54-learning-return.png')});
         assert.equal(await learnerState(),explored);
         await pause.press('Enter');await paused();
         assert.equal(await learnerState(),explored);
         const pausedView=await page.evaluate(()=>JSON.parse(localStorage.getItem('math-explorer-network-cylinder-view-v1')));
         assert.equal(pausedView.sessionId,session);assert.equal(pausedView.selected,beforeKey);assert.equal(pausedView.journeySuspended,true);
         assert.equal(pausedView.networkVersion,54);
         await resume.press('Enter');await foreground('learn');await sameDocument();
         assert.equal(await learnerState(),explored);
         await pause.click();await paused();
         // Both the A cylinder and the B presentation must exist in the one
         // current release cache. Reload the actual paused view offline.
         await page.waitForFunction(async release=>{
           const worker=navigator.serviceWorker.controller;if(!worker||worker.state!=='activated')return false;
           const cache=await caches.open(release);
           const modules=await Promise.all(['./spatial-cylinder-visuals.js','./learning/workbench-presentation.js'].map(p=>cache.match(new URL(p,location.href))));
           return modules.every(Boolean);
         },release,{timeout:90000});
         await ctx.setOffline(true);
         try{
           await page.reload();await ready(page,54,587);await waitLesson();await paused();
           await page.waitForFunction(key=>window.mathSpace.snapshot().selected===key,beforeKey);
           await compareOpened(explored);
           await resume.click();await foreground('learn');await waitStage('recheck');
           const offlineStyles=await assertLearningForeground();
           row.foregroundPresentation={learning:learningStyles,map:mapStyles,returned:returnedStyles,offline:offlineStyles};
           await check.click();await waitStage('passed');
           const nextRoles=await assertVisualRoles('next');
           assert.ok(Math.abs(nextRoles.primary.right-initialRoles.primary.right)<=2,'same right-hand workflow anchor after a genuine correct check');
           row.workbenchVisualRoles.next=nextRoles;
           const corrected=await learner();
           assert.equal(corrected.cases[0].attempts.length,2);assert.deepEqual(corrected.cases[0].attempts[0],wrong);
           await page.screenshot({path:path.join(dir,'ab-v54-offline-rechecked.png')});
           await next.click();
           await page.waitForFunction(()=>document.querySelector('#journey-frame').contentWindow.mathLesson.snapshot().index===1);
           assert.equal(await workbench.locator('#status').getAttribute('data-task-ordinal'),'2');
         }finally{await ctx.setOffline(false);}
         const completedFirst=await learnerState();
         await page.locator('#journey-surface>header [data-action="menu"]').click();
         await page.locator('#menu-popover [data-action="close-journey"]').click();
         await page.waitForFunction(()=>!window.mathSpace.snapshot().journeyOpen&&document.querySelector('#journey-frame').contentWindow.location.href==='about:blank');
         assert.equal(await learnerState(),completedFirst);
         await page.locator('[data-action="nav-trail"]').click();
         const trail=page.frameLocator('#utility-frame');
         const article=trail.locator('[data-lesson-record="'+session+'"][data-trail-tier="evidence"]');
         await article.filter({hasText:'2 次实际提交'}).waitFor({state:'visible'});
         assert.ok((await article.innerText()).includes('1 / 3'));
         await page.screenshot({path:path.join(dir,'ab-v54-trail.png')});
         await page.locator('[data-action="nav-explore"]').click();
         const beforeSwitch=await learnerState();
         await page.locator('[data-action="menu"]').click();
         await page.locator('[data-action="map-version"]').click();await ready(page,53,537);
         assert.equal(await learnerState(),beforeSwitch);
         await page.locator('[data-action="nav-trail"]').click();
         await page.frameLocator('#utility-frame').locator('[data-lesson-record="'+session+'"] [data-do="resume-lesson"][data-id="'+session+'"]').click();
         await waitLesson();await foreground('learn');
         await compareOpened(beforeSwitch);
         assert.equal(await workbench.locator('#status').getAttribute('data-task-ordinal'),'2');
         assert.equal((await learner()).cases[0].attempts.length,2);
         await page.screenshot({path:path.join(dir,'ab-v53-same-record.png')});
         await page.locator('#journey-surface [data-action="close-journey"]').click();
         await page.waitForFunction(()=>!window.mathSpace.snapshot().journeyOpen);
         const backTo54=await learnerState();
         await page.locator('[data-action="menu"]').click();
         await page.locator('[data-action="map-version"]').click();await ready(page,54,587);
         assert.equal(await learnerState(),backTo54);
         assert.deepEqual((await page.evaluate(()=>window.mathSpace.snapshot())).positions,before.positions);
         row.joint={session,sourcePrerequisite:beforeId,wrongAndCorrectAttempts:2,nextOrdinal:2,pauseRestored:true,offline:true,sameWorkInV53:true,sourcePositionsUnchanged:true};
         row.nodeTierPresentation=await verifyNodeTierPresentation({page,ctx,dir,topic,beforeKey,workbench,learnerState,foreground,ready,url,atlas,assertPointFocus});
         // Keep every automated interaction in the approved desktop content box.
         assert.deepEqual(page.viewportSize(),STANDARD_DESKTOP_VIEWPORT);
       }
       assert.deepEqual(errors,[]);row.passed=true;
     }catch(e){row.failure=e.stack;await page.screenshot({path:path.join(dir,width+'x'+height+'-failure.png')}).catch(()=>{});throw e;}
     finally{fs.writeFileSync(path.join(dir,'results.json'),JSON.stringify(results,null,2));await ctx.close();}
   }
 }finally{await browser.close();}
 console.log(JSON.stringify(results));
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
