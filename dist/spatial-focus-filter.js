// Relationship-only exploration filter. Never infer knowledge edges from spatial distance.
// Every displayed arrow is an original source edge; domain coordinates stay untouched.
export const FOCUS_DIRECTIONS=['both','before','after'];
export const FOCUS_DEPTHS=['1','2','all'];
export function buildFocusFilter(atlas,domainIds,selected,direction='both',depth='1'){
  const ids=domainIds instanceof Set?domainIds:new Set(domainIds);
  if(!ids.has(selected))return {ids:new Set(),links:[],distances:new Map(),counts:{nodes:0,edges:0,hidden:0}};
  const dir=FOCUS_DIRECTIONS.includes(direction)?direction:'both';
  const range=FOCUS_DEPTHS.includes(String(depth))?String(depth):'1';
  const source=atlas.edges.filter(e=>ids.has(e.prerequisiteId)&&ids.has(e.topicId));
  const forward=new Map(),backward=new Map();
  for(const e of source){
    if(!forward.has(e.prerequisiteId))forward.set(e.prerequisiteId,[]);
    if(!backward.has(e.topicId))backward.set(e.topicId,[]);
    forward.get(e.prerequisiteId).push(e);
    backward.get(e.topicId).push(e);
  }
  const reachable=new Set([selected]),distances=new Map([[selected,0]]);
  const queue=[selected],limit=range==='all'?Infinity:Number(range);
  for(let i=0;i<queue.length;i++){
    const id=queue[i],hop=distances.get(id);
    if(hop>=limit)continue;
    const list=[...(dir==='after'?[]:backward.get(id)||[]),...(dir==='before'?[]:forward.get(id)||[])];
    for(const e of list){
      // Auxiliary associations may be seen at the direct step, but do not
      // silently become invented multi-step prerequisites.
      if(hop>0&&e.strength!=='hard')continue;
      const next=e.prerequisiteId===id?e.topicId:e.prerequisiteId;
      if(!reachable.has(next)){reachable.add(next);distances.set(next,hop+1);queue.push(next);}
    }
  }
  const links=source.filter(e=>reachable.has(e.prerequisiteId)&&reachable.has(e.topicId));
  return {ids:reachable,links,distances,counts:{nodes:reachable.size,edges:links.length,hidden:ids.size-reachable.size}};
}

// v54 ordinary exploration lock: follow only directed hard prerequisites
// transitively; retain all original direct relations (including soft/thinking)
// without promoting a direct association to a multi-step prerequisite.
export function buildCylinderLock(atlas,domainIds,selected){
 const ids=domainIds instanceof Set?domainIds:new Set(domainIds);
 if(!ids.has(selected))return {ids:new Set(),links:[],distances:new Map(),upstreamCount:0,counts:{nodes:0,edges:0,hidden:0}};
 const source=atlas.edges.filter(e=>ids.has(e.prerequisiteId)&&ids.has(e.topicId)),backward=new Map();
 for(const e of source)if(e.strength==='hard'){
   if(!backward.has(e.topicId))backward.set(e.topicId,[]);
   backward.get(e.topicId).push(e);
 }
 const distances=new Map([[selected,0]]),queue=[selected];
 for(let i=0;i<queue.length;i++)for(const e of backward.get(queue[i])||[]){
   const id=e.prerequisiteId;if(!distances.has(id)){distances.set(id,distances.get(queue[i])+1);queue.push(id);}
 }
 const ancestors=new Set(queue);
 const links=source.filter(e=>e.prerequisiteId===selected||e.topicId===selected||e.strength==='hard'&&ancestors.has(e.prerequisiteId)&&ancestors.has(e.topicId));
 for(const e of links)for(const id of [e.prerequisiteId,e.topicId])if(!distances.has(id))distances.set(id,1);
 const reachable=new Set(distances.keys());
 return {ids:reachable,links,distances,upstreamCount:ancestors.size-1,counts:{nodes:reachable.size,edges:links.length,hidden:ids.size-reachable.size}};
}

// v54 compact inspection is a read-only summary of the same source graph.
export function buildCylinderInspection(atlas,locatedIds,selected,locked=false){
  const ids=locatedIds instanceof Set?locatedIds:new Set(locatedIds);
  const thinkingIds=new Set(atlas.nodes.filter(n=>n.domainId==='thinking').map(n=>n.id));
  const before=new Set(),after=new Set(),thinking=new Set();
  let soft=0;
  if(ids.has(selected))for(const e of atlas.edges){
    if(!ids.has(e.prerequisiteId)||!ids.has(e.topicId))continue;
    if(e.prerequisiteId!==selected&&e.topicId!==selected)continue;
    const other=e.topicId===selected?e.prerequisiteId:e.topicId;
    if(other===selected)continue;
    if(e.strength==='hard'){
      if(e.topicId===selected)before.add(other);
      if(e.prerequisiteId===selected)after.add(other);
    }
    if(thinkingIds.has(selected)?!thinkingIds.has(other):thinkingIds.has(other))thinking.add(other);
    if(e.strength==='soft')soft++;
  }
  const upstreamCount=locked?buildCylinderLock(atlas,ids,selected).upstreamCount:null;
  return {before:[...before],after:[...after],thinking:[...thinking],soft,upstreamCount,thinkingNode:thinkingIds.has(selected)};
}

/** #377: style a real source edge. Never infer or replace a relationship.
 * Incident edges always win; only the existing hard-upstream lock supplies
 * the indirect depth. A non-incident edge outside that lock is not classified.
 */
