import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildCylinderSpace,CYLINDER_VERSION,CYLINDER_VIEW_KEY} from '../dist/spatial-cylinder-view.js';
import {buildRelationshipSpace,RELATIONSHIP_VERSION} from '../dist/spatial-relationship.js';
import {restoreNetworkCoordinates} from '../dist/spatial-global.js';
import {parseView,LAYOUT_VERSION,cylinderObservation,cylinderSessionPresentation,resolveMapVersion,reframePreviousMapView} from '../dist/spatial-model.js';
import {cylinderReferenceLabelPlacement,placeCylinderReferenceCaption,astrolabeDimensions,astrolabeSectorPresentation,createBezelStripGeometry} from '../dist/spatial-cylinder-visuals.js';
import {placePointLabel,placePriorityPointLabel,overlaps} from '../dist/spatial-labels.js';
import {buildRelativeNavigation,relativeStepText,relativeLabelPriority,relativeLabelPresentation,buildCylinderLock} from '../dist/spatial-focus-filter.js';
const atlas=JSON.parse(fs.readFileSync(new URL('../dist/data/atlas.json',import.meta.url)));
const grade=JSON.parse(fs.readFileSync(new URL('../dist/data/grade-panorama-lite.json',import.meta.url)));
test('home and retired routes open the star cup; named old maps keep their own saved camera',()=>{
 for(const choice of [null,'','49','55'])assert.equal(resolveMapVersion(choice),55);
 for(const choice of ['53','54'])assert.equal(resolveMapVersion(choice),Number(choice));
 const world=buildCylinderSpace(atlas,grade,55),id=atlas.nodes[0].id;
 const camera={position:[0,0,2200],target:[0,0,0],cameraZoom:1.75,networkView:'oblique',structureMode:'off',overviewFilterVersion:1,edgeDisplay:'outline'};
 assert.equal(world.relationshipVersion,55);
 for(const version of [47,48,49,53,54]){
   const old={version:1,networkVersion:version,networkView:'map',structureMode:'origin',overviewFilterVersion:1,position:[234,567,890],target:[101,202,303],cameraZoom:7.6,
     selected:'node:'+id,journeyOpen:true,journeySuspended:true,sessionId:'same-session',questionId:'same-question',
     selectedGradeStage:'stage-2',panels:[{id,anchor:[87,65,43],tab:'records'}],activePanel:id};
   const before=structuredClone(old),view=reframePreviousMapView(old,world,camera);
   assert.deepEqual(old,before);
   assert.equal(view.networkVersion,55);
   for(const key of ['position','target','cameraZoom','networkView','structureMode','overviewFilterVersion','edgeDisplay'])assert.deepEqual(view[key],camera[key]);
   for(const key of ['selected','journeyOpen','journeySuspended','sessionId','questionId','selectedGradeStage','activePanel'])assert.equal(view[key],old[key]);
   assert.deepEqual(view.panels[0].anchor,world.nodes.get(id).position);
   assert.equal(view.panels[0].tab,'records');
   assert.equal(reframePreviousMapView({...old,position:[NaN,0,0]},world,camera),null);
 }
});
test('v54 opt-in uses all real nodes and stable positions, preserving v53 and source',()=>{
 const source=JSON.stringify(atlas),old=buildRelationshipSpace(atlas),before=JSON.stringify([...old.relationshipPositions]),world=buildCylinderSpace(atlas,grade);
 assert.equal(RELATIONSHIP_VERSION,53);assert.equal(CYLINDER_VERSION,54);assert.equal(CYLINDER_VIEW_KEY,'math-explorer-network-cylinder-view-v1');
 assert.deepEqual(world.cylinderDomainCounts,{numbers:274,measure:88,data:65,space:76,patterns:34});assert.equal(world.cylinderThinkingCount,50);
 assert.ok(world.cylinderMilestoneIds.size>=5&&world.cylinderMilestoneIds.size<=10);
 assert.ok([...world.cylinderMilestoneIds].every(id=>world.cylinderSpineIds.has(id)&&world.relationshipIds.has(id)));
 assert.equal(old.relationshipIds.size,537);assert.equal(world.relationshipIds.size,587);assert.equal(world.networkVersion,54);assert.equal(JSON.stringify(atlas),source);
 assert.equal(world.cylinderOriginPosition[0],0);assert.equal(world.cylinderOriginPosition[2],0);
 assert.ok(world.cylinderOriginPosition[1]<Math.min(...[...world.nodes.values()].map(n=>n.position[1])));
 assert.ok(world.objects.every(o=>o.position!==world.cylinderOriginPosition));
 assert.equal(world.relationshipPositions.size,world.objects.length);assert.equal(old.cylinderOriginPosition,undefined);
 assert.equal(JSON.stringify([...buildRelationshipSpace(atlas).relationshipPositions]),before);
 for(const e of atlas.edges)assert.ok(world.nodes.get(e.topicId).position[1]>world.nodes.get(e.prerequisiteId).position[1]);
 const position=[...world.nodes.values()].map(n=>n.position);
 restoreNetworkCoordinates(world,54,'map',null);restoreNetworkCoordinates(world,54,'relations','node:'+atlas.nodes[0].id);
 assert.ok([...world.nodes.values()].every((n,i)=>n.position===position[i]));
 const raw={version:LAYOUT_VERSION,networkVersion:54,networkView:'oblique',position:[100,150,1000],target:[0,0,0],selected:'node:'+atlas.nodes[0].id,panels:[],cameraZoom:1,edgeDisplay:'outline',traceMode:'direct',overviewFilterVersion:1,structureMode:'off'};
 assert.equal(parseView(raw,world).networkVersion,54);assert.equal(parseView(raw,world).structureMode,'off');assert.equal(parseView(raw,old).networkVersion,undefined);
});

