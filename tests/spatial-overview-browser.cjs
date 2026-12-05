// Run on an isolated local server with Playwright installed; saves screenshots.
// This is an acceptance script, not a claim that a child understood the structure.
const fs=require('node:fs'),path=require('node:path'),{chromium}=require(process.env.MATH_PLAYWRIGHT_MODULE||'playwright');
const out=process.env.MATH_OVERVIEW_OUTPUT||path.resolve(__dirname,'../verification/overview-readability-v1');
const base=process.env.MATH_OVERVIEW_BASE||'http://127.0.0.1:43827/';
const checks=[],errors=[],check=(condition,label)=>{if(!condition)throw Error(label);checks.push(label);};


async function checkRelativeNavigation(browser){
 const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));
 try{
  const url=new URL(base);url.searchParams.set('layout','55');url.hash='#atlas';
  await page.goto(url.href);await page.waitForFunction(()=>window.mathSpace?.snapshot().visibleNodes.length===587&&document.querySelector('#space-app.ready'));
  const positions=await page.evaluate(()=>JSON.stringify(mathSpace.snapshot().positions));
  await page.waitForFunction(()=>window.mathSpace?.relativeNavigation()?.entries.length>0&&mathSpace.relativeNavigation().visibleEntries.length>0);
  const start=await page.evaluate(()=>mathSpace.relativeNavigation());
  check(!new URL(page.url()).searchParams.has('relative')&&!!start,'relative navigation is enabled on the ordinary V55 URL');
  url.searchParams.set('relative','1');await page.goto(url.href);
  await page.waitForFunction(()=>window.mathSpace?.relativeNavigation()?.entries.length>0&&mathSpace.relativeNavigation().visibleEntries.length>0);
  check(JSON.stringify((await page.evaluate(()=>mathSpace.relativeNavigation())).entries)===JSON.stringify(start.entries)&&JSON.stringify(await page.evaluate(()=>mathSpace.snapshot().positions))===positions,'old phase-one links retain identical recommendations and original coordinates');
  url.searchParams.delete('relative');await page.goto(url.href);
  await page.waitForFunction(()=>window.mathSpace?.relativeNavigation()?.entries.length>0&&mathSpace.relativeNavigation().visibleEntries.length>0);
  check(start.entries.length<=5&&start.entries.every(id=>start.ready.includes(id)),'panorama highlights only real available ready entries');
  check(await page.locator('.space-label[data-relative-mode]:visible,.relative-waypoint:visible').count()===0,'no numbered panorama labels or extra rings');
  await page.screenshot({path:path.join(out,'relative-panorama.png')});
   // Exercise actual pointer events on an isolated, real multi-hop point.
   const candidate=await page.evaluate(async()=>{
    const {edges}=await (await fetch('./data/atlas.json')).json();
    const points=mathSpace.snapshot().positions.filter(o=>o.key.startsWith('node:')).map(o=>({key:o.key,...mathSpace.project(o.key)}));
    const canvas=document.querySelector('#space-canvas canvas');
    return points.find(p=>p.visible&&p.x>300&&p.x<innerWidth-390&&p.y>145&&p.y<innerHeight-180&&document.elementFromPoint(p.x,p.y)===canvas&&edges.some(e=>e.strength==='hard'&&'node:'+e.topicId===p.key&&edges.some(f=>f.strength==='hard'&&f.topicId===e.prerequisiteId))&&points.every(q=>q===p||Math.hypot(q.x-p.x,q.y-p.y)>15));
   });
   check(!!candidate,'relative preview has an unobstructed real multi-hop point');
   const untouched=await page.evaluate(()=>({url:location.href,record:localStorage.getItem('math-explorer-v2'),camera:mathSpace.snapshot().position,target:mathSpace.snapshot().target,zoom:mathSpace.snapshot().cameraZoom}));
   await page.mouse.move(candidate.x,candidate.y);
   await page.waitForFunction(k=>mathSpace.relativeNavigation()?.hover?.id===k.slice(5)&&document.querySelector('.space-label[data-relative-mode="hover"][data-relative-role="current"]:not([hidden])')&&document.querySelector('.space-label[data-relative-step]:not([hidden])'),candidate.key);
   const preview=await page.evaluate(()=>({hover:mathSpace.relativeNavigation().hover,edges:mathSpace.hoverPreview().edges}));
   check(preview.hover.steps.some(([,step])=>step<-1)&&await page.locator('#cylinder-hover-inspector').isHidden()&&await page.locator('#focus-card').isHidden(),'hover uses full upstream route without a competing detail card');
   check(await page.locator('.space-label[data-relative-mode="hover"]:visible').evaluateAll(els=>els.every(e=>e.dataset.relativeRole==='current'?!e.querySelector('.relative-step-badge'):e.querySelector('span').textContent===e.querySelector('.relative-step-badge')?.textContent&&/^(−[1-9][0-9]*|\+1)$/.test(e.querySelector('span').textContent))),'hover shows one actual name and only numbers on other related labels');
   check(JSON.stringify(await page.evaluate(()=>({url:location.href,record:localStorage.getItem('math-explorer-v2'),camera:mathSpace.snapshot().position,target:mathSpace.snapshot().target,zoom:mathSpace.snapshot().cameraZoom})))===JSON.stringify(untouched),'hover leaves camera, URL and learner record untouched');
   const checkStraight=async(label)=>{
     await page.waitForFunction(()=>document.querySelector('.spatial-focus-links path[data-relation-from]'));
     const paths=await page.locator('.spatial-focus-links path[data-relation-from],.spatial-focus-links path.cylinder-link-flow').evaluateAll(els=>els.map(e=>({d:e.getAttribute('d'),from:e.dataset.relationFrom,to:e.dataset.relationTo})));
     const straightPath=/^M -?[0-9]+[.][0-9]+ -?[0-9]+[.][0-9]+ L -?[0-9]+[.][0-9]+ -?[0-9]+[.][0-9]+$/;
     check(paths.length>0&&paths.every(p=>straightPath.test(p.d)),label+' renders only straight relation segments: '+JSON.stringify(paths.filter(p=>!straightPath.test(p.d)).slice(0,3)));
     const actual=await page.evaluate(async()=>{const {edges}=await(await fetch('./data/atlas.json')).json();return edges.map(e=>e.prerequisiteId+'>'+e.topicId);});
     check(paths.filter(p=>p.from).every(p=>actual.includes(decodeURIComponent(p.from)+'>'+decodeURIComponent(p.to))),label+' retains real source edges');
   };
   const checkLabelOpacity=async mode=>{
     const labels=await page.locator('.space-label[data-relative-mode="'+mode+'"]:visible').evaluateAll(els=>els.map(el=>({role:el.dataset.relativeRole,opacity:getComputedStyle(el).opacity})));
     check(labels.some(l=>l.role==='current')&&labels.some(l=>l.role!=='current')&&labels.every(l=>l.opacity===(l.role==='current'?'1':'0.3')),mode+' current title is fully opaque and related labels are 30% opaque');
   };
   await checkLabelOpacity('hover');
   await checkStraight('V55 hover');
   await page.screenshot({path:path.join(out,'relative-hover.png')});
   await page.mouse.move(8,8);
   await page.waitForFunction(()=>!mathSpace.relativeNavigation().hover&&!document.querySelector('.space-label[data-relative-mode]:not([hidden])'));
   check(await page.locator('.space-label.node:visible').evaluateAll(els=>els.every(el=>getComputedStyle(el).opacity!=='0.3')),'leaving hover removes related-label fading');
   await page.mouse.move(candidate.x,candidate.y);
   await page.waitForFunction(k=>mathSpace.relativeNavigation()?.hover?.id===k.slice(5),candidate.key);
   await page.mouse.click(candidate.x,candidate.y);await page.mouse.move(8,8);
   await page.waitForFunction(k=>mathSpace.relativeNavigation()?.selection?.id===k.slice(5)&&document.querySelector('.space-label[data-relative-mode="selected"][data-relative-role="current"]:not([hidden])'),candidate.key);
   const locked=await page.evaluate(()=>({selection:mathSpace.relativeNavigation().selection,edges:mathSpace.snapshot().focusFilterEdges,position:mathSpace.snapshot().position,target:mathSpace.snapshot().target,zoom:mathSpace.snapshot().cameraZoom}));
   await checkLabelOpacity('selected');
   check(await page.locator('#focus-card').evaluate(el=>getComputedStyle(el).opacity)==='1','the details card is not faded');
   await checkStraight('V55 selection');
   const edgeKeys=edges=>edges.map(e=>e.from.replace(/^node:/,'')+'>'+e.to.replace(/^node:/,'')).sort();
   check(JSON.stringify(preview.hover.steps)===JSON.stringify(locked.selection.steps)&&JSON.stringify(edgeKeys(preview.edges))===JSON.stringify(edgeKeys(locked.edges)),'click keeps exactly the same source route as hover');
   check(JSON.stringify(locked.position)===JSON.stringify(untouched.camera)&&JSON.stringify(locked.target)===JSON.stringify(untouched.target)&&locked.zoom===untouched.zoom,'click replaces expression without moving the camera');
   check(await page.locator('.space-label[data-relative-step]:visible,.relative-step-badge:visible,#focus-card .relative-card-step').count()===0&&await page.locator('#focus-card').isVisible(),'selected map and card contain names, not duplicated step badges');
   const alternate=await page.evaluate(original=>{
    const points=mathSpace.snapshot().positions.filter(o=>o.key.startsWith('node:')).map(o=>({key:o.key,...mathSpace.project(o.key)})),canvas=document.querySelector('#space-canvas canvas');
    return points.find(p=>p.key!==original&&p.visible&&p.x>330&&p.x<innerWidth-390&&p.y>145&&p.y<innerHeight-180&&document.elementFromPoint(p.x,p.y)===canvas&&points.every(q=>q===p||Math.hypot(q.x-p.x,q.y-p.y)>15));
   },candidate.key);
   check(!!alternate,'another unobstructed source point is available');
   await page.mouse.move(alternate.x,alternate.y);
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   check(await page.evaluate(k=>mathSpace.snapshot().selected===k&&!mathSpace.relativeNavigation().hover&&!document.querySelector('.space-label[data-relative-mode="hover"]:not([hidden])'),candidate.key),'a locked relation set is not replaced by pointer hover');
   await page.mouse.click(alternate.x,alternate.y);await page.mouse.move(8,8);
   await page.waitForFunction(k=>mathSpace.relativeNavigation()?.selection?.id===k.slice(5),alternate.key);
   await page.locator('#focus-card [data-action="deselect"]').click();
   await page.waitForFunction(()=>!mathSpace.snapshot().selected&&!mathSpace.relativeNavigation().hover&&!document.querySelector('.space-label[data-relative-mode]:not([hidden])'));
   check(await page.locator('.space-label.node:visible').evaluateAll(els=>els.every(el=>getComputedStyle(el).opacity!=='0.3')),'clearing lock removes related-label fading');

  url.hash='#space/node/mt_PgsHGYJMH-';await page.goto(url.href);
  await page.waitForFunction(()=>window.mathSpace?.relativeNavigation()?.selection?.id==='mt_PgsHGYJMH-');
  const selected=await page.evaluate(()=>mathSpace.relativeNavigation().selection),steps=new Map(selected.steps);
  check(steps.get('mt_WcfaSfVT33')===-3&&steps.get('mt_dmNvjroCPT')===-2&&steps.get('mt_OvyoRo47K-')===-1&&steps.get('mt_zuKAX6lcYR')===-1,'selected view retains actual merge and relative hard steps');
   check(await page.locator('#focus-card h2').textContent().then(t=>t.length>0&&!t.startsWith('当前 · ')),'selected card uses actual knowledge name without a step prefix');
  check(await page.locator('#focus-card .cylinder-compact-inspection > [data-action="relative-locate"]').count()===1&&await page.locator('#focus-card [data-action="open"]').count()===1,'upstream advice retains direct independent learning action');
  const compact=page.locator('#focus-card .relative-compact-card');
  check(await compact.locator('[data-relation-kind="before"] b').textContent()==='需要先学'&&await compact.locator('[data-relation-kind="after"] b').textContent()==='接下来可以学','relative card uses plain child-readable relationship headings');
  check(await compact.locator('[data-upstream-count]').textContent().then(t=>t==='学习这个知识需要的基础：'+(selected.steps.filter(([,step])=>step<0).length)+' 个'),'plain-language total preserves exact hard ancestor count');
  check(await compact.locator('.relative-entry-note').count()===0&&await compact.locator('.relative-recommendation').count()===1&&await compact.locator('.relative-recommendation').textContent().then(t=>t.startsWith('先看看：')),'a single named recommendation replaces the repeated prose');
  check(await compact.locator('.relative-recommendation').getAttribute('data-key')==='node:'+selected.preferred&&await compact.locator('[data-action="open"]').textContent()==='直接学这个知识','both explicit actions still target their original knowledge');
  check(await compact.locator('[data-relation-kind="thinking"][data-relation-count="0"]').count()===0,'empty thinking row does not occupy the compact card');
  check(await page.locator('#focus-card #cylinder-node-details > summary').textContent()==='更多内容和联系','additional details remain available under a plain-language disclosure');
   await page.waitForFunction(()=>document.querySelector('.space-label[data-relative-mode="selected"][data-relative-role="current"]:not([hidden])'));
   const shown=await page.locator('.space-label[data-relative-mode="selected"]:visible').evaluateAll(els=>els.map(el=>({key:el.dataset.key,priority:Number(el.dataset.relativePriority),role:el.dataset.relativeRole,name:el.querySelector('span').textContent,badge:!!el.querySelector('.relative-step-badge'),whiteSpace:getComputedStyle(el.querySelector('span')).whiteSpace})));
   check(shown.every(x=>x.whiteSpace==='nowrap'&&x.name&&!x.badge&&!/^[+−][0-9]/.test(x.name)),'selected labels display one single-line name without numbers');
   check(shown.every(x=>x.priority===(x.role==='current'?500:x.key==='node:'+selected.preferred?400:Math.abs(steps.get(x.key.slice(5)))===1?300:x.priority)),'visible required labels use fixed semantic priority');
   check(await page.locator('.relative-waypoint:visible').evaluateAll(els=>els.every(e=>e.title&&e.textContent.endsWith(e.title)&&!e.textContent.endsWith(' +1'))),'selected screen-edge navigation uses a real successor name');
  check(await page.locator('#focus-card [data-relation-kind="before"] [data-action="relative-locate"]').count()===2,'all direct prerequisites remain available in the original card');
  check(await page.locator('#focus-card [data-relation-kind="after"] [data-action="relative-locate"]').count()===selected.successors.length,'all real hard successors remain available in the original card');
  check(await page.locator('[data-relative-auxiliary]').evaluateAll(els=>els.every(e=>e.getAttribute('stroke')==='#74839a'&&e.getAttribute('opacity')==='0.28')),'selected soft connections use quiet grey lines');
  check(await page.evaluate(()=>JSON.stringify(mathSpace.snapshot().positions))===positions,'relative navigation never changes V55 coordinates');
  await page.screenshot({path:path.join(out,'relative-merge.png')});
  const action=page.locator('#focus-card .cylinder-compact-inspection > [data-action="relative-locate"]');
  const target=await action.getAttribute('data-key');
  await action.click();await page.waitForFunction(k=>mathSpace.snapshot().selected===k,target);
  check(await page.locator('#journey-surface').isHidden(),'upstream action locates instead of starting a lesson');
  await page.locator('#focus-card [data-action="deselect"]').click();await page.waitForFunction(()=>mathSpace.snapshot().selected===null);
  check(await page.locator('.relative-waypoint:visible,.space-label[data-relative-mode]:visible').count()===0,'clearing selection removes relative labels and waypoints');
  // Regression from the reported dense view: the true −1 must not disappear
  // behind distant ancestors; its purely soft rounding association is not a next step.
  await page.mouse.move(1,1);url.hash='#space/node/mt_anAe11HAEH';await page.goto(url.href);
  await page.waitForFunction(()=>window.mathSpace?.relativeNavigation()?.selection?.id==='mt_anAe11HAEH'&&document.querySelector('.space-label[data-relative-mode="selected"][data-relative-role="current"]:not([hidden])'));
  const dense=await page.evaluate(()=>mathSpace.relativeNavigation().selection);
  check(new Map(dense.steps).get('mt_yTWxkzzoOZ')===-1&&!new Map(dense.steps).has('mt_NLSfvB9vUl'),'two-step equation keeps two-step word problem as −1, not rounding association');
  check(await page.locator('.space-label[data-key="node:mt_NLSfvB9vUl"]:visible').count()===0,'soft-only rounding title is hidden until explicitly inspected');
  const direct=page.locator('.space-label[data-key="node:mt_yTWxkzzoOZ"][data-relative-mode="selected"]:visible');
  const projected=await page.evaluate(()=>mathSpace.project('node:mt_yTWxkzzoOZ'));
  if(projected.visible&&projected.x>=0&&projected.x<=1440&&projected.y>=0&&projected.y<=900){
    check(await direct.count()===1||await page.locator('.space-label[data-relative-priority]:visible').evaluateAll(els=>els.every(e=>Number(e.dataset.relativePriority)>=300)),'screen-visible −1 is placed before any nonessential remote label');
  }
  check(await page.locator('#focus-card [data-relation-id="mt_yTWxkzzoOZ"] [data-action="relative-locate"]').count()===1,'dense view retains the exact direct prerequisite as an actionable card fallback');
  await page.screenshot({path:path.join(out,'relative-two-step-equation.png')});
  url.searchParams.delete('relative');url.hash='#atlas';await page.goto(url.href);
  await page.waitForFunction(()=>window.mathSpace?.snapshot().visibleNodes.length===587&&document.querySelector('#space-app.ready'));
  check(await page.evaluate(()=>mathSpace.relativeNavigation()!==null&&JSON.stringify(mathSpace.snapshot().positions))===positions,'ordinary V55 retains relative navigation and original geometry after leaving a selection');
 }finally{await context.close();}
}

