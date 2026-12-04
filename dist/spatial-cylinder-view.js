// The star cup and the legacy cylinder share the real relationship workspace.
import {buildRelationshipSpace} from './spatial-relationship.js';
import {buildCylinderLayout,cylinderDomainRadiusBounds} from './spatial-cylinder.js';
import {STAR_CUP_VERSION} from './spatial-model.js';
export {CYLINDER_VIEW_KEY} from './spatial-model.js';
export const CYLINDER_VERSION=54;
// Experimental structural layer, not an ID, age, difficulty, or compulsory course order.
export function buildHardKnowledgeLevels(atlas){
  const ids=atlas.nodes.map(n=>n.id),levels=new Map(ids.map(id=>[id,1]));
  if(levels.size!==ids.length)throw Error('duplicate knowledge ID');
  const indegree=new Map(ids.map(id=>[id,0])),outgoing=new Map(ids.map(id=>[id,[]]));
  for(const edge of atlas.edges){
    if(edge.strength!=='hard')continue;
    if(!levels.has(edge.prerequisiteId)||!levels.has(edge.topicId))throw Error('unknown hard edge endpoint');
    outgoing.get(edge.prerequisiteId).push(edge.topicId);
    indegree.set(edge.topicId,indegree.get(edge.topicId)+1);
  }
  const queue=ids.filter(id=>indegree.get(id)===0);
  for(let i=0;i<queue.length;i++){
    const id=queue[i];
    for(const next of outgoing.get(id)){
      levels.set(next,Math.max(levels.get(next),levels.get(id)+1));
      indegree.set(next,indegree.get(next)-1);
      if(indegree.get(next)===0)queue.push(next);
    }
  }
  if(queue.length!==ids.length)throw Error('cyclic hard knowledge graph');
  return levels;
}

const PALETTE={numbers:'#4e8cff',space:'#5ecbff',measure:'#f26d85',patterns:'#a78bfa',data:'#f5c451'};
export function buildCylinderSpace(atlas,grade,version=CYLINDER_VERSION){
 const space=buildRelationshipSpace(atlas),layout=buildCylinderLayout(atlas,grade,version);
 const starCup=version===STAR_CUP_VERSION,minY=Math.min(...layout.nodes.map(n=>n.y)),maxY=Math.max(...layout.nodes.map(n=>n.y));
 const offset=(maxY+(starCup?minY:0))/2;
 space.cylinderLayout=layout;space.cylinderOffset=offset;
 space.cylinderMaxRadius=Math.max(...layout.nodes.map(n=>n.r));
 // A navigation-only world anchor below the true lowest node. It is not an atlas object,
 // graph root, relation endpoint, pick target or learning record.
 space.cylinderOriginPosition=[0,minY-offset-(starCup?24:78),0];
 space.cylinderDomainCounts=Object.fromEntries(layout.sectors.map(s=>[s.themeId,layout.nodes.filter(n=>!n.thinking&&n.themeId===s.themeId).length]));
 space.cylinderThinkingCount=layout.nodes.filter(n=>n.thinking).length;
 space.cylinderById=new Map(layout.nodes.map(n=>[n.id,n]));
 space.relationshipVersion=version;space.defaultNetworkVersion=version;
 space.relationshipIds=new Set(layout.nodes.map(n=>n.id));
 space.relationshipScaffold=new Set([...layout.spines.flatMap(s=>s.edges),...layout.bridges].map(e=>e.prerequisiteId+'>'+e.topicId));
 space.cylinderSpineIds=new Set(layout.spines.flatMap(s=>s.nodeIds));space.cylinderRoots=new Set(layout.diagnostics.roots);
 // Two quiet real milestone labels per principal path, distributed by
 // actual height rather than by synthetic names or graph rearrangement.
 space.cylinderMilestoneIds=new Set();
 for(const s of layout.spines.filter(s=>s.index===0)){
   const ids=s.nodeIds,base=space.cylinderById.get(ids[0]).y,tip=space.cylinderById.get(ids.at(-1)).y;
   for(const part of [.32,.82]){
     const target=base+(tip-base)*part;
     const id=ids.reduce((best,id)=>Math.abs(space.cylinderById.get(id).y-target)<Math.abs(space.cylinderById.get(best).y-target)?id:best,ids[0]);
     space.cylinderMilestoneIds.add(id);
   }
 }
 for(const n of space.nodes.values()){
   const p=space.cylinderById.get(n.id);n.position=[p.position[0],p.y-offset,p.position[2]];
   n.color=p.thinking?'#e4dcff':PALETTE[n.themeId];
 }
 for(const p of space.packs.values()){
   const children=p.nodeIds.map(id=>space.nodes.get(id));p.position=[0,1,2].map(i=>children.reduce((s,n)=>s+n.position[i],0)/children.length);
   p.color=PALETTE[p.themeId];
 }
 for(const t of space.themes.values()){
   const sector=layout.sectors.find(s=>s.themeId===t.id),children=layout.nodes.filter(n=>!n.thinking&&n.themeId===t.id);
   // Decorative sector name, not a source node.
   const ys=children.map(n=>n.y).sort((a,b)=>a-b);
   const y=starCup?ys.at(-1)+26:Math.min(2*offset-18,ys[Math.floor((ys.length-1)*.90)]+26);
   const r=starCup?cylinderDomainRadiusBounds(y,version)[1]*layout.diagnostics.radialScale*.92:Math.max(...children.map(n=>n.r))*.94;
   t.position=[Math.cos(sector.center)*r,y-offset,Math.sin(sector.center)*r];t.color=PALETTE[t.id];
 }
 space.relationshipPositions=new Map(space.objects.map(o=>[o.key,[...o.position]]));
 space.networkVersion=version;space.networkView='oblique';return space;
}
