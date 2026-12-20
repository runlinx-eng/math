// Include stage 3 selection, task entry and textbook search in the required focus suite.
import "./grade56-navigation.cases.mjs";
import "./grade56-practice.cases.mjs";
import "./grade56-backup.cases.mjs";
import "./grade56-fraction-story.cases.mjs";
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildFocusFilter,buildCylinderLock,buildCylinderInspection,cylinderRelationPresentation,starCupFocusAppearance} from '../dist/spatial-focus-filter.js';
const atlas=JSON.parse(fs.readFileSync(new URL('../dist/data/atlas.json',import.meta.url)));
const ids=new Set(atlas.nodes.filter(n=>n.domainId!=='thinking').map(n=>n.id));
const ROOT='mt_WcfaSfVT33';
const edgeIds=new Set(atlas.edges.filter(e=>ids.has(e.prerequisiteId)&&ids.has(e.topicId)).map(e=>e.prerequisiteId+'>'+e.topicId));

test('direct filters show only genuine immediate neighbors and all edges among them',()=>{
 for(const direction of ['both','before','after']){
  const view=buildFocusFilter(atlas,ids,ROOT,direction,'1');
  assert.ok(view.ids.has(ROOT));assert.equal(view.counts.nodes+view.counts.hidden,537);
  assert.ok(view.links.every(e=>edgeIds.has(e.prerequisiteId+'>'+e.topicId)));
  for(const id of view.ids){
   if(id===ROOT)continue;
   assert.ok(atlas.edges.some(e=>direction!=='after'&&e.topicId===ROOT&&e.prerequisiteId===id||
      direction!=='before'&&e.prerequisiteId===ROOT&&e.topicId===id),'direct neighbor is a source relation');
  }
 }
});
test('two-hop and complete relation filters grow monotonically without making fake edges',()=>{
 for(const direction of ['both','before','after']){
  const a=buildFocusFilter(atlas,ids,ROOT,direction,'1'),b=buildFocusFilter(atlas,ids,ROOT,direction,'2'),c=buildFocusFilter(atlas,ids,ROOT,direction,'all');
  assert.ok(a.ids.size<=b.ids.size&&b.ids.size<=c.ids.size);
  for(const id of a.ids)assert.ok(b.ids.has(id));
  for(const id of b.ids)assert.ok(c.ids.has(id));
  for(const view of [a,b,c]){
   assert.equal(view.counts.nodes,view.ids.size);
   assert.equal(view.counts.edges,view.links.length);
   assert.ok(view.links.every(e=>view.ids.has(e.prerequisiteId)&&view.ids.has(e.topicId)&&edgeIds.has(e.prerequisiteId+'>'+e.topicId)));
  }
 }
});
test('auxiliary links show as direct association but never extend a hard prerequisite chain',()=>{
 const graph={edges:[
   {prerequisiteId:'A',topicId:'B',strength:'soft'},
   {prerequisiteId:'B',topicId:'C',strength:'hard'},
   {prerequisiteId:'C',topicId:'D',strength:'hard'},
   {prerequisiteId:'D',topicId:'E',strength:'soft'},
   {prerequisiteId:'C',topicId:'A',strength:'hard'}]};
 const located=new Set(['A','B','C','D','E']);
 const one=buildFocusFilter(graph,located,'A','after','1'),two=buildFocusFilter(graph,located,'A','after','2'),all=buildFocusFilter(graph,located,'A','after','all');
 assert.deepEqual([...one.ids].sort(),['A','B']);
 assert.deepEqual([...two.ids].sort(),['A','B','C']);
 assert.ok(all.ids.has('D'));
 assert.ok(!all.ids.has('E'),'remote auxiliary links must not become invented multi-hop prerequisites');
 assert.ok(two.links.every(e=>e.prerequisiteId==='A'||e.prerequisiteId==='B'||e.prerequisiteId==='C'));
});
test('all return paths provide a distances Map, including all 50 thinking nodes',()=>{
 const domain=buildFocusFilter(atlas,ids,ROOT,'both','1');
 assert.ok(domain.distances instanceof Map);
 assert.equal(domain.distances.get(ROOT),0);
 assert.ok([...domain.ids].every(id=>domain.distances.has(id)));
 const thinkingIds=atlas.nodes.filter(node=>node.domainId==='thinking').map(node=>node.id);
 assert.equal(thinkingIds.length,50);
 for(const id of thinkingIds){
  const view=buildFocusFilter(atlas,ids,id,'both','1');
  assert.ok(view.distances instanceof Map);
  assert.equal(view.distances.size,0);
  assert.equal(view.ids.size,0);
  assert.deepEqual(view.counts,{nodes:0,edges:0,hidden:0});
 }
 const unknown=buildFocusFilter(atlas,ids,'nonexistent','both','all');
 assert.ok(unknown.distances instanceof Map);
 assert.equal(unknown.distances.size,0);
});
test('unknown selected IDs do not invent coordinates or nodes',()=>{
 const view=buildFocusFilter(atlas,ids,'nonexistent','both','all');
 assert.equal(view.links.length,0);assert.equal(view.ids.size,0);
 assert.ok(view.distances instanceof Map);assert.equal(view.distances.size,0);
 const thinking=atlas.nodes.find(n=>n.domainId==='thinking');
 const unlocated=buildFocusFilter(atlas,ids,thinking.id,'both','all');
 assert.equal(unlocated.ids.size,0);assert.equal(unlocated.links.length,0);
 assert.ok(unlocated.distances instanceof Map);assert.equal(unlocated.distances.size,0);
});