async function checkDefaultStarCup(browser){
 const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 const page=await context.newPage();
 const failedRequests=[];
 page.on('requestfailed',r=>failedRequests.push({url:r.url(),error:r.failure()?.errorText}));
 page.on('pageerror',e=>errors.push(String(e)));
 try{
  await page.goto(new URL('#space',base).href);
  await page.waitForFunction(()=>window.mathSpace?.snapshot().visibleNodes.length===587&&document.querySelector('#space-app.ready'));
  const initial=await page.evaluate(()=>mathSpace.snapshot());
  check(initial.networkVersion===55&&new URL(page.url()).searchParams.get('layout')==='55','the ordinary launcher opens the formal star cup');
  check(await page.locator('.primary-nav button').allTextContents().then(items=>items.join('/')==='探索/学习/足迹'),'native navigation remains available');
  check(await page.locator('[data-action="map-version"],.topbar [data-view],.lab,#hint-bar').count()===0,'no comparison, tuning panel or permanent hover hint');
  check(await page.locator('[data-action="network-view"]:visible').count()===0,'no exposed row of camera presets in the resting map');
  await page.screenshot({path:path.join(out,'star-cup-home.png')});

  // Use an unobstructed, isolated projected point with source-backed prerequisites.
  const candidate=await page.evaluate(async()=>{
    const {edges}=await (await fetch('./data/atlas.json')).json();
    const points=mathSpace.snapshot().positions.filter(o=>o.key.startsWith('node:')).map(o=>({key:o.key,...mathSpace.project(o.key)}));
    const canvas=document.querySelector('#space-canvas canvas');
    return points.find(p=>p.visible&&p.x>300&&p.x<innerWidth-170&&p.y>130&&p.y<innerHeight-165&&
      document.elementFromPoint(p.x,p.y)===canvas&&edges.some(e=>e.strength==='hard'&&'node:'+e.topicId===p.key&&edges.some(f=>f.strength==='hard'&&f.topicId===e.prerequisiteId))&&
      points.every(q=>q===p||Math.hypot(q.x-p.x,q.y-p.y)>15));
  });
  check(!!candidate,'a real node with a multi-hop hard prerequisite can be reached directly on the formal canvas');
  const untouched=await page.evaluate(()=>({url:location.href,record:localStorage.getItem('math-explorer-v2')}));
  await page.mouse.move(candidate.x,candidate.y);
  await page.waitForFunction(key=>mathSpace.hoverPreview().key===key,candidate.key);
  const preview=await page.evaluate(()=>({hover:mathSpace.hoverPreview(),selection:mathSpace.snapshot().selected}));
  const atlas=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../dist/data/atlas.json')));
  const id=candidate.key.slice(5),direct=atlas.edges.filter(e=>e.prerequisiteId===id||e.topicId===id);
  const edgeKey=(a,b)=>a+'>'+b;
  const expectedDirect=direct.map(e=>edgeKey('node:'+e.prerequisiteId,'node:'+e.topicId)).sort();
  const upstream=new Set([id]);
  for(const topic of upstream)for(const edge of atlas.edges)if(edge.topicId===topic&&edge.strength==='hard')upstream.add(edge.prerequisiteId);
  const expectedLock=atlas.edges.filter(e=>direct.includes(e)||e.strength==='hard'&&upstream.has(e.prerequisiteId)&&upstream.has(e.topicId)).map(e=>edgeKey(e.prerequisiteId,e.topicId)).sort();
  check(preview.selection===null&&JSON.stringify(preview.hover.edges.map(e=>edgeKey(e.from.replace(/^node:/,''),e.to.replace(/^node:/,''))).sort())===JSON.stringify(expectedLock),'ordinary hover previews the exact hard ancestor chain and real direct links without selecting');
  const hoverCard=page.locator('#cylinder-hover-inspector'),lockCard=page.locator('#focus-card');
  await page.waitForFunction(()=>window.mathSpace.relativeNavigation()?.hover&&document.querySelector('.space-label[data-relative-mode="hover"][data-relative-role="current"]:not([hidden])'));
  await page.waitForFunction(()=>mathSpace.cylinder().presentation.focusHaloStyle.state==='hover'&&mathSpace.cylinder().presentation.focusHaloStyle.visible);
  const hoverHalo=await page.evaluate(()=>mathSpace.cylinder().presentation.focusHaloStyle);
  const readRows=loc=>loc.locator('[data-relation-kind]').evaluateAll(rows=>rows.map(row=>({kind:row.dataset.relationKind,count:Number(row.dataset.relationCount),ids:[...row.querySelectorAll('[data-relation-id]')].map(el=>el.dataset.relationId)})));
  const unique=values=>[...new Set(values)];
  const thinking=new Set(atlas.nodes.filter(n=>n.domainId==='thinking').map(n=>n.id));
  const expectedRows=[
   {kind:'before',ids:unique(direct.filter(e=>e.strength==='hard'&&e.topicId===id).map(e=>e.prerequisiteId))},
   {kind:'after',ids:unique(direct.filter(e=>e.strength==='hard'&&e.prerequisiteId===id).map(e=>e.topicId))},
   {kind:'thinking',ids:unique(direct.map(e=>e.topicId===id?e.prerequisiteId:e.topicId).filter(other=>thinking.has(other)!==thinking.has(id)))}
  ].filter(row=>row.kind!=='thinking'||row.ids.length).map(row=>({kind:row.kind,count:row.ids.length,ids:row.kind==='thinking'?row.ids.slice(0,3):row.ids}));
  check(await page.evaluate(()=>mathSpace.relativeNavigation().hover.steps.some(([,step])=>step<-1)),'ordinary hover exposes real multi-hop prerequisite steps');
  check(await hoverCard.isHidden()&&await lockCard.isHidden(),'ordinary hover shows only map route marks, not a competing detail card or actions');
  check(JSON.stringify(await page.evaluate(()=>({url:location.href,record:localStorage.getItem('math-explorer-v2')})))===JSON.stringify(untouched),'hover leaves URL and learning storage exactly unchanged');
  const readEdges=()=>page.locator('.spatial-focus-links path[data-relation-depth="1"]:not([data-relative-auxiliary])').evaluateAll(paths=>paths.map(p=>({from:p.dataset.relationFrom,to:p.dataset.relationTo,width:Number(p.getAttribute('stroke-width')),opacity:Number(p.getAttribute('opacity'))})));
  const hoverEdges=await readEdges();
  check(hoverEdges.length>0,'the real hover draws at least one source direct line');
  await page.screenshot({path:path.join(out,'star-cup-hover.png')});
  await page.mouse.move(8,8);
  await page.waitForFunction(()=>!mathSpace.hoverPreview().key);
  check((await page.evaluate(()=>mathSpace.hoverPreview())).edges.length===0,'leaving an unlocked point clears its temporary relations');
  await hoverCard.waitFor({state:'hidden'});
  await page.waitForFunction(()=>!mathSpace.cylinder().presentation.focusHaloStyle.visible);
  check(await lockCard.isHidden(),'pointer exit removes the temporary card and halo');
  await page.mouse.click(candidate.x,candidate.y);
  await page.mouse.move(8,page.viewportSize().height-10);
  await page.waitForFunction(key=>mathSpace.snapshot().selected===key&&mathSpace.snapshot().cylinderLocked,candidate.key);
  const locked=await page.evaluate(()=>mathSpace.snapshot());
  check(JSON.stringify(locked.focusFilterEdges.map(e=>edgeKey(e.from,e.to)).sort())===JSON.stringify(expectedLock),'the lock retains all hard ancestors and direct relations after the pointer leaves');
  check(expectedLock.length>expectedDirect.length,'the exercised source really has indirect prerequisite edges');
  await page.waitForFunction(()=>mathSpace.cylinder().presentation.focusHaloStyle.state==='locked'&&mathSpace.cylinder().presentation.focusHaloStyle.visible);
  const lockHalo=await page.evaluate(()=>mathSpace.cylinder().presentation.focusHaloStyle);
  check(lockHalo.radiusPx>hoverHalo.radiusPx&&lockHalo.strokePx>hoverHalo.strokePx&&lockHalo.opacity>hoverHalo.opacity,'the actual lock halo is larger, thicker and brighter than the actual hover halo');
  await lockCard.waitFor({state:'visible'});
  check(await hoverCard.isHidden()&&await lockCard.getAttribute('data-focus-presentation')==='locked'&&await lockCard.locator('.focus-heading .overline').textContent()==='已选中 · 知识点','one persistent information card replaces hover');
  check(JSON.stringify(await readRows(lockCard))===JSON.stringify(expectedRows)&&Number(await lockCard.locator('[data-upstream-count]').getAttribute('data-upstream-count'))===upstream.size-1,'selected card presents all exact direct hard names and unique ancestors');
  check(await lockCard.locator('.star-cup-lock-progress').isVisible()&&await lockCard.locator('[data-action="open"]:visible').count()===1&&await lockCard.locator('#cylinder-node-details > summary').isVisible(),'only the locked card shows learning status, one direct learning action and additional details');
  await page.locator('.spatial-focus-links path[data-relation-depth="1"]').first().waitFor({state:'attached'});
  const lockEdges=await readEdges();
  check(hoverEdges.every(h=>lockEdges.some(l=>l.from===h.from&&l.to===h.to&&l.width>h.width&&l.opacity>h.opacity)),'same rendered direct hard edges strengthen on lock without changing source endpoints');
  const originalRecord=await page.evaluate(()=>JSON.parse(localStorage.getItem('math-explorer-v2')||'{}').lessons||{});
  check(JSON.stringify(locked.positions)===JSON.stringify(initial.positions),'hover and lock preserve every world coordinate');
  for(const name of ['position','target']){
    const distance=Math.hypot(...locked[name].map((v,i)=>v-initial[name][i]));
    check(distance<1e-7,'hover and lock preserve camera '+name+' (distance '+distance+')');
  }
  check(locked.cameraZoom===initial.cameraZoom,'hover and lock preserve camera zoom');
  await page.screenshot({path:path.join(out,'star-cup-locked.png')});
  const alternate=await page.evaluate(original=>{
   const points=mathSpace.snapshot().positions.filter(o=>o.key.startsWith('node:')).map(o=>({key:o.key,...mathSpace.project(o.key)}));
   const canvas=document.querySelector('#space-canvas canvas');
   return points.find(p=>p.key!==original&&p.visible&&p.x>320&&p.x<innerWidth-385&&p.y>145&&p.y<innerHeight-180&&document.elementFromPoint(p.x,p.y)===canvas&&points.every(q=>q===p||Math.hypot(q.x-p.x,q.y-p.y)>15));
  },candidate.key);
  check(!!alternate,'another real unobstructed node is available while locked');
  await page.mouse.move(alternate.x,alternate.y);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  check(await page.evaluate(({a,b})=>mathSpace.snapshot().selected===a&&mathSpace.snapshot().cylinderLocked&&!mathSpace.hoverPreview().key&&!document.querySelector('.space-label[data-key="'+b+'"]')?.classList.contains('hovered'),{a:candidate.key,b:alternate.key}),'pointer over another point cannot replace lock or leak a transient label');
  check(await hoverCard.isHidden(),'locked selection does not open a competing preview card');
  await page.mouse.click(alternate.x,alternate.y);
  await page.waitForFunction(key=>mathSpace.snapshot().selected===key&&mathSpace.snapshot().cylinderLocked,alternate.key);
  check(await lockCard.getAttribute('data-current-key')===alternate.key,'click switches to the new lock rather than just hovering');
  await page.mouse.click(alternate.x,alternate.y);
  await page.waitForFunction(()=>mathSpace.snapshot().selected===null);
  check(await lockCard.isHidden(),'a second click on the same point cancels the lock');
  await page.mouse.click(candidate.x,candidate.y);
  await page.waitForFunction(key=>mathSpace.snapshot().selected===key&&mathSpace.snapshot().cylinderLocked,candidate.key);
  const blank=await page.evaluate(()=>{
   const points=mathSpace.snapshot().positions.filter(o=>o.key.startsWith('node:')).map(o=>mathSpace.project(o.key)).filter(p=>p.visible);
   const canvas=document.querySelector('#space-canvas canvas');
   for(let y=145;y<innerHeight-180;y+=40)for(let x=330;x<innerWidth-385;x+=40)
     if(document.elementFromPoint(x,y)===canvas&&points.every(p=>Math.hypot(p.x-x,p.y-y)>25))return{x,y};
   return null;
  });
  check(!!blank,'a true empty canvas area is available');
  await page.mouse.click(blank.x,blank.y);
  await page.waitForFunction(()=>mathSpace.snapshot().selected===null);
  check(await lockCard.isHidden(),'clicking empty canvas cancels the lock');
  // Also test the real zero-upstream knowledge shown in the user screenshot.
  const root='node:mt_WcfaSfVT33';
  await page.locator('[data-action="search"]').click();
  await page.locator('#search-input').fill(root.slice(5));
  await page.locator('#search-results [data-key="'+root+'"]').click();
  await page.waitForFunction(key=>mathSpace.snapshot().selected===key&&mathSpace.snapshot().cylinderLocked,root);
  check(Number(await lockCard.locator('[data-upstream-count]').getAttribute('data-upstream-count'))===0,'the screenshot knowledge genuinely reports zero hard ancestors');
  await page.screenshot({path:path.join(out,'star-cup-root-lock.png')});
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>mathSpace.snapshot().selected===null);
  check(await lockCard.isHidden(),'Escape cancels selection without an extra state');
  check(JSON.stringify(await page.evaluate(()=>JSON.parse(localStorage.getItem('math-explorer-v2')||'{}').lessons||{}))===JSON.stringify(originalRecord),'exploring and switching locks creates no lesson attempts or work');
  await page.mouse.click(candidate.x,candidate.y);
  await page.locator('#focus-card [data-action="open"]:visible').first().click();
  const frame=page.frameLocator('#journey-frame');
  await frame.locator('body[data-workbench-shell="fixed"] #workbench-stage').waitFor({timeout:45000});
  const lessonURL=await frame.locator('body').evaluate(el=>el.ownerDocument.URL);
  check(new URL(lessonURL).pathname.endsWith('/learn.html')&&!!new URL(lessonURL).hash,'node opens an identified native lesson');
  const lessonDocument=await frame.locator('body').elementHandle();
  const foreground=page.locator('#workbench-focus-toggle');
  await foreground.click();
  await page.waitForFunction(()=>document.body.dataset.workbenchForeground==='map'&&!mathSpace.snapshot().journeySuspended);
  await foreground.click();
  await page.waitForFunction(()=>document.body.dataset.workbenchForeground==='learn');
  check(await frame.locator('body').evaluate((body,original)=>body===original,lessonDocument),'observing the map and returning keeps the active lesson mounted and running');
  await page.locator('#workbench-later').click();
  await page.waitForFunction(()=>mathSpace.snapshot().journeySuspended);
  const otherKey=['node:mt_TqDq6jyOmL','node:mt_Ep7TDFuYUa'].find(key=>key!==candidate.key);
  const sessionId=new URL(lessonURL).hash.slice(1);
  const beforeParked=await page.evaluate(id=>{const s=JSON.parse(localStorage.getItem('math-explorer-v2'));return s.lessons[id]||s.daily.bridges[id];},sessionId);
  await page.locator('[data-action="search"]').click();
  await page.locator('#search-input').fill(otherKey.slice(5));
  await page.locator('#search-results [data-key="'+otherKey+'"]').click();
  await page.waitForFunction(key=>{const s=mathSpace.snapshot();return s.selected===key&&s.journeyOpen&&s.journeySuspended;},otherKey);
  check(await frame.locator('body').evaluate((body,original)=>body===original,lessonDocument),'selecting different knowledge after pause retains the live original lesson');
  const afterParked=await page.evaluate(id=>{const s=JSON.parse(localStorage.getItem('math-explorer-v2'));return s.lessons[id]||s.daily.bridges[id];},sessionId);
  check(!!beforeParked&&JSON.stringify(beforeParked)===JSON.stringify(afterParked),'map-only selection does not change the parked lesson record');
  await page.locator('[data-action="nav-learn"]').click();
  await page.waitForFunction(()=>mathSpace.snapshot().journeyOpen&&!mathSpace.snapshot().journeySuspended);
  check(await frame.locator('body').evaluate((body,original)=>body===original,lessonDocument),'the original native lesson resumes from the star cup');
  await page.locator('#workbench-later').click();
  await page.locator('[data-action="nav-trail"]').click();
  await page.locator('#utility-drawer[data-surface="trail"]').waitFor();
  await page.waitForFunction(()=>document.querySelector('#utility-frame').contentWindow.location.hash==='#trail');
  await page.locator('[data-action="nav-explore"]').click();
  await page.waitForFunction(()=>mathSpace.snapshot().networkVersion===55&&mathSpace.snapshot().journeySuspended);
  check(await page.locator('#utility-drawer').isHidden(),'returning from footprints reveals the map with the lesson parked');
  const release=fs.readFileSync(path.resolve(__dirname,'../dist/sw.js'),'utf8').match(/^const CACHE = '([^']+)';/m)[1];
  await page.waitForFunction(async release=>{
    if(navigator.serviceWorker.controller?.state!=='activated')return false;
    const cache=await caches.open(release);
    const assets=['./spatial-cylinder-visuals.js','./learning/workbench-presentation.js','./learn.html'];
    return (await Promise.all(assets.map(asset=>cache.match(new URL(asset,location.href))))).every(Boolean);
  },release,{timeout:90000});
  await context.setOffline(true);
  await page.reload();
  await page.waitForFunction(key=>{const s=window.mathSpace?.snapshot();return s?.networkVersion===55&&s.journeyOpen&&s.journeySuspended&&s.selected===key;},otherKey);
  await page.locator('[data-action="nav-learn"]').click();
  await frame.locator('#workbench-stage').waitFor();
  check(await frame.locator('body').evaluate(body=>body.ownerDocument.URL)===lessonURL,'reloading offline restores the same parked native lesson');
  await context.setOffline(false);
 }catch(error){
  await page.screenshot({path:path.join(out,'star-cup-failure.png')}).catch(()=>{});
  console.error(JSON.stringify({url:page.url(),failedRequests,errors}));
  throw error;
 }finally{await context.close();}
}
async function checkStarCupGuide(browser){
 const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));
 const snap=()=>page.evaluate(()=>mathSpace.snapshot()),cue=()=>page.locator('#guide-cues [data-action="guide-visit"]').first();
 const hover=page.locator('#cylinder-hover-inspector'),card=page.locator('#focus-card');
 const rows=loc=>loc.locator('[data-relation-kind]').evaluateAll(es=>es.map(e=>[e.dataset.relationKind,e.dataset.relationCount,[...e.querySelectorAll('[data-relation-id]')].map(x=>x.dataset.relationId)]));
 const atlas=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../dist/data/atlas.json')));
 const verifyLock=async key=>{
  const id=key.slice(5),upstream=new Set([id]);
  for(const topic of upstream)for(const e of atlas.edges)if(e.strength==='hard'&&e.topicId===topic)upstream.add(e.prerequisiteId);
  check(Number(await card.locator('[data-upstream-count]').getAttribute('data-upstream-count'))===upstream.size-1,'guide reports actual unique hard ancestors of '+key);
  const expected=atlas.edges.filter(e=>e.prerequisiteId===id||e.topicId===id||e.strength==='hard'&&upstream.has(e.prerequisiteId)&&upstream.has(e.topicId)).map(e=>e.prerequisiteId+'>'+e.topicId).sort();
  check(JSON.stringify((await snap()).focusFilterEdges.map(e=>e.from+'>'+e.to).sort())===JSON.stringify(expected),'guide lock contains exact direct and upstream source edges of '+key);
  return upstream.size-1;
 };
 const readLines=()=>page.locator('.spatial-focus-links path[data-relation-depth="1"]').evaluateAll(es=>es.map(e=>({from:e.dataset.relationFrom,to:e.dataset.relationTo,width:Number(e.getAttribute('stroke-width')),opacity:Number(e.getAttribute('opacity'))})));
 try{
  await page.goto(new URL('#space',base).href);
  await page.waitForFunction(()=>window.mathSpace?.snapshot().visibleNodes.length===587&&document.querySelector('#space-app.ready'));
  const initial=await snap();
  // V55 retains the original guide entry inside the on-demand view options.
  const options=page.locator('#network-guide .cylinder-extra-tools');
  check(await options.locator(':scope > summary').isVisible(),'formal map exposes its native view options');
  check(!(await options.evaluate(el=>el.open)),'view options remain collapsed by default');
  await options.locator(':scope > summary').click();
  await page.locator('[data-action="guide-start"]:visible').click();
  await page.waitForFunction(()=>mathSpace.snapshot().guide?.step===0);
  check((await snap()).guide.observationKey===null&&await card.isHidden(),'V55 guide orientation does not invent a selected knowledge');
  const other=await page.evaluate(()=>{
   const points=mathSpace.snapshot().positions.filter(o=>o.key.startsWith('node:')).map(o=>({key:o.key,...mathSpace.project(o.key)}));
   const canvas=document.querySelector('#space-canvas canvas');
   return points.find(p=>p.visible&&p.x>340&&p.x<innerWidth-380&&p.y>160&&p.y<innerHeight-165&&document.elementFromPoint(p.x,p.y)===canvas&&points.every(q=>q===p||Math.hypot(q.x-p.x,q.y-p.y)>15));
  });
  check(!!other,'an actual non-target source node is reachable during orientation');
  await page.mouse.move(other.x,other.y);await hover.waitFor({state:'visible'});
  await page.waitForFunction(key=>mathSpace.hoverPreview().key===key,other.key);
  await page.mouse.click(other.x,other.y);
  check((await snap()).guide.step===0&&(await snap()).guide.observationKey===null&&await card.isHidden(),'non-target source node can be inspected but cannot advance or select');
  await page.mouse.move(8,8);
  const orientation=cue();
  await orientation.waitFor({state:'visible'});
  check((await orientation.getAttribute('data-key')).startsWith('theme:'),'formal map offers the original real domain entrance even when its decorative label is near the upper boundary');
  await orientation.click();
  await page.waitForFunction(()=>mathSpace.snapshot().guide?.step===1);
  check((await snap()).guide.observationKey===null,'guide anchor is not a user lock');
  const firstKey=await cue().getAttribute('data-key');
  await cue().hover();await hover.waitFor({state:'visible'});
  await page.waitForFunction(()=>mathSpace.cylinder().presentation.focusHaloStyle.state==='hover');
  const firstRows=await rows(hover),weak=await page.evaluate(()=>mathSpace.cylinder().presentation.focusHaloStyle),weakLines=await readLines();
  check(await hover.locator('button,a,[data-upstream-count]').count()===0,'guided hover uses passive direct summary');
  await page.screenshot({path:path.join(out,'star-cup-guide-hover.png')});
  await page.mouse.move(8,8);await hover.waitFor({state:'hidden'});
  check((await snap()).guide.observationKey===null,'pointer exit retains guide without a lock');
  await cue().click();await card.waitFor({state:'visible'});
  await page.waitForFunction(()=>mathSpace.cylinder().presentation.focusHaloStyle.state==='locked');
  const strong=await page.evaluate(()=>mathSpace.cylinder().presentation.focusHaloStyle),strongLines=await readLines();
  check((await snap()).guide.observationKey===firstKey&&await card.getAttribute('data-current-key')===firstKey,'permitted target creates one persistent lock');
  check(JSON.stringify(await rows(card))===JSON.stringify(firstRows)&&await verifyLock(firstKey)===0,'root lock adds zero ancestors without changing direct summary');
  check(strong.radiusPx>weak.radiusPx&&strong.strokePx>weak.strokePx&&strong.opacity>weak.opacity,'guide uses the same stronger actual lock halo');
  check(weakLines.length>0&&weakLines.every(h=>strongLines.some(l=>l.from===h.from&&l.to===h.to&&l.width>h.width&&l.opacity>h.opacity)),'same rendered guide direct source edges strengthen on selection');
  check(await card.locator('.star-cup-lock-progress').isVisible()&&await card.locator('[data-action="guide-learn"]:visible').count()===1&&await page.locator('#guide-panel [data-action="guide-learn"]').count()===0,'one selected knowledge learning action replaces anchor action');
  await page.screenshot({path:path.join(out,'star-cup-guide-root-lock.png')});
  const secondKey=await cue().getAttribute('data-key');
  await cue().hover();
  check((await snap()).guide.observationKey===firstKey&&await hover.isHidden(),'hovering another permitted target does not replace lock');
  await cue().click();await page.waitForFunction(key=>mathSpace.snapshot().guide?.observationKey===key,secondKey);
  check(await card.getAttribute('data-current-key')===secondKey&&await page.locator('[data-action="guide-step"][data-step="2"]').isEnabled(),'next permitted click switches lock and preserves original readiness');
  await verifyLock(secondKey);
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>mathSpace.snapshot().guide?.observationKey===null);
  check(await card.isHidden()&&await page.locator('[data-action="guide-step"][data-step="2"]').isEnabled(),'Escape clears observation without undoing guide task');
  await page.locator('[data-action="guide-step"][data-step="2"]').click();
  await page.waitForFunction(()=>mathSpace.snapshot().guide?.step===2);
  const forkKey=await cue().getAttribute('data-key');
  await cue().click();await card.waitFor({state:'visible'});
  check(await verifyLock(forkKey)>=2,'branch exercises multi-level source prerequisites');
  const fork=await snap();
  check(fork.guide.observationKey&&JSON.stringify(fork.positions)===JSON.stringify(initial.positions),'new step permits fresh lock on unchanged coordinates');
  for(const name of ['position','target'])check(Math.hypot(...fork[name].map((v,i)=>v-initial[name][i]))<1e-7,'guide hover, lock and step preserve camera '+name);
  check(fork.cameraZoom===initial.cameraZoom,'guide lock preserves camera zoom');
  await page.screenshot({path:path.join(out,'star-cup-guide-branch-lock.png')});
  await card.locator('[data-action="deselect"]').click();
  check(await card.isHidden()&&(await snap()).guide.step===2,'close card clears selection without leaving guide');
  const nextKey=await cue().getAttribute('data-key');
  await cue().click();await card.waitFor({state:'visible'});
  check(await card.getAttribute('data-current-key')===nextKey&&await page.locator('[data-action="guide-step"][data-step="3"]').isEnabled(),'second branch remains available after cancelling');
  const expectedLesson=await page.evaluate(async key=>(await import('./learning/catalog.js')).lessonForTopic(key.slice(5)),nextKey);
  check(typeof expectedLesson==='string'&&expectedLesson.length>0,'selected guide node has a real catalog lesson');
  await card.locator('[data-action="guide-learn"]').click();
  const frame=page.frameLocator('#journey-frame');
  await frame.locator('#workbench-stage').waitFor({timeout:45000});
  // The HTML workbench shell is visible before the asynchronous lesson module
  // has fetched its source, opened the activity and exposed mathLesson.
  await page.waitForFunction(id=>{
   const child=document.querySelector('#journey-frame').contentWindow;
   return child?.location.hash==='#'+id&&child.mathLesson?.snapshot()?.id===id;
  },expectedLesson,{timeout:45000});
  check(await page.evaluate(id=>document.querySelector('#journey-frame').contentWindow.mathLesson?.snapshot()?.id===id,expectedLesson),'selected branch opens its actual native lesson');
  check((await snap()).guideSuspended,'opening selected lesson suspends rather than destroys guide');
  await page.locator('[data-action="close-journey"]:visible').click();
  await page.waitForFunction(()=>mathSpace.snapshot().guide?.step===2);
  check((await snap()).guide.observationKey===null&&await card.isHidden(),'return from actual lesson restores guide step, not stale lock');
  await page.locator('[data-action="guide-exit"]').click();
  check((await snap()).guide===null,'guide exit restores ordinary map permissions');
 }catch(error){
  const diagnostic=await page.evaluate(()=>({guide:window.mathSpace?.snapshot().guide,guideSuspended:window.mathSpace?.snapshot().guideSuspended,lesson:(()=>{const f=document.querySelector('#journey-frame'),d=f?.contentDocument;return {url:f?.contentWindow?.location.href,snapshot:f?.contentWindow?.mathLesson?.snapshot?.(),warning:d?.querySelector('#storage-warning')?.textContent,warningHidden:d?.querySelector('#storage-warning')?.hidden};})(),pose:window.mathSpace?.motion(),cues:[...document.querySelectorAll('#guide-cues .guide-cue')].map(el=>({key:el.dataset.key,action:el.dataset.action,hidden:el.hidden,text:el.textContent,projection:mathSpace.project(el.dataset.key),rect:el.getBoundingClientRect().toJSON()})),hover:document.querySelector('#cylinder-hover-inspector')?.outerHTML,card:document.querySelector('#focus-card')?.outerHTML?.slice(0,2000)})).catch(()=>null);
  console.error('V55_GUIDE_FAILURE '+JSON.stringify(diagnostic));
  await page.screenshot({path:path.join(out,'star-cup-guide-failure.png')}).catch(()=>{});throw error;
 }
 finally{await context.close();}
}
async function checkLegacyWorkspaceMigration(browser){
 for(const layout of [53,54]){
  const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const page=await ctx.newPage();
  page.on('pageerror',e=>errors.push(String(e)));
  try{
   const lessonKey='node:mt_TqDq6jyOmL',otherKey='node:mt_Ep7TDFuYUa';
   const legacyKey=layout===53?'math-explorer-network-relationship-view-v1':'math-explorer-network-cylinder-view-v1';
   const stateKey='math-explorer-v2',starKey='math-explorer-network-star-cup-view-v1';
   await page.goto(base+'?world=network&layout='+layout+'&surface=learn#space/node/'+lessonKey.slice(5));
   const child=page.frameLocator('#journey-frame');
   await page.waitForFunction(v=>window.mathSpace?.snapshot().networkVersion===v&&document.querySelector('#journey-frame').contentWindow.mathLesson?.snapshot()?.id==='decimal',layout);
   await child.locator('#actions [data-do="check"]').click();
   for(let i=0;i<7;i++)await child.locator('#work [data-do="row-fill"]').click();
   await child.locator('#work [data-field="decimal"]').fill('0.7');
   const before=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).lessons.decimal,stateKey);
   check(before.cases[0].attempts.length===1,'V'+layout+' records a real wrong attempt before migration');
   // B was selected while learning on V53, or after pausing on V54.
   if(layout===53){
    await page.locator('#workbench-focus-toggle').click();
    await page.locator('[data-action="search"]').click();
    await page.locator('#search-input').fill(otherKey.slice(5));
    await page.locator('#search-results [data-key="'+otherKey+'"]').click();
   }
   await page.locator('#workbench-later').click();
   await page.waitForFunction(()=>mathSpace.snapshot().journeySuspended);
   if(layout===54){
    await page.locator('[data-action="search"]').click();
    await page.locator('#search-input').fill(otherKey.slice(5));
    await page.locator('#search-results [data-key="'+otherKey+'"]').click();
   }
   await page.waitForFunction(({key,otherKey})=>{const v=JSON.parse(localStorage.getItem(key));return v?.sessionId==='decimal'&&v.journeySuspended&&v.selected===otherKey;},{key:legacyKey,otherKey});
   check(await page.evaluate(key=>localStorage.getItem(key)===null,starKey),'fresh V'+layout+' profile has no V55 view yet');
   await page.goto(new URL('#space',base).href);
   await page.waitForFunction(key=>{const s=window.mathSpace?.snapshot();return s?.networkVersion===55&&s.journeyOpen&&s.journeySuspended&&s.selected===key;},otherKey);
   await page.locator('[data-action="nav-learn"]').click();
   await page.waitForFunction(()=>document.querySelector('#journey-frame').contentWindow.mathLesson?.snapshot()?.id==='decimal'&&!mathSpace.snapshot().journeySuspended);
   check(await child.locator('#work [data-field="decimal"]').inputValue()==='0.7','V'+layout+' pending correction restored through first V55 entry');
   const after=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).lessons.decimal,stateKey);
   const work=r=>({index:r.index,view:r.view,models:r.models,cases:r.cases,draft:r.draft,notes:r.notes});
   check(JSON.stringify(work(before))===JSON.stringify(work(after)),'V'+layout+' original checked history and unsubmitted work survive V55 migration');
   check(await page.evaluate(({key,otherKey})=>{const v=JSON.parse(localStorage.getItem(key));return v?.sessionId==='decimal'&&v.journeySuspended&&v.selected===otherKey;},{key:legacyKey,otherKey}),'V'+layout+' legacy view remains separately recoverable');
  }finally{await ctx.close();}
 }
}
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({headless:true,executablePath:process.env.MATH_BROWSER_EXECUTABLE,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
 const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));
 const snap=()=>page.evaluate(()=>mathSpace.snapshot());
 try{
  await checkDefaultStarCup(browser);
  await checkRelativeNavigation(browser);
  await checkStarCupGuide(browser);
  await checkLegacyWorkspaceMigration(browser);
  await page.goto(base+'?world=network&layout=53#atlas');
  await page.waitForFunction(()=>window.mathSpace&&mathSpace.snapshot().visibleNodes.length===537);
  const full=await snap();
  check(full.selected===null&&full.globalCoordinates,'explicit overview is the complete fixed-coordinate map');
  check(await page.locator('#network-legend [data-action="network-theme"]').count()===5,'all five thematic directions have names and entry points');
  check(await page.locator('.space-label.theme:visible').count()>=3,'theme labels are anchored in the spatial map');
  check(await page.locator('.space-label.theme:visible').evaluateAll(labels=>labels.every(el=>{
   const name=el.querySelector('span'),container=el.getBoundingClientRect(),text=name?.getBoundingClientRect();
   return !!text&&text.right<=container.right-7&&el.scrollWidth<=el.clientWidth+2;
  })),'full-map themes display complete names rather than ellipses');
  check(full.backgroundEdgesVisible,'full view has a genuine relation outline');
  check(full.structureMode==='origin','overview defaults to one grounded structure instead of three competing motifs');
  check(full.structureExamples.length===3&&full.structureExamples.every(p=>p.edges.length>=2),'three source-derived motifs are available');
  check(await page.locator('#overview-structure-controls').isVisible(),'purposeful overview lens controls are visible');
  const graph=await page.evaluate(async()=>{
    const atlas=await(await fetch('./data/atlas.json')).json(),snapshot=mathSpace.snapshot();
    const hard=new Set(atlas.edges.filter(e=>e.strength==='hard').map(e=>e.prerequisiteId+'>'+e.topicId));
    return snapshot.structureExamples.every(p=>p.edges.every(e=>hard.has(e.from+'>'+e.to)));
  });
  check(graph,'every prominent line belongs to a real hard prerequisite edge');
  await page.waitForFunction(()=>document.querySelectorAll('.overview-structure-lines .structure-path.origin').length>=2);
  const pathCount=await page.locator('.overview-structure-lines .structure-path').count();
  check(pathCount>=2&&pathCount<50,'one genuine structural motif is visible without showing the other paths');
  check(await page.locator('.overview-structure-lines .structure-path:not(.origin)').count()===0,'other motifs are initially hidden');
  check(await page.locator('.space-label.node:visible').count()<=4,'overview does not show hundreds of incidental knowledge names');
  check(await page.locator('.space-label.node.structure-landmark:visible').count()>=1,'the structure offers named source-node anchors');

  const initial=JSON.stringify(full.positions);
  await page.screenshot({path:path.join(out,'01-overview.png')});
  for(const role of ['origin','fork','join']){
    await page.locator('[data-action="overview-structure"][data-structure="'+role+'"]').click();
    await page.waitForFunction(r=>mathSpace.snapshot().structureMode===r,role);
    await page.waitForFunction(r=>document.querySelectorAll('.overview-structure-lines .structure-path.'+r).length>=2,role);
    check(await page.locator('.overview-structure-lines .structure-path.'+role).count()>=2,'specific '+role+' motif remains a real multi-edge path');
    await page.waitForFunction(r=>[...document.querySelectorAll('.overview-structure-lines .structure-path')].every(p=>p.classList.contains(r)),role);
    check(await page.locator('.overview-structure-lines .structure-path:not(.'+role+')').count()===0,'the selected lens filters unrelated example paths');
    await page.screenshot({path:path.join(out,'02-'+role+'-motif.png')});
  }
  await page.locator('[data-action="overview-structure"][data-structure="off"]').click();
  await page.waitForFunction(()=>mathSpace.snapshot().structureMode==='off'&&document.querySelectorAll('.overview-structure-lines .structure-path').length===0);
  check(await page.locator('.overview-structure-lines .structure-path').count()===0,'all-dots mode restores the unannotated point cloud');
  await page.screenshot({path:path.join(out,'03-all-dots-comparison.png')});
  await page.locator('[data-action="overview-structure"][data-structure="all"]').click();
  await page.waitForFunction(()=>mathSpace.snapshot().structureMode==='all'&&document.querySelectorAll('.overview-structure-lines .structure-path').length>=12);
  const shells=page.locator('[data-action="overview-shells"]');
  if(full.overviewShellCount){
   check(await shells.isVisible(),'eligible group shells have a user-controlled preview');
   check(!full.overviewShellsEnabled,'group shells start switched off to avoid misleading borders');
   await shells.click();await page.waitForFunction(()=>mathSpace.snapshot().overviewShellsVisible);
   check((await snap()).overviewShellsEnabled,'user can inspect selected real spatial group shells');
   await page.screenshot({path:path.join(out,'02-optional-shells.png')});
   await shells.click();await page.waitForFunction(()=>!mathSpace.snapshot().overviewShellsVisible);
  }else check(await shells.isHidden(),'no shell is drawn when grouping fails conservative evidence checks');
  await page.locator('[data-action="edge-display"][data-edge-display="all"]').click();
  check((await snap()).backgroundEdges===1080,'complete 808 hard plus 272 soft domain edges remain queryable');
  await page.locator('[data-action="edge-display"][data-edge-display="outline"]').click();
  check((await snap()).backgroundEdges===508,'simplified background remains source-backed');
  await page.locator('[data-action="search"]').click();await page.locator('#search-input').fill('mt_WcfaSfVT33');
  await page.locator('#search-results [data-key="node:mt_WcfaSfVT33"]').click();
  await page.waitForFunction(()=>mathSpace.snapshot().selected==='node:mt_WcfaSfVT33');
  const focused=await snap();check(focused.visibleNodes.length===537&&focused.backgroundEdgesVisible,'selection highlights local links without hiding any panorama knowledge');
  check(JSON.stringify(focused.positions)===initial,'focus and outline toggle never change source coordinates');
  check(await page.locator('[data-action="overview-shells"]').isHidden(),'group preview does not compete with focused exploration');
  await page.locator('#local-overview-exit').click();
  await page.waitForFunction(()=>mathSpace.snapshot().selected===null&&mathSpace.snapshot().visibleNodes.length===537);
  check(JSON.stringify((await snap()).positions)===initial,'return restores exactly the same 3D coordinate data');
  await page.screenshot({path:path.join(out,'04-return-overview.png')});
  for(const layout of [53,54]){
    await page.goto(base+'?world=network&layout='+layout+'#atlas');
    await page.waitForFunction(v=>window.mathSpace?.snapshot().networkVersion===v,layout);
     check(await page.evaluate(()=>mathSpace.relativeNavigation())===null,'legacy V'+layout+' has no relative navigation changes');
    await page.locator('[data-action="menu"]').click();
    await page.locator('#menu-popover [data-action="formal-map"]').click();
    await page.waitForFunction(()=>window.mathSpace?.snapshot().networkVersion===55);
    check(new URL(page.url()).searchParams.get('layout')==='55'&&await page.locator('[data-action="formal-map"]').count()===0,'V'+layout+' can explicitly return to the formal map without removing legacy URLs');
  }
  check(errors.length===0,'no browser runtime errors');
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks,errors,childTrial:false},null,2));
  console.log(JSON.stringify({passed:checks.length,errors}));
 }catch(err){
  await page.screenshot({path:path.join(out,'failure.png')}).catch(()=>{});
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks,errors,failed:String(err),childTrial:false},null,2));
  console.error(err);process.exitCode=1;
 }finally{await context.close();await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
