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
function coreSampleObservation({adapter,binding},proof,task){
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
   return {observation:'这次核对的 '+b[0]+' 时到 '+c[0]+' 时相隔 '+(c[0]-b[0])+' 小时，共升温 '+(c[1]-b[1])+'℃，每小时升温 '+rate+'℃；两次记录之间只能按直线估计。',connection:'为什么比较升温快慢时，不能只比总共升了多少度？'};
  }
  if(i===2&&proof.scales.length>=2)return {observation:'这次改变了纵轴刻度，但同一组记录仍然是 '+values+'；'+a[0]+' 时到 '+b[0]+' 时增加 '+(b[1]-a[1])+'℃。',connection:'纵轴刻度改变时，为什么线段看起来更陡或更平，实际温度变化却不变？'};
 }
 if(adapter.id==='issue341-B218-p093n'&&id==='foldprism'&&i===0&&proof.foldable===false&&proof.cells?.length===6)
  return {observation:'这次保存的六块方格试折后，有面落到同一处，不能围成六个不同的正方体面；你选择的不能合成和重叠原因与折合记录一致。',connection:'怎样移动一块方格，才有可能让六块分别落在六个不同的面上？'};
 if(adapter.id==='issue341-B126-p112o'&&id==='chanceorder'&&(i===0||i===2)&&proof.quarters?.join(',')==='0,1,2,3,4')
  return {observation:'这次排序从不可能到一定依次对应 0、1/4、1/2、3/4、1。'+(i===0?'2颗蓝珠和2颗红珠时，两种机会各占一半。':'3/4 比 1/2 更接近1，但仍不是一定发生。'),connection:i===0?'同样是4颗珠子，蓝珠从1颗增加到3颗，抽到蓝珠的机会怎样变化？':'为什么3/4更接近一定发生，却不能说一定会发生？'};
 // Second batch: exact core native positions, already covered by the
 // matching submitted proof. Facts are reconstructed only from that proof.
 if(adapter.id==='issue341-B218-p105n'){
  const ns=task.ns;
  if(id==='factorlab'&&i===1&&proof.mode==='multiples'&&proof.lists[0]?.length===5)
   return {observation:'这次按每次增加 '+ns[0]+' 的规则记录了前五个正倍数：'+proof.lists[0].join('、')+'。',connection:'如果继续写下一个倍数，要在最后一个数上加多少？为什么？'};
  if(id==='factorlab'&&(i===2||i===3)&&proof.mode==='commonFactors')
   return {observation:'这次分别核对了 '+ns[0]+' 和 '+ns[1]+' 的因数；保存的公因数有 '+proof.selected.join('、')+'，其中最大的是 '+proof.selected.at(-1)+'。',connection:'一个数必须满足什么条件，才能同时成为这两个数的因数？为什么1也在里面？'};
  if(id==='factorlab'&&i===4&&proof.mode==='multiples'&&proof.selected.length===3)
   return {observation:'两条倍数记录中，前三个共同出现的正数是 '+proof.selected.join('、')+'；最先相遇的是 '+proof.selected[0]+'。',connection:'为什么下一次相遇还要再增加同样的数？'};
  if(id==='factorlab'&&i===5&&proof.mode==='prime'&&proof.classification==='prime')
   return {observation:'本次逐项核对了 '+ns[0]+' 的规定试除记录，没有找到1和自身以外的因数；'+ns[0]+' 是质数。',connection:'为什么找因数时，可以把大于平方根的因数和较小的因数配成一对？'};
  if(id==='factoruse'&&[0,1,2].includes(i)&&proof.mode==='divisible'){
   const n=ns[0],tests=proof.tests[0].map(({d,r})=>n+' 除以 '+d+' 余 '+r).join('；');
   return {observation:'这次保存的试除记录：'+tests+'。因此 '+n+(proof.classification==='yes'?' 能':' 不能')+'被6整除。',connection:'为什么只知道一个数能被2整除，或者只知道能被3整除，还不足以判断它能被6整除？'};
  }
  if(id==='primetest'&&i===3&&proof.mode==='recallPrimes')
   return {observation:'这次在1到 '+ns[0]+' 的范围内选出的质数是 '+proof.selected.join('、')+'。1没有被选入。',connection:'为什么质数恰好有两个不同的正因数，而1只有一个？'};
 }
 if(adapter.id==='issue341-B218-p115g'&&['pointbuild','pointaxes','pointstory'].includes(id)){
  const placed=proof.placed,show=p=>'('+p.join(',')+')';
  if(!Array.isArray(placed)||!placed.length)return null;
  const points=placed.map(show).join('、');
  if(id==='pointbuild'&&proof.closed){
   if(i===0){
    const xs=placed.map(p=>p[0]),ys=placed.map(p=>p[1]),w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys);
    return {observation:'这次放置并连起四个点 '+points+'，围成的长方形横边长 '+w+'、竖边长 '+h+'。',connection:'为什么求横边的长度只需比较两个横坐标？竖边呢？'};
   }
   if(i===1)return {observation:'在题目给出的三个角之外，这次补上了第四个点 '+points+'，并连成正方形。',connection:'已知三个角的坐标，怎样用相等的边长找到缺少的第四个角？'};
   if(i===2)return {observation:'这次在已知两点之外放上 '+points+'，并连成三角形；它有三个角。',connection:'如果改变第三个点的位置，什么时候三个点仍能围成三角形？'};
  }
  if(id==='pointaxes'){
   if(i===0)return {observation:'这次把 '+points+' 放在横轴与纵轴的交点，也就是原点。',connection:'为什么原点的横坐标和纵坐标都是0？'};
   if(i===1)return {observation:'这次保存的点是 '+points+'，横坐标为 '+placed[0][0]+'、纵坐标为 '+placed[0][1]+'。',connection:'从原点出发，两个坐标分别决定哪个方向的移动？'};
   if(i===2)return {observation:'这次在图上分别放出了 '+points+'；交换横坐标和纵坐标后，两个点的位置不同。',connection:'在什么情况下，交换两个坐标以后仍是原来的点？'};
  }
  if(id==='pointstory'&&i===0)return {observation:'这次保存的点是 '+points+'，横坐标为 '+placed[0][0]+'、纵坐标为 '+placed[0][1]+'。',connection:'如果把横坐标增加1，纵坐标不变，点会怎样移动？'};
  if(id==='pointstory'&&i===1)return {observation:'这次保存的模拟记录点是 '+points+'。在这张图中，(2,4) 表示2分钟走了4米。',connection:'为什么这里不能把(2,4)读成4分钟走了2米？'};
 }
 if(adapter.id==='issue341-B218-p101a'&&id==='shapeaxes'&&i>=0&&i<=6){
  const axes=proof.axes;
  if(!Array.isArray(axes)||proof.tested!==task.candidates.length)return null;
  const observation='这次试过全部 '+proof.tested+' 条候选线，'+(axes.length?'标出的 '+axes.length+' 条是真正的对称轴；沿这些线反射，图形能完全重合。':'没有一条能使原图完全重合，因此这个图形没有对称轴。');
  const questions=['为什么普通长方形沿对角线折叠不能完全重合？','正方形的对角线为什么也是对称轴？','等边三角形转动后，怎样找到原来那三条对称轴？','正六边形的对称轴分别通过哪些顶点或边的中点？','图形转动了30°，为什么对称轴也会转动而条数不变？','怎样从两边相等找到这条唯一的对称轴？','为什么把面积分成相等两半，不一定就是轴对称？'];
  return {observation,connection:questions[i]};
 }
 if(adapter.id==='issue341-P089'&&id==='parityrules'&&[0,1,2,3].includes(i)){
  const answer=proof.answer==='even'?'偶数':'奇数';
  if(Array.isArray(proof.piles)){
   const [a,b]=proof.piles;
   return {observation:'两堆原来分别落单 '+a.leftover+' 颗和 '+b.leftover+' 颗；合在一起后，工具显示 '+proof.totalPairs+' 对、'+proof.leftovers+' 颗落单，因此和是'+answer+'。',connection:proof.leftovers?'为什么一堆有落单、另一堆没有落单，合起来仍是奇数？':'两堆原来各有一颗落单，为什么合起来反而没有落单？'};
  }
  if(Number.isSafeInteger(proof.groupPairs)&&Number.isSafeInteger(proof.perGroup))
   return {observation:'这次配对图中，整份两两配成 '+proof.groupPairs+' 组，每组有 '+proof.perGroup+' 对相同位置的珠子，共 '+proof.totalPairs+' 对，没有落单，所以积是'+answer+'。',connection:'为什么一个因数是偶数时，不管另一个因数是奇数还是偶数，积都能两两配对？'};
 }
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
   return {...formalNote,...(coreSampleObservation(matched,proof,task)??{})};
  }
 });
 return Object.freeze({
  approvedPositions:selectedPositions.size,
  approvedFamilies:adapters.length,
  adapters:Object.freeze(adapters),
  ...routing
 });
}