test('v54 reference text fits at either screen edge without changing source coordinates',()=>{
 const nearRight={x:920,y:500,visible:true},p=cylinderReferenceLabelPlacement(nearRight,934,1348,104);
 assert.equal(p.visible,true);assert.ok(p.x>=12&&p.x+p.width<=934-12);assert.equal(nearRight.x,920);
 assert.equal(cylinderReferenceLabelPlacement({x:3,y:500,visible:true},934,1348,104).x,12);
 assert.equal(cylinderReferenceLabelPlacement({x:1000,y:500,visible:true},934,1348,104).visible,false);
 assert.equal(cylinderReferenceLabelPlacement({x:500,y:500,visible:true},1920,1080,104).x,500);
});

test('v54 observation switches are independent booleans and orbit is opt-in on every visit',()=>{
 assert.deepEqual(cylinderObservation(),{spines:true,thinking:true,crossEdges:false,rings:true,orbit:false});
 assert.deepEqual(cylinderObservation({spines:false,thinking:'false',crossEdges:true,rings:false,orbit:true}),{spines:false,thinking:true,crossEdges:true,rings:false,orbit:false});
});

test('v54 point annotations stay beside their anchor, avoid markers and suppress collisions',()=>{
 const viewport={w:1000,h:1200,top:100,bottom:80},point={x:450,y:500,w:110,h:28,viewport};
 const marker={x:440,y:490,w:20,h:20};
 const right=placePointLabel({...point,markers:[marker]});
 assert.deepEqual(right,{x:464,y:486,w:110,h:28});assert.equal(overlaps(right,marker,2),false);
 const left=placePointLabel({...point,markers:[marker],occupied:[right]});
 assert.ok(left.x+left.w<point.x&&!overlaps(left,marker,2));
 assert.equal(placePointLabel({...point,occupied:[{x:0,y:0,w:1000,h:1200}]}),null);
 const edge=placePointLabel({...point,x:980});
 assert.ok(edge.x>=12&&edge.x+edge.w<=988);
 assert.equal(point.x,450);assert.equal(point.y,500);
});

