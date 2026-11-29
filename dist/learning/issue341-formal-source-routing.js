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
 // Third batch: factor search, program output, prime decomposition and products.
 // Each observation remains restricted to the exact reviewed native position.
 if(adapter.id==='issue341-B126-p107r'&&id==='factorlab'&&i===0&&proof.pairs?.length){
  const pairs=proof.pairs.map(([a,b])=>a+' × '+b).join('、');
  return {observation:'这次保存的长方形有 '+pairs+'，每一种都有 '+task.n+' 颗。旋转后相同的长方形只记一次。',connection:'从较短的一边开始找，什么时候可以确定所有因数对都找齐了？'};
 }
 if(adapter.id==='issue341-P105'&&id==='primetest'&&[0,1,2].includes(i)&&proof.factors?.length){
  const n=proof.value,fs=proof.factors.join('、'),label=({neither:'既不是质数也不是合数',prime:'是质数',composite:'是合数'})[proof.classification];
  if(label)return {observation:'这次根据试除记录和配对因数，核对出 '+n+' 的不同正因数是 '+fs+'，共 '+proof.factors.length+' 个；'+n+' '+label+'。',connection:['为什么1不能算作质数？','为什么2虽然是偶数，却仍是质数？','哪两个大于1的数相乘得到51？这怎样说明奇数不一定是质数？'][i]};
 }
 if(adapter.id==='issue341-P097'&&id==='factoruse'&&i===3&&proof.squares?.length===2){
  const [a,b]=proof.squares;
  return {observation:'这次保存的两块正方形面积分别是 '+a.side+' × '+a.side+' = '+a.area+' 格、'+b.side+' × '+b.side+' = '+b.area+' 格，合起来正好 '+proof.target+' 格。',connection:'为什么边长相加不是两块正方形的总面积？'};
 }
 if(adapter.id==='issue341-B218-p107p'&&id==='factoruse'&&i===4&&proof.steps?.length===2){
  return {observation:'这次保存的两次合并是 '+proof.steps.map(s=>s.left+' × '+s.right+' = '+s.value).join('；')+'，结果为 '+proof.answer+'。',connection:'把24拆成两个因子再调整相乘的顺序时，为什么不能把原来的24也乘进去？'};
 }
 if(adapter.id==='issue341-P043'&&id==='factorcode'&&[0,2].includes(i)&&proof.values?.length){
  return {observation:'这次表格按每次增加 '+task.step+' 的规则生成 '+proof.values.join('、')+'。'+(i===2?'其中也能被 '+task.highlight+' 整除的数是 '+proof.commonMultiples.join('、')+'。':''),connection:i===0?'如果继续填下一格，应该怎样引用上一格？':'为什么这些点亮的数既是6的倍数，也是4的倍数？'};
 }
 if(adapter.id==='issue341-B218-p105c'&&id==='factorcode'&&[1,3].includes(i)&&proof.output?.length){
  const factors=proof.mode==='factors';
  return {observation:'这次运行的规则从1检查到 '+proof.checked+'，'+(factors?'留下余数为0的因数：':'留下恰好有两个不同正因数的质数：')+proof.output.join('、')+'。',connection:factors?'为什么要检查到24本身，而不能提前停止？':'如果把记录条件换成只有一个因数，会留下哪个数？'};
 }
 if(adapter.id==='issue341-B218-p105f'&&id==='primeforest'&&[0,1,2,3].includes(i)&&proof.primeFactors?.length){
  const expr=proof.primeFactors.map((f,j)=>task.ns[j]+' = '+f.join(' × ')).join('；');
  if(proof.common){
   const {shared,hcf,lcm}=proof.common;
   return {observation:'这次拆到质数后的记录：'+expr+'。'+(shared.length?'配对的质数块是 '+shared.join('、')+'。':'没有相同的质数块。')+'最大公因数是 '+hcf+'，最小公倍数是 '+lcm+'。',connection:shared.length?'为什么最大公因数只使用配对的质数块，而最小公倍数还需要未配对的块？':'没有共同的质数块，为什么最大公因数仍然是1？'};
  }
  if(proof.firstCut)return {observation:'这次保存了不同的第一次拆法，两次最后得到的质数块相同：'+expr+'。',connection:'第一次拆法不同，为什么最后每种质数出现的次数仍相同？'};
  return {observation:'这次把数一直拆到质数，核对出的乘法关系是 '+expr+'。',connection:'相同的质数出现多次时，怎样把重复相乘写成幂？'};
 }


 // Fourth batch: checked decimal arithmetic, equivalence, percentage and
 // estimates, restricted to exact stage3-main positions.
 if(adapter.id==='issue341-P094'&&id==='decimalproduct'&&[0,1].includes(i)&&proof.unitsPerWhole&&proof.result){
  const unit=proof.unitsPerWhole===100?'百分之一':'十分之一';
  return {observation:'这次把 '+task.decimal+' 看成 '+proof.operandInSmallUnits+' 个'+unit+'，逐位乘 '+proof.multiplier+' 得到 '+proof.productInSmallUnits+' 个'+unit+'；每 '+proof.unitsPerWhole+' 份合成1，换回原单位是 '+(proof.result.numerator/proof.result.denominator)+'。',connection:i===0?'为什么整数记录是3192，换回原单位却是31.92？':'为什么16.0和16表示同一个量？'};
 }
 if(adapter.id==='issue341-B218-p094d'&&id==='decimaldivide'&&[0,1,2].includes(i)&&proof.steps?.length){
  const exchanges=proof.steps.slice(0,-1).filter(s=>s.r>0).map(s=>s.r+' 换成下一位的 '+s.r*10);
  return {observation:'这次逐位相除，'+(exchanges.length?'余数换单位的记录：'+exchanges.join('、')+'；':'各步没有留下需要换单位的余数；')+(proof.appendedZeros?'原数末尾补了 '+proof.appendedZeros+' 个0继续分；':'')+'最后余数为0，商是 '+proof.quotient+'，乘回 '+proof.divisor+' 得到原数 '+task.decimal+'。',connection:'为什么余数换成下一位的单位要乘10？商乘除数怎样帮助你核对原数？'};
 }
 if(adapter.id==='issue341-P059'&&id==='wholefractions'&&i===0&&proof.end?.[1]===1&&proof.unit?.[1]===1)
  return {observation:'这次从0出发，每一步走一个完整的1，最后到 '+proof.end[0]+'；用分数命名就是 '+proof.end.join('/')+'。',connection:'为什么分母是1时，分数表示几个完整的单位？'};
 if(adapter.id==='issue341-P019'&&id==='fdpswitch'&&i===1&&proof.recall?.length===3){
  const eq=proof.recall.map(r=>r.fraction.join('/')+' = '+r.decimal+' = '+r.percent+'%').join('；');
  return {observation:'这次核对的三组等量名字是 '+eq+'。换了名字，表示的量没有改变。',connection:'同一个整体中，为什么1/5等于20%，而1/4等于25%？'};
 }
 if(adapter.id==='issue341-P019'&&id==='pctCalculate37'&&[0,2].includes(i)&&proof.pieces?.length){
  const tens=proof.pieces.filter(p=>p===10).length,fives=proof.pieces.filter(p=>p===5).length;
  return {observation:'这次把 '+task.total+' 元作为整体，10%是 '+task.total/10+' 元，5%是 '+task.total/20+' 元；保存的拼法有 '+tens+' 块10%、'+fives+' 块5%，共 '+proof.percent+'%，金额是 '+proof.amount+' 元。',connection:i===0?'为什么求5%可以把10%的金额再平分成两份？':'如果整体改变，为什么同样的35%不一定是同样的金额？'};
 }
 if(adapter.id==='issue341-P068'&&id==='pctFraction37'&&i===1&&proof.steps?.length===2){
  const [whole,percent]=proof.steps.map(s=>s.value);
  return {observation:'这次先把 '+whole+' 颗珠子作为整个，再把8颗换成每百份的表示：8/'+whole+' = '+percent+'%。',connection:'如果红珠数和总珠数同时变成原来的2倍，占的百分比会改变吗？'};
 }
 if(adapter.id==='issue341-P013'&&['decimalestimate','estimatecheck'].includes(id)&&[0,1,2].includes(i)&&Number.isFinite(proof.estimate)){
  const comparison=task.candidate===undefined?'这里只需要一个大概的量，不是精确结果。':
   ((id==='decimalestimate'&&i===2)||(id==='estimatecheck'&&i===1))?'给出的 '+task.candidate+' 在合理数量范围内，但这不能保证每一位都算对。':'给出的 '+task.candidate+' 与合理数量范围不符，估算能帮助发现这类错误。';
  return {observation:'这次用附近好算的数估出 '+proof.estimate+'。'+comparison,connection:task.candidate===undefined?'如果需要精确人数，而不是大概人数，还需要知道哪些信息？':((id==='decimalestimate'&&i===2)||(id==='estimatecheck'&&i===1))?'为什么估算接近仍不能替代准确计算？':'不用算出精确结果，怎样利用数量大小发现这个错误？'};
 }
 if(adapter.id==='issue341-A214-decimal-representations'&&id==='decpercent'&&[0,1,2].includes(i)&&proof.equivalentNames?.length===3){
  return {observation:'这次百格作品中有 '+proof.wholeUnits+' 个整个和 '+proof.selectedHundredths.length+' 个百分之一；核对的等量名字是 '+proof.equivalentNames.join(' = ')+'。',connection:proof.wholeUnits?'当量超过一个整个时，为什么百分数也可以超过100%？':'为什么小数、分数和百分数可以表示百格图上的同一个量？'};
 }


 // Fifth batch: geometry facts from the exact submitted source, never from
 // an unchecked prediction or from the task type alone.
 if(adapter.id==='issue341-P101'&&id==='mirrorfold'&&[0,1,2].includes(i)&&proof.axis==='x=0'&&proof.fold?.matched&&proof.mappings?.length){
  const show=p=>'('+p.join(',')+')';
  const moved=proof.mappings.filter(p=>!p.fixed).map(p=>show(p.original)+' → '+show(p.image)).join('、');
  const fixed=proof.mappings.filter(p=>p.fixed).map(p=>show(p.original)).join('、');
  return {observation:'这次沿竖轴补出的对应点是 '+moved+'；横坐标变成相反数，纵坐标不变。'+(fixed?'轴上的 '+fixed+' 保持原位。':'')+'折回检查时对应点重合。',connection:['为什么对应点到对称轴的垂直距离相等？','为什么轴上的点不需要在另一侧再画一次？','为什么两部分面积相等还不足以证明它们轴对称？'][i]};
 }
 if(adapter.id==='issue341-P093'&&id==='foldprism'&&i===1&&proof.geometry?.closed){
  const g=proof.geometry;
  return {observation:'这次把 '+g.rectangles+' 个长方形和 '+g.triangles+' 个三角形合成三棱柱；核对出的棱有 '+g.edges+' 条，顶点有 '+g.vertices+' 个，没有留下未合上的边。',connection:'为什么三棱柱需要三个长方形侧面和两个三角形底面？'};
 }
 if(adapter.id==='issue341-P079'&&id==='netSurface'&&[0,1].includes(i)&&proof.faceAreas?.length){
  const areas=proof.faceAreas,unit=task.unit+'²';
  return {observation:'这次逐面核对了 '+areas.length+' 个面的面积：'+areas.join(' + ')+' = '+proof.surface+' '+unit+'。'+(proof.kind==='box'?'相对的面面积成对相等。':'一个正方形底和四个三角形侧面都计入外表面积。'),connection:i===0?'为什么长方体的表面积可以把三组相对面的面积分别乘2再相加？':'为什么三角形侧面的面积要除以2，而且底面只计算一次？'};
 }
 if(adapter.id==='issue341-P040'&&id==='prismFormulas'&&[1,2].includes(i)&&Number.isFinite(proof.baseArea)&&Number.isFinite(proof.volume)){
  const [a,b,c]=task.size,cylinder=task.kind==='cylinder',h=cylinder?b:c;
  const expr=cylinder?'3.14 × '+a+' × '+a:a+' × '+b+' ÷ 2';
  return {observation:'这次'+(cylinder?'用 π≈3.14 计算':'计算')+'底面积：'+expr+' = '+proof.baseArea+' cm²，再乘高 '+h+' cm，得到体积 '+proof.volume+' cm³。',connection:cylinder?'为什么圆周长乘高不是圆柱的体积？':'为什么先求三角形底面积，再乘两底面之间的距离？'};
 }
 if(adapter.id==='issue341-P020'&&id==='circleArea'&&[0,1].includes(i)&&proof.radius>0&&Number.isFinite(proof.circumference)&&Number.isFinite(proof.area)){
  const r=proof.radius,d=proof.diameter;
  return {observation:'这次展开圆的边界并核对：半径 '+r+' cm，直径 '+d+' cm。用 π≈3.14，周长为 '+proof.circumference+' cm，面积为 '+proof.area+' cm²。',connection:i===0?'为什么周长用直径乘π，而面积用半径的平方乘π？':'如果半径变成原来的2倍，周长和面积各变成原来的多少倍？'};
 }
 if(adapter.id==='issue341-B218-p093n'&&id==='nets'&&[0,1,2].includes(i)&&proof.cells?.length===6){
  if(proof.foldable&&proof.opposite?.length===2)
   return {observation:'这次六块方格折合后分别占据六个不同的面，保存的相对面配对也通过核对；正方体有6个面、12条棱和8个顶点。',connection:'为什么两块相对的面折起来不会共用一条棱？'};
  if(proof.foldable===false)
   return {observation:'这次六块方格折合时有面落在同一处，不能围出六个不同的正方体面；保存的重叠原因与折合结果一致。',connection:'为什么纸片有六块方格，还不能保证它可以折成正方体？'};
 }
 if(adapter.id==='issue341-B126-p115r'&&((id==='pointread'&&[0,1,2].includes(i))||(id==='pointstory'&&i===2))&&proof.points?.length){
  const points=proof.points.map(p=>'('+p.join(',')+')').join('、');
  const ending=task.polygon?'这些点共有 '+proof.points.length+' 个。':'每个点的第一项是横坐标，第二项是纵坐标。';
  return {observation:'这次逐点核对的坐标是 '+points+'。'+ending,connection:task.polygon?'怎样依次读取各个顶点的坐标，才能保持原来的图形？':task.axisNames?'为什么读图时要先看清横轴和纵轴各表示什么量？':proof.points.length===1?'横坐标改变而纵坐标不变时，点沿哪个方向移动？':'为什么交换两个坐标可能得到另一个位置？'};
 }


 // Sixth batch: signed quantities, distance, mass, time and length.
 if(adapter.id==='issue341-P095'&&id==='temperaturechange'&&[0,1].includes(i)&&proof.distance===Math.abs(task.end-task.start)){
  const a=Math.abs(task.start),b=Math.abs(task.end);
  return {observation:'这次从 '+proof.start+' 到 '+proof.end+'，先走 '+a+' '+proof.unit+' 到0，再走 '+b+' '+proof.unit+' 到终点，相差 '+a+' + '+b+' = '+proof.distance+' '+proof.unit+'。',connection:i===0?'为什么从3℃降到−5℃是降了8度，而不是2度？':'为什么从欠款到有余额时，要把零两边的距离相加？'};
 }
 if(adapter.id==='issue341-P063'&&id==='temperaturechange'&&i===2&&proof.orderedValues?.length===5)
  return {observation:'这次从小到大排列的温度是 '+proof.orderedValues.join(' < ')+'（℃）。越靠左的数越小，负数在0左边。',connection:'为什么−7比−3小，尽管7比3大？'};
 if(adapter.id==='issue341-B126-p095i'&&id==='temperaturechange'&&i===3&&proof.span===Math.abs(task.end-task.start))
  return {observation:'这次从 '+task.start+' 走到 '+task.end+'，经过0，总共走了 '+Math.abs(task.start)+' + '+Math.abs(task.end)+' = '+proof.span+' 格。',connection:'为什么0是一个位置，而不是额外的一格？'};
 if(adapter.id==='issue341-P016'&&id==='temperaturechange'&&i===4&&proof.difference===Math.abs(task.end-task.start))
  return {observation:'这次温度从 '+task.start+'℃ 降到 '+task.end+'℃，两个数都在0的左边，相差 '+proof.difference+'℃。',connection:'同在0的左边时，怎样从数轴上找出两点之间的距离？'};
 if(adapter.id==='issue341-P017'&&['negativefirst','negativecontext'].includes(id)&&i===(id==='negativefirst'?0:2)&&proof.points?.length){
  return {observation:'这次从 '+task.start+' 开始，每次减1，依次经过 '+proof.points.join('、')+'，共走 '+proof.points.length+' 步；经过0后继续向负数方向走。',connection:id==='negativefirst'?'为什么从0再向左一步是−1，而不是1？':'在这条模拟楼层数轴上，地面0与地下两层之间相隔几步？'};
 }
 if(adapter.id==='issue341-B126-p095s'&&id==='practicalmeasure'&&[1,4].includes(i)&&proof.shares?.length===task.people){
  const g=proof.gramsPerShare;
  return {observation:'这次把 '+task.total+' g 平均分成 '+proof.shares.length+' 份，每份 '+task.total+' ÷ '+proof.shares.length+' = '+g+' g，也就是 '+g/1000+' kg。',connection:i===1?'为什么换成千克后，每份面粉的实际质量不变？':'份数相同，为什么面粉总质量增加后每份也会增加？'};
 }
 if(adapter.id==='issue341-P012'&&id==='practicalmeasure'&&i===2&&proof.hops?.length&&proof.arrival){
  return {observation:'这次从09:20出发，保存的时间增量为 '+proof.hops.join(' + ')+' 分钟，合计105分钟，也就是1小时45分钟，到达 '+proof.arrival+'。',connection:'为什么1小时45分钟不能写成1.45小时？'};
 }
 if(adapter.id==='issue341-B126-p099c'&&id==='practicalmeasure'&&i===3&&proof.parts?.length===3&&proof.scale===100)
  return {observation:'这次按同一尺度接起三条带子，长度为 '+proof.parts.map(p=>p/proof.scale).join(' + ')+' = '+proof.total/proof.scale+' '+proof.unit+'。',connection:'为什么相加时必须先让三段长度使用同一个单位？'};

 // Seventh batch: exact checked formulas, equations, units and practical money.
 if(adapter.id==='issue341-P042'&&id==='formula36'&&[0,1].includes(i)&&proof.trials?.length){
  const rectangle=i===0,unit=rectangle?'cm':'cm²';
  const trials=task.required.map(d=>proof.trials.find(t=>t.correct&&t.dims[0]===d[0]&&t.dims[1]===d[1]));
  if(trials.every(Boolean)){
   const expr=trials.map(({dims:[a,b],result})=>(rectangle?'('+a+' + '+b+') × 2':a+' × '+b+' ÷ 2')+' = '+result+' '+unit).join('；');
   return {observation:'这次两个尺寸的正确记录分别是 '+expr+'。',connection:rectangle?'宽不变、长增加1厘米时，为什么周长增加2厘米？':'底不变、高增加1厘米时，为什么面积只增加3平方厘米？'};
  }
 }
 if(adapter.id==='issue341-B126-p109s'&&id==='formula36'&&i===2&&proof.cases?.includes(0)&&proof.cases.includes(1))
  return {observation:'这次代入公式3x＋2的两组正确记录是 3 × 2 + 2 = 8；3 × 5 + 2 = 17。',connection:'为什么把代入的数先乘3，再加2，而不是先把数加2再乘3？'};
 if(adapter.id==='issue341-B218-p109b'&&id==='twostep35'&&[0,2].includes(i)&&proof.shares===task.count&&proof.difference===task.total-task.fixed){
  const value=proof.difference/proof.shares;
  return {observation:'这次从总量 '+task.total+' 中去掉额外的 '+task.fixed+'，得到 '+proof.difference+'，再平均分成 '+proof.shares+' 份：'+proof.difference+' ÷ '+proof.shares+' = '+value+'。代回原关系：'+proof.shares+' × '+value+' + '+task.fixed+' = '+task.total+'。',connection:'为什么要先去掉额外的数量，再把剩下的量平均分？'};
 }
 if(adapter.id==='issue341-B126-p111t'&&id==='twostep35'&&i===1&&proof.trial?.equal)
  return {observation:'这次代回原式：3 × '+proof.trial.x+' + 5 = '+proof.trial.left+'，等式两边都是 '+proof.trial.right+'。',connection:'为什么把找到的数代回原式，比只写出这个数更能帮助核对结果？'};
 if(adapter.id==='issue341-P062'&&id==='bigproduct'&&i===2&&proof.rows?.length===2&&proof.product===60800)
  return {observation:'这次保留的两行部分积是 '+proof.rows.join(' 和 ')+'，相加得到 '+proof.product+'。20表示2个十，因此3040乘20是3040乘2后再乘10。',connection:'如果漏掉乘数20的个位0，最后得到的积会是原来的多少？'};
 if(adapter.id==='issue341-P051'&&id==='rateWords37'&&i===3&&proof.expected?.join(',')==='speed,price,density')
  return {observation:'这次核对的三个单位分别是千米/小时（每小时多少千米）、元/千克（每千克多少元）、克/立方厘米（每立方厘米多少克）。',connection:'为什么比较速度时，要把距离和对应的时间一起考虑？'};
 if(adapter.id==='issue341-P011'){
  if(id==='budgetchoices'&&i===1&&proof.cents===3000)
   return {observation:'这次表格中的三项价格合计 12 + 14.50 + 3.50 = 30.00 澳元。',connection:'如果只把点心的价格增加2澳元，表格的总价会怎样改变？'};
  if(id==='budgetchoices'&&i===2&&proof.choice==='left')
   return {observation:'这次换成相同的1 kg比较：5.80 ÷ 2 = 2.90 澳元/kg；1.60 × 2 = 3.20 澳元/kg。2 kg装的单位价格更低。',connection:'为什么直接比较两袋米的标价，不能判断哪一种每千克更便宜？'};
  if(id==='budgetchoices'&&i===3&&proof.cents===2420)
   return {observation:'这次核对的五件商品准确总价是 4.95 + 7.80 + 3.25 + 5.40 + 2.80 = 24.20 澳元；比25澳元预算少0.80澳元。',connection:'估算接近25澳元时，为什么还要计算准确总价才能确定是否超出预算？'};
  if(id==='pctCalculate37'&&i===1&&proof.choice==='right')
   return {observation:'这次核对两次减价：50 × 20% = 10 元；150 × 10% = 15 元。乙虽然减价百分数较小，实际减去的钱更多。',connection:'为什么比较减去的金额时，不能只比较20%和10%？'};
  if(id==='roughmoney'&&i===0&&proof.cents===1490)
   return {observation:'这次核对的准确总价是 4.95 + 2.10 + 7.85 = 14.90 澳元。估算约15澳元可以帮助核对数量级。',connection:'为什么估算15澳元适合先判断大概金额，却不能当作准确总价？'};
  if(id==='roughmoney'&&i===1)
   return {observation:'这次按题给现金取整规则核对：12.37 澳元向下取到12.35 澳元，8.48 澳元向上取到8.50 澳元；两次都只改变2分。',connection:'为什么取到最近5分时，不是所有金额都向上取整？'};
  if(id==='roughmoney'&&i===2&&proof.cents===3495)
   return {observation:'这次核对的准确找零是 50 − 6.90 − 8.15 = 34.95 澳元。36澳元与估算约35澳元接近，但不是准确找零。',connection:'怎样把找回的钱和两件商品的价格相加，检查是否等于付出的50澳元？'};
 }


 // Eighth batch: independently verified sharing, geometry, graphs and probability.
 if(adapter.id==='issue341-B218-p096w'&&id==='sharewholes'&&[0,1,2].includes(i)&&proof.total===task.wholes&&proof.pieceDenominator===task.people){
  const w=proof.wholePerPerson,n=proof.pieceNumerator,d=proof.pieceDenominator;
  const unit=i===1?'千克':'个面包';
  const amount=w?w+' + '+n+'/'+d:n+'/'+d;
  return {observation:'这次把 '+proof.total+' '+unit+' 平均分给 '+d+' 人：每人先分到 '+w+' 个完整单位，再分剩下的 '+n+' 个，每人再得 '+n+'/'+d+'。每人合计 '+amount+' '+unit+'，也就是 '+proof.total+'/'+d+' '+unit+'。',connection:i===0?'不够每人先分一个完整的面包时，为什么仍然可以平均分？':i===1?'为什么每人都先分5千克后，还要把剩下的5千克平均分给9人？':'为什么4个面包分给3人与3个面包分给4人，每人分到的量不一样？'};
 }
 if(adapter.id==='issue341-A-P005I'&&id==='triangleangles'&&i===0&&proof.originalChooseOrder?.length===3&&Math.abs(proof.independentAngleSumDegrees-180)<1e-7)
  return {observation:'这次把三个角放到同一直线上，核对 50° + 60° + 70° = 180°；第三个角是 180° − 50° − 60° = 70°。',connection:'如果已知的两个角变大，而三个角的和不变，第三个角会怎样变化？'};
 if(adapter.id==='issue341-A-P005J'&&id==='triangleangles'&&[1,2].includes(i)&&proof.triangulationCount===task.n-2&&proof.originalDiagonalOrder?.length===task.n-3){
  const k=proof.triangulationCount,sum=Math.round(proof.independentInteriorSumDegrees);
  const suffix=i===2?'；正六边形的六个内角一样大，'+sum+'° ÷ 6 = 120°。':'。';
  return {observation:'这次从同一个顶点连出 '+proof.originalDiagonalOrder.length+' 条对角线，把'+(i===1?'四边形':'正六边形')+'分成 '+k+' 个三角形，内角和为 '+k+' × 180° = '+sum+'°'+suffix,connection:i===1?'为什么分成两个不重叠的三角形后，可以把它们的内角和直接相加？':'如果六边形不是正六边形，内角和还会是720°吗？每个内角还一定是120°吗？'};
 }
 if(adapter.id==='issue341-B218-p114s'&&id==='solidpictures'&&[0,1,2].includes(i)){
  const expected=[['cuboid'],['cuboid','prism'],['cube','prism']][i];
  if(proof.categories?.join(',')===expected.join(',')&&expected.every((_,j)=>proof.revealed?.includes(j))){
   const obs=['这次展开的纸核对后对应长方体；纸片上的面折起来组成同一个立体。','这次打开两个模型核对：画1表示长方体，画2表示两头是三角形的立体。','这次打开两张纸对应的模型：纸1折成正方体，纸2折成两头是三角形的立体。'][i];
   const q=['怎样根据展开纸片的各个面判断折好后是不是长方体？','只看到平面上的一幅画时，为什么还要看立体的端面和其他面？','为什么不能只数展开纸片的数量，还要比较每片的形状和连接位置？'][i];
   return {observation:obs,connection:q};
  }
 }
 if(adapter.id==='issue341-B126-p107a'&&id==='decimalproduct'&&i===2&&proof.totalUnits===3192&&proof.unitsPerWhole===100&&proof.partialProducts?.length===2)
  return {observation:'这次分开的两块面积是 '+proof.partialProducts.join(' 和 ')+' 个百分之一，合计 '+proof.totalUnits+' 个百分之一，也就是 31.92。',connection:'为什么把456个百分之一拆成400和56个百分之一后，两块都要乘7，再把结果合起来？'};
 if(adapter.id==='issue341-P016'&&id==='proportionGraph37'&&i===1&&proof.initialPosition===1&&[1,2,-1].every(m=>proof.slopes?.includes(m)))
  return {observation:'这次保存的每步变化为 '+proof.slopes.join('、')+'，起点始终是1。每步变化为负时线向下；三条指定的线在横向为0时都经过(0,1)，不经过原点。',connection:'为什么即使每步变化保持不变，起点不是0时也不能直接说两个量成正比例？'};
 if(adapter.id==='issue341-B218-p112b'&&id==='chanceorder'&&i===1&&proof.theoretical?.map(v=>v.join('/')).join(',')==='3/4,6/12'&&proof.observed?.length===2)
  return {observation:'这次核对甲袋红珠的机会是 3/4，乙袋是 6/12 = 1/2，甲袋的理论机会更大；各模拟50次，记录红珠分别出现 '+proof.observed[0]+' 次和 '+proof.observed[1]+' 次。',connection:'为什么甲袋的红珠总数较少，抽到红珠的机会却更大？一次模拟的次数能保证恰好符合理论比例吗？'};
 if(adapter.id==='issue341-A214-chance-draws'&&id==='chance'&&[0,1,2].includes(i)&&proof.retainedOutcomes?.length===task.count&&proof.tally?.length===task.labels.length){
  const label=task.labels[0],p=proof.predictedFirstOutcome,o=proof.observedFirstOutcome;
  const rel=proof.comparison==='same'?'相同':proof.comparison==='higher'?'多 '+(o-p)+' 次':'少 '+(p-o)+' 次';
  const weight=task.weights[0],total=task.weights.reduce((a,b)=>a+b,0);
  return {observation:'这次 '+task.count+' 次模拟记录：'+task.labels.map((s,j)=>s+' '+proof.tally[j]+' 次').join('、')+'。'+label+'的理论机会是 '+weight+'/'+total+'；预测 '+p+' 次，实际 '+o+' 次，实际与预测'+rel+'。',connection:'如果再做同样多次模拟，为什么'+label+'出现的次数不一定和本次一样？'};
 }



 // Ninth batch: exact submitted geometry, parity and fraction representations.
 if(adapter.id==='issue341-P007F'&&id==='circleparts'&&[0,1,2].includes(i)&&proof.wrongToCorrectRadiusRedrawObserved){
  const g=proof.independentGeometry;
  if(g?.diameterStillPassesCenter&&g.diameterLengthInvariant){
   const r=g.radiusCm,d=g.diameterCm;
   const fact=i===0?'圆周是绕圆一整圈的边界，不是从圆心到边缘的线。':i===1?'直径转向 '+g.rotationDegrees+'° 后仍经过圆心，长度仍是 '+d+' 厘米。':'直径的一半是 '+d+' ÷ 2 = '+g.halfDiameterCm+' 厘米。';
   return {observation:'这次重新画出的圆半径是 '+r+' 厘米，直径是 '+r+' × 2 = '+d+' 厘米。'+fact,connection:['为什么经过圆心的整条直径等于两段半径的长度？','为什么改变直径方向不会改变它的长度？','如果只知道直径是10厘米，怎样找出半径？'][i]};
  }
 }
 if(adapter.id==='issue341-B126-p102f'&&id==='evenhalves'&&i===3&&proof.cases?.length===task.cases.length){
  const parity=task.cases.every(c=>c.kind==='parity');
  const facts=task.cases.map((c,j)=>c.kind==='parity'?c.n+' 是'+(proof.cases[j].answer==='even'?'偶数':'奇数'):c.a+' '+c.op+' '+c.b+' = '+proof.cases[j].answer);
  return {observation:'这次逐项核对的记录：'+facts.join('；')+'。'+(parity?'偶数可以两两配对而不剩，奇数会剩一个。':''),connection:parity?'为什么只看个位就能判断整个整数是奇数还是偶数？':'怎样用乘法与除法的对应关系核对这些结果？'};
 }
 if(adapter.id==='issue341-A-P052C'&&id==='quarters'&&i===1&&proof.observedCups?.length===3){
  const facts=proof.observedCups.map(c=>c.rationalNumerator+'/'+c.rationalDenominator+' = '+c.decimalName+'（水位 '+c.heightPercentage+'%）');
  return {observation:'这次核对的三个杯中水位与小数名字：'+facts.join('；')+'。同一个杯子的量不会因换名字而改变。',connection:'为什么四分之一和四分之三的小数名字相加正好等于1？'};
 }
 if(adapter.id==='issue341-A214-hundredths-construction'&&id==='tenthtohundred'&&[1,3].includes(i)&&proof.strips?.length===task.tenths&&proof.singles?.length===task.hundredths){
  const n=proof.tenthsAsHundredths,m=proof.singles.length,total=proof.totalHundredths;
  return {observation:'这次百格中 '+proof.strips.length+' 整行等于 '+n+' 个百分之一，再加 '+m+' 个百分之一：'+n+'/100 + '+m+'/100 = '+total+'/100 = '+total/100+'。两部分使用同一个整体，格子没有重复计算。',connection:'为什么先把十分之一换成百分之一，就可以直接把两部分的格数相加？'};
 }
 if(adapter.id==='issue341-A214-fraction-line'&&((id==='amounts'&&i===2)||(id==='hundredths'&&[1,2,3].includes(i)))&&proof.retainedMarks?.length&&proof.step?.length===2&&proof.location?.length===2){
  const [n,d]=proof.location;
  const marks=proof.retainedMarks.map(p=>p.join('/')).join('、');
  return {observation:'这次把0到 '+proof.rightEndpoint+' 的线段平均分成 '+proof.segments+' 小段，每段是 '+proof.step.join('/')+'；保存的逐段落点为 '+marks+'，最后到 '+n+'/'+d+'。',connection:proof.rightEndpoint==='1/10'?'为什么把十分之一再平均分成十份，每小份就是整个1的百分之一？':'如果每一小段的长度保持不变，多走一段会到哪个分数位置？'};
 }
 if(adapter.id==='issue341-A214-parity-pairs'&&((id==='parity'&&[0,1,3].includes(i))||(id==='evenhalves'&&i===0))&&Array.isArray(proof.originalPairs)&&Array.isArray(proof.unpairedIds)){
  const p=proof.originalPairs.length,r=proof.unpairedIds.length,n=2*p+r;
  const suffix=proof.halves?'；两个相等的部分各有 '+proof.halves[0]+' 个，'+proof.halves.join(' + ')+' = '+n+'。':'，因此 '+n+' 是'+(proof.parity==='even'?'偶数':'奇数')+'。';
  return {observation:'这次把 '+n+' 个物件两两配成 '+p+' 对，剩下 '+r+' 个，'+p+' × 2 + '+r+' = '+n+suffix,connection:proof.halves?'为什么两两配对后每对各取一个，就能得到两个同样多的部分？':r?'为什么奇数再增加1就能全部两两配对？':'为什么偶数去掉一个后，两两配对一定会剩一个？'};
 }


 // Tenth batch: exact core statistical investigation positions. These are
 // simulated records and selected plan commitments, not actual survey results.
 if(adapter.id==='issue341-A-P006C'&&id==='ownstudy'&&i===2&&proof.independentlyCountedTotal===15&&proof.simulatedCounts?.length===task.labels.length){
   const counts=proof.simulatedCounts;
   const facts=task.labels.map((label,j)=>label+'：'+counts[j]+' 人').join('、');
   return {observation:'这次只整理模拟答卷中的时长一列：'+facts+'；'+counts.join(' + ')+' = '+proof.independentlyCountedTotal+' 人。45个填写格包含三道题的回答，不是45人。',connection:'如果每人再回答一道题，总填写格数会怎样变化？只统计时长一列时，总人数会变吗？'};
 }
 if(adapter.id==='issue341-A-P006E'&&id==='studyplan'&&i===0&&proof.observedFinalChoices?.join(',')==='group,same,consistent')
   return {observation:'这次保存的调查计划选定了事先确定的一组人、同一个上学日前夜，以及统一用小时和相同精度记录睡眠时长。计划规定怎样收集，还没有实际收集数据。',connection:'如果有人记录起床时刻，另一些人记录睡了几小时，为什么这些数字不能直接比较？'};
 if(adapter.id==='issue341-A-P006F'&&id==='studyplan'&&i===2&&proof.selectedLimitation==='one-group-one-night-not-generalizable'&&proof.selectedImprovement==='repeat-same-method-on-other-nights')
   return {observation:'这次选出的限制是只记录这一小组和一晚，不能直接代表其他人或其他晚上；下一步选的是保留同样问法，在其他晚上重新记录并比较。',connection:'如果另一晚的记录与这次不同，为什么应该保留两次数据，而不是删掉不符合猜想的一次？'};
 if(adapter.id==='issue341-A-P006G'&&id==='ownstudy'&&i===1&&proof.observedFinalChoices?.join(',')==='clear,one,one')
   return {observation:'这次选定的三个问题都针对昨天：时长按整小时记录，主要用途和主要设备各只选一项，设备题允许选择未使用。这样每个人按相同时间和规则回答。',connection:'如果一人能为主要设备选三项，另一人只选一项，直接把选择次数当作人数会有什么问题？'};
 if(adapter.id==='issue341-A-P006I'&&id==='studyplan'&&i===1&&proof.sourceRowCount===8&&proof.frequencyTotal===8&&proof.independentFrequencyCounts?.length===task.cols[task.analysis].values.length){
   const labels=task.cols[task.analysis].values,counts=proof.independentFrequencyCounts;
   const facts=labels.map((label,j)=>label+' 小时：'+counts[j]+' 人').join('、');
   const most=proof.maximumCategoryIndices.map(j=>labels[j]+' 小时').join('和');
   const least=proof.minimumCategoryIndices.map(j=>labels[j]+' 小时').join('和');
   return {observation:'这次用8份模拟记录整理出的频数为 '+facts+'。人数最多的是 '+most+'，最少的是 '+least+'，频数相差 '+proof.maximumMinusMinimum+' 人。这里比较的是同一小组同一晚的记录。',connection:'为什么8小时和9小时的人数相同，也要把这两个并列最多的类别都指出来？'};
 }
 if(adapter.id==='issue341-A-P006K'&&id==='ownstudy'&&i===0&&proof.simulatedRespondentCount===15&&proof.observedQuestionCount===3&&proof.observedQuestionCells===45&&proof.frequencyTotal===15&&proof.independentFrequencyCounts?.length===task.cols[task.analysis].values.length){
   const labels=task.cols[task.analysis].values,counts=proof.independentFrequencyCounts;
   const facts=labels.map((label,j)=>label+' 小时：'+counts[j]+' 人').join('、');
   return {observation:'这次保存了 '+proof.simulatedRespondentCount+' 份模拟答卷，每份3题，共 '+proof.observedQuestionCells+' 个填写格。只在时长这一列计数得到 '+facts+'；频数之和仍是 '+proof.frequencyTotal+' 人。',connection:'为什么COUNTIF应引用时长这一整列，而不是把用途和设备两列的回答也算进去？'};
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
