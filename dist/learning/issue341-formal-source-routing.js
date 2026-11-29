// Inert formal cutover wiring: no production entry imports this module.
// Only an independently approved, explicitly supplied formal manifest can select
// candidate sources. This module does NOT create or sign such a manifest.
import {createIsolatedThinkingFeedback} from './thinking-feedback.js';
import {ISSUE341_NORMALIZED_ADAPTERS,issue341GuideForBinding,
 issue341FeedbackForProof} from './issue341-candidate-feedback.js';
import {ISSUE341_FOLLOWUP_126_ADAPTERS} from './issue341-followup-126-candidates.js';
import {ISSUE341_FOLLOWUP_218_ADAPTERS} from './issue341-followup-218-candidates.js';
import {ISSUE342_A_P006_ADAPTERS} from './issue342-a355-p006-candidates.js';
import {ISSUE342_A_P001_P005_ADAPTERS} from './issue342-a355-next-66-candidates.js';
import {ISSUE342_A_FIRST33_ADAPTERS} from './issue342-a258-first33-candidates.js';
import {ISSUE342_A_NEXT11_ADAPTERS} from './issue342-a258-next11-candidates.js';
import {ISSUE343_B39_FIRST4_ADAPTERS} from './issue343-a214-b39-candidates.js';
import {ISSUE343_NEXT95_ADAPTERS} from './issue343-a214-next95-candidates.js';

const allFrozenCandidates=Object.freeze([...ISSUE341_NORMALIZED_ADAPTERS,
 ...ISSUE341_FOLLOWUP_126_ADAPTERS,...ISSUE341_FOLLOWUP_218_ADAPTERS,
 ...ISSUE342_A_P006_ADAPTERS,...ISSUE342_A_P001_P005_ADAPTERS,
 ...ISSUE342_A_FIRST33_ADAPTERS,...ISSUE342_A_NEXT11_ADAPTERS,
 ...ISSUE343_B39_FIRST4_ADAPTERS,...ISSUE343_NEXT95_ADAPTERS]);
const sourceKey=(sessionId,index)=>JSON.stringify([sessionId,index]);