test('v54 lock follows directed hard ancestors, direct soft/after links only',()=>{
 const edges=[
 {prerequisiteId:'A',topicId:'B',strength:'hard'},
 {prerequisiteId:'B',topicId:'C',strength:'hard'},
 {prerequisiteId:'C',topicId:'D',strength:'hard'},
 {prerequisiteId:'E',topicId:'D',strength:'soft'},
 {prerequisiteId:'F',topicId:'E',strength:'hard'},
 {prerequisiteId:'D',topicId:'G',strength:'hard'},
 {prerequisiteId:'G',topicId:'H',strength:'hard'},
 {prerequisiteId:'X',topicId:'C',strength:'soft'}];
 const view=buildCylinderLock({edges},new Set('ABCDEFGHX'.split('')),'D');
 assert.deepEqual([...view.ids].sort(),['A','B','C','D','E','G']);
 assert.deepEqual(view.links,edges.slice(0,4).concat(edges[5]));
 assert.equal(view.distances.get('A'),3);
});
test('v54 full upstream lock equals real hard ancestors plus direct source neighbors for all 587 nodes',()=>{
 const all=new Set(atlas.nodes.map(n=>n.id));
 for(const node of atlas.nodes){
   const ancestors=new Set([node.id]),pending=[node.id];
   for(let i=0;i<pending.length;i++)for(const e of atlas.edges)if(e.strength==='hard'&&e.topicId===pending[i]&&!ancestors.has(e.prerequisiteId)){ancestors.add(e.prerequisiteId);pending.push(e.prerequisiteId);}
   const expected=atlas.edges.filter(e=>e.prerequisiteId===node.id||e.topicId===node.id||e.strength==='hard'&&ancestors.has(e.prerequisiteId)&&ancestors.has(e.topicId));
   const view=buildCylinderLock(atlas,all,node.id);
   assert.deepEqual(view.links,expected);
   assert.equal(view.upstreamCount,ancestors.size-1);
   assert.deepEqual(view.ids,new Set([node.id,...expected.flatMap(e=>[e.prerequisiteId,e.topicId])]));
 }
});

test('v54 inspector lists real direct neighbors and exact hard ancestors, never downstream/soft as upstream',()=>{
 const all=new Set(atlas.nodes.map(n=>n.id)),thinking=new Set(atlas.nodes.filter(n=>n.domainId==='thinking').map(n=>n.id));
 for(const node of atlas.nodes){
   const direct=atlas.edges.filter(e=>e.prerequisiteId===node.id||e.topicId===node.id);
   const hover=buildCylinderInspection(atlas,all,node.id);
   const locked=buildCylinderInspection(atlas,all,node.id,true);
   const unique=values=>[...new Set(values)];
   assert.deepEqual(hover.before,unique(direct.filter(e=>e.strength==='hard'&&e.topicId===node.id&&e.prerequisiteId!==node.id).map(e=>e.prerequisiteId)));
   assert.deepEqual(hover.after,unique(direct.filter(e=>e.strength==='hard'&&e.prerequisiteId===node.id&&e.topicId!==node.id).map(e=>e.topicId)));
   assert.deepEqual(hover.thinking,unique(direct.map(e=>e.topicId===node.id?e.prerequisiteId:e.topicId).filter(id=>id!==node.id&&thinking.has(id)!==thinking.has(node.id))));
   assert.equal(hover.soft,direct.filter(e=>e.strength==='soft'&&e.prerequisiteId!==e.topicId).length);
   assert.equal(hover.upstreamCount,null);
   const upstream=new Set([node.id]);let changed=true;
   while(changed){changed=false;for(const e of atlas.edges)if(e.strength==='hard'&&upstream.has(e.topicId)&&!upstream.has(e.prerequisiteId)){upstream.add(e.prerequisiteId);changed=true;}}
   assert.deepEqual(locked,{...hover,upstreamCount:upstream.size-1});
 }
});