test("Mac stage 01: learning",()=>assert.deepEqual(Object.values(cylinderSessionPresentation({"cylinder":true,"surface":"learn","journeyOpen":true,"sessionId":"A"})),[true,false,true,false,true]));
test("Mac stage 01: parked",()=>assert.deepEqual(Object.values(cylinderSessionPresentation({"cylinder":true,"surface":"explore","journeyOpen":true,"journeySuspended":true,"sessionId":"A"})),[true,true,false,true,true]));
test("Mac stage 01: retired suspended guide flag does not block parked exploration",()=>assert.deepEqual(Object.values(cylinderSessionPresentation({"cylinder":true,"surface":"explore","journeyOpen":true,"journeySuspended":true,"sessionId":"A","guideSuspended":true})),[true,true,false,true,true]));
test("Mac stage 01: trail",()=>assert.deepEqual(Object.values(cylinderSessionPresentation({"cylinder":true,"surface":"trail","journeyOpen":true,"journeySuspended":true,"sessionId":"A"})),[true,true,false,false,false]));
test("Mac stage 01: v53",()=>assert.deepEqual(Object.values(cylinderSessionPresentation({"cylinder":false,"surface":"explore","journeyOpen":true,"journeySuspended":true,"sessionId":"A"})),[false,false,false,false,false]));
test("Mac stage 01: empty",()=>assert.deepEqual(Object.values(cylinderSessionPresentation({"cylinder":true,"surface":"explore"})),[false,false,false,true,true]));
test("Mac stage 01: legacy no session",()=>assert.deepEqual(Object.values(cylinderSessionPresentation({"cylinder":true,"surface":"explore","journeyOpen":true,"journeySuspended":true})),[false,false,false,false,false]));
test("Mac stage 01: retired visible guide flag does not block parked exploration",()=>assert.deepEqual(Object.values(cylinderSessionPresentation({"cylinder":true,"surface":"explore","journeyOpen":true,"journeySuspended":true,"sessionId":"A","guideVisible":true})),[true,true,false,true,true]));

test('Mac stage 03: five domain entry paths retain actual source roots and growth entrances',()=>{
 const world=buildCylinderSpace(atlas,grade),primary=world.cylinderLayout.spines.filter(s=>s.index===0);
 assert.equal(primary.length,5);
 assert.equal(new Set(primary.map(s=>s.themeId)).size,5);
 const source=new Map(atlas.edges.map(e=>[e.prerequisiteId+'>'+e.topicId,e.strength]));
 for(const s of primary){
  const incoming=atlas.edges.filter(e=>e.topicId===s.rootId);
  assert.equal(s.isGlobalRoot,incoming.length===0);
  assert.equal(world.cylinderRoots.has(s.rootId),s.isGlobalRoot);
  assert.equal(s.nodeIds[0],s.rootId);
  assert.equal(world.nodes.get(s.rootId).themeId,s.themeId);
  assert.equal(s.edges.length,s.nodeIds.length-1);
  s.edges.forEach((e,i)=>{
   assert.equal(e.prerequisiteId,s.nodeIds[i]);
   assert.equal(e.topicId,s.nodeIds[i+1]);
   assert.equal(source.get(e.prerequisiteId+'>'+e.topicId),e.strength);
  });
 }
 assert.ok(primary.some(s=>s.isGlobalRoot)&&primary.some(s=>!s.isGlobalRoot));
});

test('Mac stage 04: optional stage caption yields to real labels and overlays',()=>{
 const a={x:600,y:400,visible:true},w=104;
 const placed=placeCylinderReferenceCaption(a,1280,720,w);
 assert.deepEqual(placed,{x:600,y:390,w,h:20});
 const blocker={x:590,y:383,w:130,h:35};
 const next=placeCylinderReferenceCaption(a,1280,720,w,[blocker]);
 assert.ok(next&&!overlaps(next,blocker,5));
 assert.equal(placeCylinderReferenceCaption(a,1280,720,w,[{x:0,y:0,w:1280,h:720}]),null);
 assert.equal(placeCylinderReferenceCaption({...a,visible:false},1280,720,w),null);
 assert.equal(placeCylinderReferenceCaption({x:600,y:20,visible:true},1280,720,w),null);
 const edge=placeCylinderReferenceCaption({x:990,y:500,visible:true},1000,1200,w);
 assert.ok(edge.x>=12&&edge.x+edge.w<=988);
 assert.deepEqual(a,{x:600,y:400,visible:true});
});