export function cylinderRelationPresentation({from,to,active,distances,locked=false,preview=false,relativePreview=false,thinking=false,soft=false}){
 if(!active)return null;
 const direct=from===active||to===active;
 if(!direct&&!locked&&!relativePreview)return null;
 const depth=direct?1:Math.max(2,1+Math.min(distances?.get(from)??Infinity,distances?.get(to)??Infinity));
 if(!Number.isFinite(depth))return null;
 const direction=from===active?'after':'before';
 return {
  depth,direction,
  stroke:thinking?'#d5b4ff':direction==='before'?'#ffd085':'#7ce2ff',
  width:direct?(preview&&!locked?(soft?1.1:1.65):(soft?1.75:2.6)):depth===2?1.35:1.05,
  opacity:direct?(preview&&!locked?(soft?.50:.66):(soft?.82:.94)):depth===2?.56:.35,
  arrowWidth:direct?(preview&&!locked?1.1:1.7):depth===2?1.2:.9
 };
}

// V55 exploration and guided observation share a focus halo independent of mastery rings.
export function starCupFocusAppearance(state){
 if(state==='hover')return {radiusPx:8.5,tube:.075,opacity:.55,color:0xa6c8ed};
 if(state==='locked')return {radiusPx:12,tube:.12,opacity:.98,color:0xc4e9ff};
 return null;
}


// V55 relative navigation candidate. No source, layout or learner-record mutation.
// Negative numbers use shortest HARD prerequisite distance, not global depth.
export function buildRelativeNavigation(atlas,completed,available,heightFor=()=>0,entryPolicy=null){
  const nodes=new Map(atlas.nodes.map(n=>[n.id,n]));
  const before=new Map(atlas.nodes.map(n=>[n.id,new Set()])),after=new Map(atlas.nodes.map(n=>[n.id,new Set()])),soft=new Map(atlas.nodes.map(n=>[n.id,new Set()]));
  for(const e of atlas.edges){
    if(e.strength==='soft'){soft.get(e.prerequisiteId)?.add(e.topicId);soft.get(e.topicId)?.add(e.prerequisiteId);continue;}
    if(e.strength!=='hard')continue;
    if(!nodes.has(e.prerequisiteId)||!nodes.has(e.topicId))throw Error('unknown hard relation endpoint');
    before.get(e.topicId).add(e.prerequisiteId);after.get(e.prerequisiteId).add(e.topicId);
  }
  const cmp=(a,b)=>a<b?-1:a>b?1:0;
  const low=(a,b)=>heightFor(a)-heightFor(b)||cmp(a,b);
  const ready=new Set([...nodes.keys()].filter(id=>!completed.has(id)&&available.has(id)&&[...before.get(id)].every(p=>completed.has(p))));
  const adjacent=[...ready].filter(id=>before.get(id).size>0);
  // No invented unlocks: use fewer than five when real available entries are scarce.
  const pool=(adjacent.length?adjacent:[...ready].filter(id=>before.get(id).size===0)).sort(low);
  const entries=new Set(pool.slice(0,5));
  const cache=new Map();
  function selection(id){
    if(!nodes.has(id))return null;
    if(cache.has(id))return cache.get(id);
    const steps=new Map([[id,0]]),queue=[id];
    for(let i=0;i<queue.length;i++)for(const p of before.get(queue[i])){
      if(!steps.has(p)){steps.set(p,steps.get(queue[i])-1);queue.push(p);}
    }
    const ancestors=queue.slice(1),missing=ancestors.filter(p=>!completed.has(p));
    const successors=[...after.get(id)].sort(low);
    const tryHere=entryPolicy?.ids.has(id)===true;
    let preferred=null;
    if(tryHere){
      preferred=entryPolicy.review(id,[...before.get(id)],successors,available,completed);
    }else{
      const ordered=missing.slice().sort((a,b)=>steps.get(a)-steps.get(b)||low(a,b));
      preferred=ordered.find(p=>ready.has(p))||ordered[0]||null;
    }
    for(const next of successors)steps.set(next,1);
    const result={id,steps,ancestors,missing,successors,preferred,tryHere,preferredReady:ready.has(preferred),auxiliary:new Set([...soft.get(id)].filter(p=>!steps.has(p)))};
    cache.set(id,result);return result;
  }
  return {entries,ready,selection};
}
export function relativeStepText(step,completed=false){
  if(!Number.isInteger(step))return '';
  return (step===0?'当前':step>0?'+'+step:'−'+Math.abs(step))+(completed?' ✓':'');
}

// A closed priority ladder: no legacy focus/hover score can outrank the required labels.
export function relativeLabelPriority(step,{preferred=false,thinking=false,auxiliary=false}={}){
  if(step===0)return 500;
  if(preferred)return 400;
  if(step===-1||step===1)return 300;
  if(Number.isInteger(step)&&thinking)return 200;
  if(Number.isInteger(step)&&step<-1)return Math.max(50,150-Math.abs(step));
  return auxiliary?20:0;
}
// One semantic label per state. Completion remains on the original progress rings.
export function relativeLabelPresentation(selection,id,mode,name,{thinking=false}={}){
 const step=selection?.steps.get(id);
 if(!Number.isInteger(step)||!['hover','selected'].includes(mode))return null;
 const preferred=mode==='selected'&&selection.preferred===id;
 const kind=mode==='hover'&&step!==0?'step':'name';
 const role=step===0?'current':preferred?'recommended':Math.abs(step)===1?'direct':'remote';
 const text=kind==='step'?relativeStepText(step):preferred?(selection.tryHere?'可以复习':selection.preferredReady?'建议起点':'先看基础')+' · '+name:name;
 return {step,kind,role,text,priority:relativeLabelPriority(step,{preferred,thinking})};
}
