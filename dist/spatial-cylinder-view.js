// The star cup and the legacy cylinder share the real relationship workspace.
import {buildRelationshipSpace} from './spatial-relationship.js';
import {buildCylinderLayout,cylinderDomainRadiusBounds,relativeHeightLayout} from './spatial-cylinder.js';
import {STAR_CUP_VERSION} from './spatial-model.js';
export {CYLINDER_VIEW_KEY} from './spatial-model.js';
export const CYLINDER_VERSION=54;
const PALETTE={numbers:'#4e8cff',space:'#5ecbff',measure:'#f26d85',patterns:'#a78bfa',data:'#f5c451'};
export function buildCylinderSpace(atlas,grade,version=CYLINDER_VERSION,{relativeHeight=false}={}){
 const space=buildRelationshipSpace(atlas),original=buildCylinderLayout(atlas,grade,version),layout=version===STAR_CUP_VERSION&&relativeHeight?relativeHeightLayout(original,atlas):original;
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
   const ids=s.nodeIds,base=original.nodes.find(n=>n.id===ids[0]).y,tip=original.nodes.find(n=>n.id===ids.at(-1)).y;
   for(const part of [.32,.82]){
     const target=base+(tip-base)*part;
     const oldY=id=>{const p=space.cylinderById.get(id);return p.originalY??p.y;};
     const id=ids.reduce((best,id)=>Math.abs(oldY(id)-target)<Math.abs(oldY(best)-target)?id:best,ids[0]);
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
   const originalTop=Math.max(...children.map(n=>n.originalY??n.y))+26;
   const r=starCup?cylinderDomainRadiusBounds(originalTop,version)[1]*layout.diagnostics.radialScale*.92:Math.max(...children.map(n=>n.r))*.94;
   t.position=[Math.cos(sector.center)*r,y-offset,Math.sin(sector.center)*r];t.color=PALETTE[t.id];
 }
 space.relationshipPositions=new Map(space.objects.map(o=>[o.key,[...o.position]]));
 space.networkVersion=version;space.networkView='oblique';return space;
}