test('relative navigation follows the complete hard ancestor graph, never global numbering',()=>{
 const ids=new Set(atlas.nodes.map(n=>n.id)),source=JSON.stringify(atlas),nav=buildRelativeNavigation(atlas,new Set(),ids);
 assert.ok(nav.entries.size<=5);
 for(const n of atlas.nodes){
   const s=nav.selection(n.id),lock=buildCylinderLock(atlas,ids,n.id);
   assert.equal(s.steps.get(n.id),0);assert.equal(s.ancestors.length,lock.upstreamCount);
   assert.deepEqual(new Set(s.successors),new Set(atlas.edges.filter(e=>e.strength==='hard'&&e.prerequisiteId===n.id).map(e=>e.topicId)));
   for(const id of s.ancestors){assert.equal(s.steps.get(id),-lock.distances.get(id));assert.ok(s.steps.get(id)<0);}
   for(const id of s.successors)assert.equal(s.steps.get(id),1);
 }
 const root='mt_WcfaSfVT33',count='mt_dmNvjroCPT',plus='mt_OvyoRo47K-',minus='mt_zuKAX6lcYR',merge='mt_PgsHGYJMH-';
 const n=buildRelativeNavigation(atlas,new Set([root]),ids);
 assert.equal(n.selection(merge).steps.get(root),-3);assert.equal(n.selection(merge).steps.get(count),-2);
 assert.equal(n.selection(merge).steps.get(plus),-1);assert.equal(n.selection(merge).steps.get(minus),-1);
 assert.ok(n.selection(root).successors.includes(count));assert.equal(n.selection(merge).preferred,count);
 assert.equal(n.selection(merge).preferredReady,true);assert.ok(n.ready.has(count));
 assert.equal(n.ready.has(merge),false);assert.equal(n.entries.has(root),false);
 const blocked=buildRelativeNavigation(atlas,new Set(),new Set([merge]));
 assert.equal(blocked.selection(merge).preferredReady,false);assert.equal(blocked.selection(merge).preferred,root);
 assert.equal(relativeStepText(-3,true),'−3 ✓');assert.equal(relativeStepText(1),'+1');assert.equal(relativeStepText(0),'当前');assert.equal(relativeStepText(undefined),'');
 assert.equal(JSON.stringify(atlas),source);
});

test('relative labels use an exclusive priority ladder and reserve ring clearance',()=>{
 const pr=(step,options)=>relativeLabelPriority(step,options);
 assert.deepEqual([pr(0),pr(-7,{preferred:true}),pr(-1),pr(1),pr(-4,{thinking:true}),pr(-2),pr(-7),pr(undefined,{auxiliary:true}),pr(undefined)],[500,400,300,300,200,148,143,20,0]);
 const nav=buildRelativeNavigation(atlas,new Set(),new Set(atlas.nodes.map(n=>n.id))),s=nav.selection('mt_PgsHGYJMH-');
 const label=(id,mode)=>relativeLabelPresentation(s,id,mode,'真实名称');
 assert.deepEqual(label(s.preferred,'hover'),{step:-3,kind:'step',role:'remote',text:'−3',priority:147});
 assert.deepEqual(label(s.preferred,'selected'),{step:-3,kind:'name',role:'recommended',text:'建议起点 · 真实名称',priority:400});
 assert.equal(label(s.id,'hover').text,'真实名称');assert.equal(label(s.id,'selected').text,'真实名称');
 assert.equal(label('mt_dmNvjroCPT','hover').text,'−2');assert.equal(label('mt_dmNvjroCPT','selected').text,'真实名称');
 assert.equal(label('unknown','selected'),null);
 for(const id of s.steps.keys()){
   const hover=label(id,'hover'),selected=label(id,'selected');
   assert.equal(hover.kind,id===s.id?'name':'step');
   assert.equal(selected.kind,'name');assert.ok(!/[+−][0-9]/.test(selected.text));
 }
 for(const n of atlas.nodes)for(const aux of nav.selection(n.id).auxiliary){assert.ok(atlas.edges.some(e=>e.strength==='soft'&&(e.topicId===n.id&&e.prerequisiteId===aux||e.prerequisiteId===n.id&&e.topicId===aux)));assert.equal(nav.selection(n.id).steps.has(aux),false);}
 const ring={x:284,y:184,w:32,h:32},occupied=[{x:316,y:100,w:154,h:190},{x:130,y:100,w:154,h:190}];
 const args={x:300,y:200,w:110,h:28,viewport:{w:640,h:480,top:20,bottom:20},markers:[ring],occupied,gap:22};
 const placed=placePriorityPointLabel(args);assert.ok(placed);
 assert.ok(!overlaps(placed,ring,2)&&occupied.every(r=>!overlaps(placed,r,5)));
 assert.equal(placePriorityPointLabel({...args,occupied:[{x:0,y:0,w:640,h:480}]}),null);
});