// #378: use only proof fields already checked by the original exact-position
// submitted adapter. This changes the post-Check explanation, not the source,
// learner evidence, grade, pre-Check guide or candidate approval.
function coreSampleObservation({adapter,binding},proof){
 const source=binding.candidateSource;
 const id=source?.sessionId,i=source?.index;
 if(adapter.id==='issue341-P020'&&id==='triArea'){
  const dims=[[8,5],[6,4],[12,7],[10,5]][i];
  if(!dims)return null;
  const [b,h]=dims,half=i===1||i===2;
  if(proof.area!==b*h/(half?2:1)||(i<3&&proof.transformed!==true))return null;
  const equation=b+' × '+h+(half?' ÷ 2':'')+' = '+proof.area+' cm²';
  const observation=i===0?'这次移动右端三角形后拼成了长方形；底和垂直高不变，面积仍是 '+equation+'。':
    half?'这次复制并转动三角形，组成同底同高的平行四边形；原三角形面积是 '+equation+'。':
    '这次核对的是底 '+b+'、垂直高 '+h+'，平行四边形面积为 '+equation+'，不是底乘斜边。';
  const connection=i===0?'移走的三角形补到了哪里？为什么移动前后的面积相等？':
    i===1?'两个同样的三角形拼好以后，为什么求一个三角形的面积要除以2？':
    i===2?'高在三角形外面时，为什么仍然用垂直高而不是斜边计算面积？':
    '如果底和垂直高不变，只改变斜边，面积会变吗？';
  return {observation,connection};
 }
 if(adapter.id==='issue341-B218-p116t'&&id==='timebuilder'){
  const p=proof.points;
  if(!Array.isArray(p)||p.length<4)return null;
  const [a,b,c]=p,last=p.at(-1);
  const values=p.map(([t,v])=>t+'时 '+v+'℃').join('、');
  if(i===0)return {observation:'这次记录的 '+p.length+' 个点按时间连接：'+values+'。最后一个点表示 '+last[0]+' 时 '+last[1]+'℃。',connection:'从哪个点到哪个点温度下降？怎样从图上读出变化了多少度？'};
  if(i===1){
   const rate=(c[1]-b[1])/(c[0]-b[0]);
   return {observation:'这次核对的 '+b[0]+' 时到 '+c[0]+' 时相隔 '+(c[0]-b[0])+' 小时，共升温 '+(c[1]-b[1])+'℃，每小时升温 '+rate+'℃；两次实测之间只能按直线估计。',connection:'为什么比较升温快慢时，不能只比总共升了多少度？'};
  }
  if(i===2&&proof.scales.length>=2)return {observation:'这次改变了纵轴刻度，但同一组记录仍然是 '+values+'；'+a[0]+' 时到 '+b[0]+' 时增加 '+(b[1]-a[1])+'℃。',connection:'纵轴刻度改变时，为什么线段看起来更陡或更平，实际温度变化却不变？'};
 }
 if(adapter.id==='issue341-B218-p093n'&&id==='foldprism'&&i===0&&proof.foldable===false&&proof.cells?.length===6)
  return {observation:'这次保存的六块方格试折后，有面落到同一处，不能围成六个不同的正方体面；你选择的不能合成和重叠原因与折合记录一致。',connection:'怎样移动一块方格，才有可能让六块分别落在六个不同的面上？'};
 if(adapter.id==='issue341-B126-p112o'&&id==='chanceorder'&&(i===0||i===2)&&proof.quarters?.join(',')==='0,1,2,3,4')
  return {observation:'这次排序从不可能到一定依次对应 0、1/4、1/2、3/4、1。'+(i===0?'2颗蓝珠和2颗红珠时，两种机会各占一半。':'3/4 比 1/2 更接近1，但仍不是一定发生。'),connection:i===0?'同样是4颗珠子，蓝珠从1颗增加到3颗，抽到蓝珠的机会怎样变化？':'为什么3/4更接近一定发生，却不能说一定会发生？'};
 return null;
}
export function createIssue341ManifestGatedRouting(formalManifest){
 if(formalManifest?.schema!=='math-evidence-reviewed-sources/1'||
    !Array.isArray(formalManifest.tasks))
  throw new TypeError('Explicit reviewed formal manifest required');
 const candidateSources=new Map();
 for(const family of allFrozenCandidates){
  for(const source of family.sources){
   const key=sourceKey(source.sessionId,source.index);
   if(candidateSources.has(key))throw new Error('Overlapping candidate source positions');
   candidateSources.set(key,{family,source});
  }
 }
 const approvedByFamily=new Map(),legacyPositions=new Set(),candidateEntries=[];
 for(const entry of formalManifest.tasks){
  if(!entry||typeof entry!=='object')throw new TypeError('Invalid formal entry');
  if(typeof entry.adapter==='string'&&entry.adapter.startsWith('issue341-'))
   candidateEntries.push(entry);
  else if(typeof entry.sessionId==='string'&&Number.isSafeInteger(entry.index))
   legacyPositions.add(sourceKey(entry.sessionId,entry.index));
 }
 const selectedPositions=new Set();
 for(const entry of candidateEntries){
  if(typeof entry.sessionId!=='string'||!entry.sessionId||
     !Number.isSafeInteger(entry.index)||entry.index<0||
     typeof entry.nodeId!=='string'||typeof entry.type!=='string'||
     typeof entry.taskHash!=='string'||!/^[0-9a-f]{64}$/.test(entry.taskHash)||
     entry.method!==null)
   throw new TypeError('Malformed or unreviewed candidate manifest entry');
  const key=sourceKey(entry.sessionId,entry.index), declared=candidateSources.get(key);
  if(!declared||declared.family.id!==entry.adapter||
     declared.source.nodeId!==entry.nodeId||
     declared.source.type!==entry.type||
     declared.source.taskHash!==entry.taskHash)
   throw new Error('Candidate manifest source does not match frozen original');
  if(legacyPositions.has(key)||selectedPositions.has(key))
   throw new Error('Duplicate or overlapping formal source position');
  selectedPositions.add(key);
  if(!approvedByFamily.has(entry.adapter))approvedByFamily.set(entry.adapter,new Map());
  approvedByFamily.get(entry.adapter).set(key,declared.source);
 }
 // Register each family at most once, but a binding can see only the exact
 // subset explicitly written to the independently approved formal manifest.
 const adapters=allFrozenCandidates.filter(f=>approvedByFamily.has(f.id))
  .map(family=>{
   const allowed=approvedByFamily.get(family.id);
   const sources=Object.freeze([...allowed.values()]);
   const types=Object.freeze([...new Set(sources.map(s=>s.type))]);
   return Object.freeze({...family,types,sources,binding:(task,context)=>{
    if(typeof context?.sessionId!=='string'||!Number.isSafeInteger(context.index))
     return null;
    const approved=allowed.get(sourceKey(context.sessionId,context.index));
    if(!approved||task?.type!==approved.type)return null;
    const original=family.binding(task,context);
    if(!original||original.candidateSource?.nodeId!==approved.nodeId||
       original.candidateSource?.taskHash!==approved.taskHash||
       original.candidateSource?.type!==approved.type)
     return null;
    // This field is only derived from a matching *formal manifest row*.
    return Object.freeze({...original,strictAApproved:true});
   }});
  });
 const routing=createIsolatedThinkingFeedback({adapters,
  guideForBinding:issue341GuideForBinding,
  feedbackForProof:(matched,proof,task,model,record,context)=>{
   const note=issue341FeedbackForProof(matched,proof,task,model,record,context);
   if(!note)return null;
   // The isolated proposal-only marker must not leak into a future
   // independently approved production feedback route.
   const {proposalStatus,candidateFamily,...formalNote}=note;
   return {...formalNote,...(coreSampleObservation(matched,proof)??{})};
  }
 });
 return Object.freeze({
  approvedPositions:selectedPositions.size,
  approvedFamilies:adapters.length,
  adapters:Object.freeze(adapters),
  ...routing
 });
}