test('#377 ordinary V54 direction and depth are visual only',()=>{
 const edges=[
  {prerequisiteId:'A',topicId:'B',strength:'hard'},
  {prerequisiteId:'B',topicId:'C',strength:'hard'},
  {prerequisiteId:'C',topicId:'D',strength:'hard'},
  {prerequisiteId:'A',topicId:'D',strength:'hard'},
  {prerequisiteId:'D',topicId:'E',strength:'hard'},
  {prerequisiteId:'F',topicId:'D',strength:'soft'},
  {prerequisiteId:'G',topicId:'F',strength:'hard'}];
 const view=buildCylinderLock({edges},new Set('ABCDEFG'.split('')),'D'),frozen=structuredClone(view);
 const paint=(from,to,options={})=>cylinderRelationPresentation({from,to,active:'D',distances:view.distances,locked:true,...options});
 const incoming=paint('C','D'),outgoing=paint('D','E'),second=paint('B','C'),soft=paint('F','D',{soft:true});
 assert.equal(incoming.stroke,'#ffd085');assert.equal(outgoing.stroke,'#7ce2ff');
 assert.equal(incoming.depth,1);assert.equal(paint('A','D').depth,1);
 assert.equal(second.depth,2);assert.equal(paint('A','B').depth,2);
 assert.ok(incoming.width>second.width&&incoming.opacity>second.opacity);
 assert.ok(soft.width>second.width&&soft.opacity>second.opacity);
 assert.equal(paint('F','D',{thinking:true,soft:true}).stroke,'#d5b4ff');
 assert.equal(paint('B','C',{locked:false}),null);
 assert.equal(paint('G','Z'),null);
 assert.deepEqual(view,frozen);
 const deep=cylinderRelationPresentation({from:'A',to:'B',active:'D',distances:new Map([['A',3],['B',2]]),locked:true});
 assert.equal(deep.depth,3);assert.ok(deep.width<second.width&&deep.opacity<second.opacity);
});
test('#377 every original locked edge has a consistent visual depth and direction',()=>{
 const ids=new Set(atlas.nodes.map(n=>n.id)),thinking=new Set(atlas.nodes.filter(n=>n.domainId==='thinking').map(n=>n.id));
 for(const active of ids){
  const view=buildCylinderLock(atlas,ids,active);
  for(const e of view.links){
   const direct=e.prerequisiteId===active||e.topicId===active;
   const isThinking=thinking.has(e.prerequisiteId)||thinking.has(e.topicId);
   const s=cylinderRelationPresentation({from:e.prerequisiteId,to:e.topicId,active,distances:view.distances,locked:true,thinking:isThinking,soft:e.strength==='soft'});
   assert.ok(s);assert.equal(s.depth===1,direct);
   assert.equal(s.stroke,isThinking?'#d5b4ff':e.prerequisiteId===active?'#7ce2ff':'#ffd085');
   if(!direct){assert.equal(e.strength,'hard');assert.ok(s.width<1.75&&s.opacity<.82);}
  }
 }
});

test('V55 ordinary hover and persistent selection have distinct single-halo and direct-edge strengths',()=>{
 const hover=starCupFocusAppearance('hover'),lock=starCupFocusAppearance('locked');
 assert.equal(starCupFocusAppearance(null),null);assert.equal(starCupFocusAppearance('guide'),null);
 assert.ok(lock.radiusPx>hover.radiusPx&&lock.opacity>hover.opacity&&lock.radiusPx*lock.tube>hover.radiusPx*hover.tube);
 for(const soft of [false,true])for(const thinking of [false,true]){
  const args={from:'A',to:'B',active:'B',soft,thinking};
  const a=cylinderRelationPresentation({...args,preview:true}),b=cylinderRelationPresentation({...args,locked:true});
  assert.equal(a.depth,1);assert.equal(a.direction,b.direction);assert.equal(a.stroke,b.stroke);
  assert.ok(a.width<b.width&&a.opacity<b.opacity&&a.arrowWidth<b.arrowWidth);
 }
 assert.equal(cylinderRelationPresentation({from:'A',to:'B',active:'C',preview:true}),null);
});