test('dense two-step equation separates its only hard prerequisite from rounding association',()=>{
 const ids=new Set(atlas.nodes.map(n=>n.id)),s=buildRelativeNavigation(atlas,new Set(),ids).selection('mt_anAe11HAEH');
 assert.equal(s.steps.get('mt_yTWxkzzoOZ'),-1);assert.ok(s.auxiliary.has('mt_NLSfvB9vUl'));
 assert.equal(s.steps.has('mt_NLSfvB9vUl'),false);
 assert.ok(relativeLabelPriority(-1)>relativeLabelPriority(-5));
 assert.ok(relativeLabelPriority(-1)>relativeLabelPriority(-6));
});

test('V55 astrolabe is exactly 15 degrees and a decoration below every node',()=>{
 const world=buildCylinderSpace(atlas,grade,55),minY=Math.min(...world.cylinderLayout.nodes.map(n=>n.y));
 const dims=astrolabeDimensions(minY,244*world.cylinderLayout.diagnostics.radialScale,world.cylinderOffset);
 assert.equal(dims.baseR,244*world.cylinderLayout.diagnostics.radialScale*1.24);
 assert.equal(dims.baseY,minY-52-world.cylinderOffset);
 assert.equal(world.cylinderOriginPosition[1],dims.baseY);
 assert.equal(dims.innerR,dims.baseR+4);assert.equal(dims.outerR,dims.baseR+46);
 assert.ok(Math.abs(Math.atan2(dims.yHigh-dims.yLow,42)-Math.PI/12)<1e-12);
 assert.equal(world.nodes.size,587);assert.equal(world.relationshipPositions.size,world.objects.length);
 const Fake={BufferGeometry:class{setAttribute(k,v){this[k]=v;}setIndex(v){this.index=v;}computeVertexNormals(){}},Float32BufferAttribute:class{constructor(v,n){this.array=v;this.itemSize=n;}}};
 const g=createBezelStripGeometry(Fake,dims.innerR,dims.outerR,dims.yHigh,dims.yLow,0,Math.PI/3,44);
 assert.equal(g.position.array.length,45*2*3);assert.equal(g.uv.array.length,45*2*2);assert.equal(g.index.length,44*6);
 assert.deepEqual(g.uv.array.slice(0,4),[0,1,0,0]);assert.deepEqual(g.uv.array.slice(-4),[1,1,1,0]);
});
test('astrolabe front/back and low-angle flips, fade and domain emphasis',()=>{
 const state=(facing,upFacing,elevation=0,extra={})=>astrolabeSectorPresentation({facing,upFacing,elevation,...extra});
 assert.equal(state(1,1).flipped,false);assert.equal(state(1,1).flipY,false);assert.equal(state(1,1).opacity,.94);
 assert.equal(state(-1,-1).flipped,true);assert.equal(state(-1,-1).flipY,false);assert.equal(state(-1,-1).opacity,.28);
 assert.equal(state(-1,1).flipY,true);assert.equal(state(1,-1).flipY,true);
 assert.equal(state(0,1).opacity,0);assert.equal(state(1,0).opacity,0);
 assert.equal(state(-1,-1,1).opacity,.94);
 assert.equal(state(1,1,0,{active:true}).floorOpacity,.13);
 assert.equal(state(1,1,0,{active:true}).arcOpacity,.95);
 assert.equal(state(1,1,0,{other:true}).opacity,.94*.12);
 assert.equal(state(1,1,0,{active:true,locked:true}).floorOpacity,0);
 assert.equal(state(1,1,0,{locked:true}).opacity,.94*.22);
 for(let i=0;i<=360;i++){
   const f=Math.cos(i*Math.PI/180);
   const result=state(f,.8,.4);
   assert.ok(result.opacity>=0&&result.opacity<=.94);
   assert.equal(result.flipped,f<0);
 }
});
