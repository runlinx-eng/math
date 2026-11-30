// #378: review the exact existing evidence routes for the 400 native
// stage-3-main positions. This does NOT re-admit sources, grade reasoning,
// replay the 949 archived original Checks, or treat an example as student work.
import test from 'node:test';
import {assertCoreFeedbackLedger} from './core-thinking-feedback-ledger.mjs';
import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {inventory} from '../scripts/teaching-tool-inventory.mjs';
import {auditLearningEvidence,registeredExampleFor} from '../scripts/audit-learning-evidence.mjs';
import {EVIDENCE_ADAPTERS,createEvidenceAdapterRegistry} from '../dist/learning/evidence-adapters.js';
import {LESSONS} from '../dist/learning/catalog.js';
import {TASKS,PRACTICE,defaultModel,exampleModel,validModel,inspect} from '../dist/learning/tasks.js';
import {BRIDGES} from '../dist/learning/bridges.js';
import {ensureB39Ready} from '../dist/learning/phase4/async-batches.js';
import {thinkingGuide,thinkingFeedback} from '../dist/learning/thinking-feedback.js';
import {ISSUE341_FORMAL_MANIFEST,hasIssue341FormalSource} from '../dist/learning/issue341-formal-admissions.js';
import {createIssue341ManifestGatedRouting} from '../dist/learning/issue341-formal-source-routing.js';

const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8'),json=p=>JSON.parse(read(p));
const key=(id,index)=>'native:'+id+':'+index;
function productionRoutes(routing){
 // Extract precisely the production controller's two route functions. The
 // async route is fully loaded here; startup/recovery remains a browser check.
 const src=read('dist/learning/learn.js'),a=src.indexOf('const formalGuide='),b=src.indexOf('function ensureIssue341FormalRouting(',a);
 assert.ok(a>=0&&b>a,'production route boundary');
 return new Function('thinkingGuide','thinkingFeedback','hasIssue341FormalSource','issue341FormalRouting',src.slice(a,b)+'\nreturn {guide:formalGuide,feedback:formalFeedback};')(thinkingGuide,thinkingFeedback,hasIssue341FormalSource,routing);
}
test('#378 core thinking review uses exact source admissions and rejects missing or stale current submission',async()=>{
 await ensureB39Ready();
 const grade=json('dist/data/grade-panorama-lite.json'),inv=inventory({lessons:LESSONS,tasks:TASKS,practice:PRACTICE,bridges:BRIDGES,gradeData:grade,thinkingIds:grade.specialRisks?.thinkingNodes?.ids||[]});
 const core=inv.native.filter(r=>r.scope==='stage3-main');assert.equal(core.length,400);assert.equal(new Set(core.map(r=>r.key)).size,400);
 const manifest=json('docs/spatial-learning/evidence-review-manifest.json');
 assert.equal(manifest.tasks.length,1762);
 const admitted=new Map(manifest.tasks.map(r=>[key(r.sessionId,r.index),r]));assert.equal(admitted.size,1762);
 assert.deepEqual(manifest.tasks.filter(r=>r.adapter.startsWith('issue341-')),ISSUE341_FORMAL_MANIFEST.tasks);
 const feedbackLedger=assertCoreFeedbackLedger(core,admitted);
 const map=json('docs/spatial-learning/thinking-source-map.json');
 const sourceMethods=new Map(map.groups.flatMap(g=>g.nodes.map(n=>[n.id,g.code])));
 assert.equal(sourceMethods.size,48);assert.equal(map.untagged.length,2);
 const routing=createIssue341ManifestGatedRouting(ISSUE341_FORMAL_MANIFEST);
 const actual=productionRoutes(routing),familyIds=new Set(routing.adapters.map(a=>a.id));
 // Identical current regression distinction to scripts/audit-learning-evidence
 // --current: current legacy replay capability, exact formal source bindings,
 // not fresh replays of historical original Checks or newly granted A.
 const report=await auditLearningEvidence({guideFor:routing.guide,currentFormalBindingFor:(task,context)=>{
  const match=routing.registry.resolve(task,context).match;
  return familyIds.has(match?.adapter.id)&&match.binding.strictAApproved===true;
 }});
 const audited=new Map(report.rows.map(r=>[r.id,r]));assert.equal(audited.size,report.rows.length);
 const legacyRegistry=createEvidenceAdapterRegistry(EVIDENCE_ADAPTERS);
 const rows=[],errors=[],positiveReview=[];
 for(const row of core){
  const t=TASKS[row.sessionId][row.index],context={sessionId:row.sessionId,index:row.index},entry=admitted.get(row.key),e=audited.get(row.key);
  const base={...row,prompt:t.prompt??'',historicalAdmission:entry?{adapter:entry.adapter,nodeId:entry.nodeId,taskHash:entry.taskHash,method:entry.method}:null,semanticHumanReview:false,learnerMasteryVerified:false};
  try{
   assert.ok(e&&e.sourceMapped&&e.defaultModelValid&&e.graderCallable,'original evidence audit source and grader');
   assert.equal(e.nodeId,row.nodeId);assert.equal(e.type,row.type);
   if(entry){assert.equal(entry.nodeId,row.nodeId);assert.equal(entry.type,row.type);}
   if(entry?.method){assert.equal(sourceMethods.get(entry.method.nodeId),entry.method.code,'manifest method points to original source map');}
   const guide=actual.guide(t,context),m=defaultModel(t),done=exampleModel(t);
   const before=JSON.stringify({t,m,done});
   assert.equal(!!guide,!!entry,'production optional guide exactly follows reviewed source positions');
   assert.equal(!!guide,e.optionalThinkingGuide,'same guide as current source regression');
   assert.ok(validModel(t,m)&&validModel(t,done));assert.equal(inspect(t,m).correct,false);
   // No fabricated successful submitted evidence is used here.
   assert.equal(actual.feedback(t,m,null,context),null,'empty work without submitted record');
   assert.equal(actual.feedback(t,done,{attempts:[]},context),null,'diagnostic example alone is not a submission');
   assert.notDeepEqual(m,done,'initial and diagnostic models differ');
   const stale={attempts:[{value:structuredClone(m)}],support:false};
   assert.equal(actual.feedback(t,done,stale,context),null,'latest submission does not match current work');
   assert.equal(actual.feedback(t,m,{attempts:[{value:structuredClone(done)}]},context),null,'modified/rewound work does not inherit old feedback');
   assert.equal(JSON.stringify({t,m,done}),before,'route does not change task or model');
   assert.equal(actual.guide(t,{sessionId:'__378_nonexistent_native__',index:row.index}),null,'unknown source cannot get a guide');
   if(entry?.adapter.startsWith('issue341-'))assert.ok(e.currentFormalBinding&&!e.replayVerified,'formal historical admission is not a current replay');
   const leads=[];
   if(!entry)leads.push('no-reviewed-source-binding');
   if(e.freeTextFields.length)leads.push('free-explanation-not-automatically-graded');
   if(e.evidenceLevel==='C')leads.push('final-result-only-in-current-audit');
   if(e.evidenceLevel==='E')leads.push('unverified-history-or-owner-in-current-audit');
   // Grid source labels must not be inferred from the widget type. Exercise
   // the checked-result branch with a diagnostic fixture, not learner evidence.
   if(t.type==='grid'){
    const note=actual.feedback(t,done,{attempts:[{value:structuredClone(done)}]},context);
    assert.ok(note&&note.method===null,'grid observation remains untagged');
    assert.ok(note.observation.includes(`${done.selected.length} 格`),'grid observation still describes the checked work');
    leads.push('grid-result-observation-no-source-tag');
   }
   // Use the same current action-based fixtures as the legacy evidence audit,
   // not an exampleModel with missing event history. A synthetic record probes
   // the feedback route only; it is not a real learner Check or a new admission.
   if(e.replayVerified||!entry){
    const category=e.replayVerified?'legacy':'unbound';
    const review={key:row.key,category,adapter:e.evidenceAdapter??null,prompt:t.prompt??'',type:t.type,diagnosticOnly:true};
    positiveReview.push(review);
    try{
     let candidate=done;
     if(category==='legacy'){
      const selected=legacyRegistry.resolve(t,context).match?.adapter;
      assert.ok(entry&&selected&&selected.id===e.evidenceAdapter,'exact legacy replay adapter');
      candidate=registeredExampleFor(t,context,selected);
      assert.ok(selected.replay(t,candidate,context),'original current replay fixture');
     }
     assert.ok(validModel(t,candidate),'valid diagnostic work');
     review.exampleCorrect=inspect(t,candidate).correct===true;
     const record={attempts:[{value:structuredClone(candidate)}],support:false};
     const saved=JSON.stringify({t,candidate,record});
     const note=actual.feedback(t,candidate,record,context);
     review.feedback=note?structuredClone(note):null;
     assert.equal(JSON.stringify({t,candidate,record}),saved,'feedback does not mutate work or record');
     if(category==='legacy'){
      assert.ok(review.exampleCorrect,'legacy fixture passes original grader');
      assert.ok(note,'successful legacy replay with matching submission returns feedback');
      assert.equal(actual.feedback(t,candidate,record,{sessionId:'__378_nonexistent_native__',index:row.index}),null,'legacy feedback cannot inherit an unknown source');
      assert.equal(actual.feedback(t,candidate,{attempts:[{value:structuredClone(m)}]},context),null,'legacy replay cannot inherit a stale submission');
      assert.equal(actual.feedback(t,m,record,context),null,'rewound work cannot inherit a legacy replay');
     }else if(t.type==='grid'){
      assert.ok(review.exampleCorrect&&note,'four unbound grids retain checked representation observations');
     }else{
      assert.equal(note,null,'unbound non-grid must not claim reviewed thinking feedback');
      if(!review.exampleCorrect)leads.push('unbound-example-not-correct-needs-positive-fixture');
     }
     if(note){
      for(const field of ['title','observation','connection'])assert.ok(typeof note[field]==='string'&&note[field].trim(), 'nonempty '+field);
      assert.ok(Array.isArray(note.detail)&&note.detail.every(x=>typeof x==='string'),'text detail only');
      const method=note.method?{nodeId:note.method.nodeId,code:note.method.code}:null;
      assert.deepEqual(method,entry?.method??null,'no unapproved or changed method labels');
     }
     review.gatesPassed=true;
    }catch(err){review.error=String(err?.message??err);throw err;}
   }
   rows.push({...base,currentEvidenceLevel:e.evidenceLevel,currentEvidenceReason:e.evidenceReason,currentLegacyReplayVerified:e.replayVerified,currentFormalBinding:!!e.currentFormalBinding,sourceThinkingCode:e.sourceThinkingCode,guide:guide?{summary:guide.summary,question:guide.question}:null,guideRequiresExactSource:true,negativeFeedbackGatesPassed:true,ungradedFreeText:e.freeTextFields,leads});
  }catch(err){const error=String(err?.message??err);errors.push({key:row.key,error});rows.push({...base,error,leads:['source-or-gate-error']});}
 }
 // Source-specific post-check reflection regression. These are diagnostic replay
 // fixtures, not learner work. Every key must remain a legacy core position.
 const measurementReflections={
  "readscales:0": "400到600相差多少克？指针在正中间，为什么读数是500克，而不是400克或600克？",
  "readscales:1": "150和200之间相差50毫升。液面在正中间，要从150再加多少毫升？",
  "readscales:2": "20和22、22和24的间隔都是2度。怎样从22与24之间的位置读出23℃？",
  "readscales:3": "1厘米分成10小格，每格是多长？12厘米再接上7小格，为什么是12.7厘米？",
  "readscales:4": "1分26.4秒中，1分是60秒。为什么把60和26.4相加，而不是把1和26.4相加？",
  "decimalunits:0": "3250克中有几个完整的1000克，还剩多少克？为什么3.25千克表示同一份质量？",
  "decimalunits:1": "1千米是1000米。0.45千米表示1000米的哪一部分？为什么换成米后是450？",
  "decimalunits:2": "1米是100厘米，1厘米是10毫米。为什么从米换到毫米要经过两次单位换算？",
  "unitstories:0": "每份0.75千克，三份是2.25千克。为什么要先求三份合计，再用1000克对应1千克？",
  "unitstories:1": "把2.5升写成2500毫升后，怎样和2450毫升比较？为什么不能直接比较2.5与2450？",
  "unitstories:2": "1.5小时是90分钟。每小时60千米，也就是每分钟1千米；怎样用两个相同的时间单位核对路程？",
  "practicalmeasure:0": "2.5千克写成2500克后，面粉的总量变了吗？为什么平均分之前换成克更方便记录？",
  "lperim:0": "横着的一整段长6，已知其中一段长4，缺的一段为什么是2？沿凹进去的外边走时这段也要算吗？",
  "lperim:1": "沿L形外边走一圈，拐进去的边算不算？为什么两块长方形之间的分界不算外边？",
  "lperim:2": "你搭出的L形外边一圈是40厘米。如果改变两块长方形的接法，怎样检查外边仍然是40厘米？",
  "areaPerim:0": "两个长方形的面积都是24平方厘米。为什么长和宽相乘一样，长和宽相加却可以不一样？",
  "areaPerim:1": "两个长方形的周长都是20厘米。为什么长和宽的和一样，它们的乘积却可以不一样？",
  "areaPerim:2": "2×12和4×6都等于24；2+12和4+6却不相等。这怎样解释面积一样、外边不一样长？",
  "rectsplit:0": "L形拆成两块长方形时，怎样确认没有重叠或遗漏？如果换一条分界，面积合计会变吗？",
  "rectsplit:1": "T形的顶部和下面可以各算一块。为什么接在一起的分界不能让同一块方格被算两次？",
  "rectsplit:2": "3×5和2×4分别表示哪一块房间的面积？为什么15加8得到整个房间的平方米数？",
  "polyArea:0": "梯形中间长方形和两边三角形的面积怎样合起来？为什么也可以用（6＋10）×4÷2核对？",
  "polyArea:1": "8×6的外框包含整个风筝形和四个角。为什么从外框面积减去四个角，就只留下风筝形？",
  "polyArea:2": "花园的长方形是12×8，旁边三角形的底是3、高是8。为什么三角形这一块还要除以2？",
  "prismFormulas:0": "上边6、下边10、高4的梯形面积是32平方厘米。怎样用中间长方形与两侧三角形核对这个数？",
  "circleArea:2": "中间的长方形和两个半圆怎样合出面积？为什么外边只算两条直边和一个圆的周长，不算内部接缝？",
  "netSurface:2": "无盖盒子只需要底面和四个侧面。如果加上30×20的上盖，会增加多少平方厘米的纸面？",
  "convertUnits37:0": "1米是100厘米，1平方米的长和宽都要换成厘米。为什么要乘100×100，而不是只乘100？",
  "convertUnits37:1": "2.5小时先换成150分钟，再换成9000秒。为什么从小时到秒要乘两次60？",
  "convertUnits37:2": "1000立方厘米是1升。2500立方厘米中有2个1000和剩下的500，为什么合起来是2.5升？"
};
 const measurementKeys=Object.keys(measurementReflections);
 assert.equal(measurementKeys.length,30);
 for(const key of measurementKeys){
  const review=positiveReview.find(r=>r.key==='native:'+key);
  assert.ok(review&&review.category==='legacy'&&review.gatesPassed,'reviewed source '+key);
  assert.equal(review.feedback?.connection,measurementReflections[key],'source-specific reflection '+key);
  assert.equal(review.feedback?.method,null,'no new thinking tag '+key);
 }
 // Review the exact admitted ratio/proportion native positions; use the same
 // replay-based fixtures and unchanged source/record gates as the full review.
 const ratioReflections={
  "pctIdeas37:0": "从红2、蓝3变成红4、蓝6，两种颜色都乘了2。为什么红4、蓝5不能保持原来的配比？",
  "ratioProblem37:0": "蓝珠从5变成15，是原来的几倍？要保持红蓝3:5，红珠也要怎样变化？",
  "ratioProblem37:1": "每2个苹果对应5个橙子。20个橙子可以分成几组5个？苹果需要几组2个？",
  "ratioProblem37:2": "红1、蓝4同时乘3，和同时加2，为什么只有前一种保持原来的配比？",
  "rateWords37:0": "2袋有6颗，每袋有几颗？袋数变成4时，为什么总颗数也要翻倍？",
  "rateWords37:1": "工作量相同、每人速度相同时，人数从2变成4，天数为什么要从12变成6？两次的人数乘天数相等吗？",
  "ratioNotation37:0": "红蓝3:2时，全部是5份。为什么红占全部的3/5，而红与蓝的比是3:2？",
  "proportion37:0": "2支笔6元，4支笔12元。每支价格保持多少？为什么4支10元不能保持同一单价？",
  "proportion37:1": "2人12天、4人6天、8人3天，哪一个乘积一直不变？在题目的效率条件下，这个乘积表示什么？",
  "ratioLink37:0": "红2份、蓝5份。把蓝色作比较对象时分母是5，把全部作整体时分母为什么是7？",
  "ratioLink37:1": "从横向2、纵向6到横向3、纵向9，纵向都是横向的几倍？如果横向是4，纵向应是多少？",
  "recipeScale37:0": "4人用200克面粉，每人对应多少克？人数变成6时，怎样保持每人对应的面粉量不变？",
  "recipeScale37:1": "3千克12元，每千克多少钱？单价不变时，5千克的总价怎样得到？",
  "ratioShare37:0": "40颗按3:5分，为什么先除以3+5而不是只除以3或5？甲乙分别拿几份？",
  "ratioShare37:1": "把小乔的数量看成1份，小安有3份，小丁为什么有6份？30颗要平均分成多少小份？",
  "ratioShare37:2": "甲乙按2:3分，甲拿2份，全部有5份。为什么甲占全部的2/5而不是2/3？",
  "ratioDivide37:0": "60元按2:3分，一小份是多少元？怎样用甲乙的金额之和核对没有多分或少分？",
  "ratioDivide37:1": "10颗和14颗都可以按每2颗一小份来数。为什么两数同时除以2得到5:7，配比却不变？",
  "ratioDivide37:2": "按1:2:3分180颗，全部共有几份？为什么丙拿到的90颗是总量的一半？",
  "pctIdeas37:2": "原长2、宽1都乘2后，两条边各是多少？为什么两条对应边必须乘同一个倍数，而不是各加2？",
  "recipeScale37:2": "长4、宽2同时缩成一半后，分别是多少？为什么只把其中一条边缩成一半不能保持原来的形状？",
  "scaleMap37:0": "图上1厘米对应实际50厘米。求实际墙长要乘50，求图上门宽为什么要先统一单位再除以50？",
  "scaleMap37:1": "同一面实际4.5米的墙，从1:50图换到1:100图，为什么图上墙长变成原来的一半，而实际长度不变？",
  "scaleMap37:2": "1:25000的地图上6.5厘米对应实际多少厘米？为什么换成千米还要除以100000？",
  "proportion37:2": "4支笔6元，先求一支的价格，再求10支的价格。为什么不能把6元直接乘10？",
  "ratioLink37:2": "y是x的3倍。把x=4代进去，为什么得到12？如果输入变成5，输出怎样变？",
  "rateWords37:2": "120英里用了2小时，平均每小时走60英里。为什么结果的单位是英里/小时，而不是英里？",
  "proportionGraph37:2": "3千克6元，每千克2元。单价不变时，5千克为什么是10元，0千克为什么是0元？",
  "proportion37:3": "每千克2元，横轴每增加1千克，纵轴就增加2元。为什么这些点在同一直线上，而且经过原点？",
  "proportionGraph37:0": "比较图上的（1，2）、（2，4）和（4，8），每组价格除以千克数都是多少？为什么（0，0）也符合价格等于千克数的2倍？"
};
 const ratioKeys=Object.keys(ratioReflections);
 assert.equal(ratioKeys.length,30);
 for(const key of ratioKeys){
  const review=positiveReview.find(r=>r.key==='native:'+key);
  assert.ok(review&&review.category==='legacy'&&review.gatesPassed,'reviewed source '+key);
  assert.equal(review.feedback?.connection,ratioReflections[key],'source-specific reflection '+key);
  assert.equal(review.feedback?.method,null,'no new thinking tag '+key);
  if(key.startsWith('scaleMap37:')){
   assert.match(review.feedback.observation,/比例尺与长度单位换算/);
   assert.doesNotMatch(review.feedback.observation,/面积/);
  }
  if(key==='pctIdeas37:2'||key==='recipeScale37:2'){
   assert.ok(review.feedback.detail.some(line=>line.includes('没有评定对应角')),'no unsupported angle assessment '+key);
   assert.ok(review.feedback.detail.every(line=>!line.includes('对应角不变只按原选择题核对')),'no nonexistent angle question '+key);
  }
 }
 // Decimal place-value and exact finite/repeating decimal reflections use
 // the existing replay fixtures, not fabricated operations or learner records.
 const decimalReflections={
  "decimalscale:0": "0.4中的4原来表示4个十分之一，向右移一格后表示几个百分之一？0.04是0.4的几分之一？",
  "decimalscale:1": "0.06中的6表示6个百分之一，向左移一格后表示什么？为什么0.6是0.06的10倍？",
  "decimalscale:2": "6000中的6从千位移到千分位，一共移动了几格？为什么6000是0.006的一百万倍？",
  "decimalplaces:1": "0.7的7从十分位移到百分位，为什么变成0.07？十分位的0能省掉吗？",
  "shifttens:0": "把1平均分成10份，每份为什么是0.1？数字1从个位移到了哪个数位？",
  "shifttens:1": "3.45扩大100倍后，3、4、5分别到了哪个数位？为什么得到345，而不是3.4500？",
  "shifttens:2": "72除以1000得到0.072，7和2分别表示几个百分之一、几个千分之一？十分位的0有什么作用？",
  "shifttens:3": "2.5扩大10倍时，2个一变成几个十，5个十分之一变成几个一？怎样合成25？",
  "shiftfine:0": "3.456乘100得到345.6，原来千分位的6现在在哪个数位？为什么所有数字都要向左移动两格？",
  "shiftfine:1": "45.2除以1000得到0.0452，原来的2个十分之一变成几个万分之一？十分位为什么要写0？",
  "shiftfine:2": "3.456除以1000得到0.003456，原来的6个千分之一现在表示几个百万分之一？为什么小数点后先有两个0？",
  "fdpswitch:0": "3/8的最简分母8可以写成2×2×2。逐行除到0.375时，哪一行的余数变成0？为什么这次能分完？",
  "fdpswitch:3": "1除以3时，余数1为什么会再次出现？下一位仍然是3吗？为什么不能把0.3当作1/3的精确值？"
};
 assert.equal(Object.keys(decimalReflections).length,13);
 for(const key of Object.keys(decimalReflections)){
  const review=positiveReview.find(r=>r.key==='native:'+key);
  assert.ok(review&&review.category==='legacy'&&review.gatesPassed,'reviewed source '+key);
  assert.equal(review.feedback?.connection,decimalReflections[key],'source-specific reflection '+key);
  assert.equal(review.feedback?.method,null,'no new thinking tag '+key);
 }
 // Exact core fraction-renaming and unit-walk positions only. The existing
 // positive and negative gates still check source, latest submission and work.
 const fractionUnitReflections={
  "recutnames:0": "把每个三分之一再分成2小份，为什么1/3变成2/6？如果分子、分母各加1得到2/4，选出的量还能对齐吗？",
  "recutnames:1": "把4/8合到1/2时，分子和分母为什么要同时除以相同的数？为什么1/2不能再约分？",
  "recutnames:2": "从1/4出发，分别怎样细分才能得到2/8和3/12？为什么三个名字在同一个整体上表示同样的量？",
  "samenames:0": "从2/3得到4/6和6/9，分别把每一份再分成几份？为什么只让分子、分母各加1不能保留原量？",
  "samenames:1": "看你保存的三个名字，选出一个，说明它的分子和分母怎样由3/5同时改变。怎样用另外一个名字核对原量没有变？",
  "samenames:2": "把3个十分之一中的每一份再分成10份，得到几个百分之一？为什么3/10、30/100和0.3表示同一个量？",
  "simplestparts:0": "18和24最大的公因数是多少？一次除以它与先除以2再除以3，为什么都能得到3/4？",
  "simplestparts:2": "从6/8把每2小份合成1份得到3/4，为什么整体和选中的量不变？上下各加1为什么不是同样的操作？",
  "tenthtohundred:0": "7个十分之一，每份再分10份，整个变成100份，选中的变成多少份？为什么7/10和70/100一样大？",
  "tenthtohundred:2": "半张纸的5个十分之一换成百分之一后，为什么选中50份，仍然只占整张纸的一半？",
  "decimalnames:1": "数轴上从0走3个十分之一到了哪里？为什么3/10与0.3在同一点，而不是0.03？",
  "mixedrename:0": "11个四分之一中，每4个能合成1。圈出几个完整的1后，还剩几个四分之一？为什么零头仍用四分之一来数？",
  "mixedrename:1": "3个完整的1各分成5份，共有多少个五分之一？再接2份后，怎样用17/5和3又2/5表示同一个位置？",
  "unitcopies:0": "5/8是几个1/8相加？为什么分子随小步个数增加，而每一小步仍是八分之一？",
  "unitcopies:1": "三个三分之一刚好到1，再走一个三分之一到哪里？为什么越过1以后每一步仍是三分之一？",
  "unitcopies:2": "七个四分之一中，几个小步合成一个1？剩下几步，怎样把七个相同小份写成一个加法和一个带分数？",
  "wholefractions:1": "4个四分之一为什么刚好到1？分子和分母相同意味着选中的份数与一个整体的总份数有什么关系？",
  "wholefractions:2": "6个三分之一中每3个合成1，为什么能刚好到2而没有零头？",
  "wholefractions:3": "8个四分之一和6个三分之一的小步长度不同，为什么两次都到2？分别怎样把小份合成完整的1？",
  "wholefractions:4": "5个二分之一中，每2个合成1。为什么最后位置是2又1/2，不是整数2或3？"
 };
 assert.equal(Object.keys(fractionUnitReflections).length,20);
 const fractionUnitReviews=positiveReview.filter(r=>r.category==='legacy'&&['fraction','unitwalk'].includes(r.adapter));
 assert.deepEqual(fractionUnitReviews.map(r=>r.key.slice('native:'.length)).sort(),Object.keys(fractionUnitReflections).sort());
 for(const [key,reflection] of Object.entries(fractionUnitReflections)){
  const review=fractionUnitReviews.find(r=>r.key==='native:'+key);
  assert.ok(review?.gatesPassed,'reviewed fraction/unit source '+key);
  assert.equal(review.feedback?.connection,reflection,'source-specific fraction/unit reflection '+key);
  assert.equal(review.feedback?.method,null,'no new thinking tag '+key);
 }
 // Review the exact core fraction ordering sources; other grades and reuse
 // are not part of this batch. Existing fixture, grading and negative gates remain.
 const fractionOrderReflections={
  "fractionbench:0": "把3/8与5/12都换成相同大小的小份。若用二十四分之一，各是多少份？为什么现在只比较份数就够了？",
  "fractionbench:1": "比较2/3、3/5、7/10时，看你实际换成的共同小份。如果用三十分之一，各是多少份？为什么能直接按份数排序？",
  "fractionbench:2": "5/8比一半多多少，3/7比一半少多少？不用通分，为什么已经能判断哪个大？",
  "beyondoneorder:0": "3/4、7/8、5/6、11/12都不到1。看你记录的差，哪一个离1最近？为什么离1越近，原来的量越大？",
  "beyondoneorder:1": "7/5和4/3都超过1。如果把每个整体分成15份，各是多少份？为什么越过1后也能用共同小份比较？",
  "beyondoneorder:2": "1又2/5、4/3、7/4都超过1。去掉各自一个完整的1后，剩下多少？为什么比较这些零头就能决定原来的顺序？",
  "beyondoneorder:3": "7/9的分子、分母都比5/6大。如果换成十八分之一，各是多少份？为什么上下的数都大，分数却不一定大？",
  "simplestparts:1": "比较2/3和5/8时，若把每个整体分成24份，各占几份？约分找共同因数，通分找共同倍数，各自怎样保留原来的量？",
  "fdpswitch:2": "30%等于0.3，为什么1/3却比0.3大？把0.35写成分数后，怎样不用截断循环小数就确定三个量的顺序？",
  "fdpswitch:4": "把1/3换成2/5后，30%和0.35的位置为什么不变？2/5可以写成多少个百分之一，新的顺序怎样确定？",
  "fractionsanity:2": "2/5加1/2一定比1/2大。看你摆出的3/7、1/2和9/10，为什么只用一半这个参照就能排除3/7？估计能单独证明准确结果是9/10吗？"
 };
 assert.equal(Object.keys(fractionOrderReflections).length,11);
 const fractionOrderReviews=positiveReview.filter(r=>r.category==='legacy'&&r.adapter==='fraction-order');
 assert.deepEqual(fractionOrderReviews.map(r=>r.key.slice('native:'.length)).sort(),Object.keys(fractionOrderReflections).sort());
 for(const [key,reflection] of Object.entries(fractionOrderReflections)){
  const review=fractionOrderReviews.find(r=>r.key==='native:'+key);
  assert.ok(review?.gatesPassed,'reviewed fraction ordering source '+key);
  assert.equal(review.feedback?.connection,reflection,'source-specific fraction ordering reflection '+key);
  assert.equal(review.feedback?.method,null,'no new thinking tag '+key);
 }
 // Fraction arithmetic: two separate legacy evidence families and exact native keys.
 const fractionCaseReflections={
  "mixedexchange:3": "2又3/5和1又4/5分别是多少个五分之一？为什么把整份也换成五分之一后，可以直接接起来，再把结果写回整份和零头？",
  "relatedparts:0": "1/3切成两个1/6时，原来的量为什么不变？再接上1/6，合起来的小份怎样合并成更简单的名字？",
  "relatedparts:1": "3/4中有几个1/8？拿走一个1/8以后，为什么剩下的小份仍然是八分之一？",
  "relatedparts:2": "2/5换成十分之一后有几份？再接上3/10，为什么只需要把相同小份的个数相加？",
  "relatedparts:3": "如果把1/2和3/8都换成八分之一，各是几份？换成十六分之一也能算，为什么得到的总量不变？",
  "unlikeparts:0": "2/3和5/4都换成十二分之一时，各是几份？怎样用同样大的小份算出精确的和，再核对本轮估计的范围？",
  "unlikeparts:1": "3又1/4与1又3/5都换成二十分之一，各是多少份？为什么整份和零头都要参加换算？取走后怎样写回整份和零头？",
  "unlikeparts:2": "5/6和1/4都换成十二分之一，各有几份？为什么只减去第二个量的份数，剩下的小份大小不变？",
  "productfractions:0": "2/3中的4/5怎样对应你选出的两组行列？若每格是1/15，怎样用交集格数核对乘积？为什么它比2/3小？",
  "productfractions:1": "拿4倍的2/3时，为什么不能只取一个整体以内的小格？每3个三分之一合成1，四份2/3能合成几个整份、还剩几个小份？",
  "productfractions:2": "3/4乘2/3得到6个十二分之一。怎样把这些小份成组合并成更简单的分数名字？为什么合并不改变交集的面积？",
  "fractionrecipe:0": "每份配方的用量是2又1/3杯，要做1又1/2份；每份的用量和份数怎样对应图的两边？为什么是一份的用量加上它的一半，而不是另外加半杯？图表示共需多少杯？",
  "fractionrecipe:1": "每份配方的用量是3/4杯，要做1又1/2份。每份的用量与份数各对应图中的哪个方向？为什么结果大于3/4杯？怎样用交集核对需要多少杯？",
  "fractionrecipe:2": "在你填写的故事里，2/3和3/4这两个量各表示什么？交集怎样表示前一个量的3/4？结果应该用故事中的什么单位来说明？",
  "countsmallgroups:0": "4升果汁每杯装1/5升，一个完整的1升可以装几杯？为什么4升能正好装满所有杯子、没有余量？怎样用杯数乘回每杯的量检查4升？",
  "countsmallgroups:1": "在你填写的分装故事里，6表示总量还是份数？1/4表示什么？一个整体可以装几份，怎样用份数乘每份的量核对总量6？",
  "countsmallgroups:2": "3个整体每组装1/2，一个整体能装几组？为什么组的大小不到1时，3除以1/2会比3大？怎样用组数乘回每组的量检查？",
  "fractiondividewords:1": "2杯葡萄干按1/3杯一份分装，已经知道每份的大小，要求的是份数。如果改成平均分给3个人，所求的量与单位会怎样不同？",
  "fractionsanity:0": "2/5和1/3合起来为什么一定比其中任何一个都大？若用十五分之一，怎样算出精确的和，再判断它在一半与1之间的哪个位置？",
  "fractionsanity:1": "把分子和分母分别相加得到3/7，它比1/2还小，为什么不可能是2/5与1/2的和？怎样用共同小份算出精确结果，并核对本轮估计？",
  "fractionsanity:3": "5/12和1/6都用十二分之一表示，精确结果是多少？它是否落在本轮估计的范围内？为什么范围不包含结果时也要如实核对，而不是修改原来的估计？",
  "fractionquotient:0": "总量2/3比一组4/5小，为什么商不到1？把每组的量变成1时，两边要同乘一个数；怎样选这个数，并用图中的组数核对商没有改变？",
  "fractionquotient:1": "总量3/4每组1/2，余下1/4相对一组是几分之几？把每组的量变成1，两边为什么要同乘一个数？怎样用整组和零头核对商没有改变？",
  "fractionquotient:2": "总量5/6、每组2/3，余下的小份相对一组占多少？把每组的量变成1时，两边同乘一个数，怎样用放组和乘回的关系核对商没有改变？"
 };
 const fractionOperationsReflections={
  "mixedrename:2": "6个五分之一与4个五分之一接起来，为什么只加小份的个数？每5个五分之一合成一个整体，10个能合成几个整体，还剩几个小份？"
 };
 for(const [adapter,expected,count] of [['fractioncase',fractionCaseReflections,24],['fraction-operations',fractionOperationsReflections,1]]){
  assert.equal(Object.keys(expected).length,count);
  const reviews=positiveReview.filter(r=>r.category==='legacy'&&r.adapter===adapter);
  assert.deepEqual(reviews.map(r=>r.key.slice('native:'.length)).sort(),Object.keys(expected).sort());
  for(const [key,reflection] of Object.entries(expected)){
   const review=reviews.find(r=>r.key==='native:'+key);
   assert.ok(review?.gatesPassed,'reviewed fraction arithmetic source '+key);
   assert.equal(review.feedback?.connection,reflection,'source-specific fraction arithmetic reflection '+key);
   assert.equal(review.feedback?.method,null,'no new thinking tag '+key);
  }
 }
 // Exact admitted core representation and integer-ratio positions only.
 const fdpBoardReflections={
  "decimalnames:0": "0.62里的6和2分别表示几个十分之一、几个百分之一？为什么涂62个百分之一能表示0.62，也能写成62/100？",
  "decimalnames:2": "0.07是7个百分之一，0.7是7个十分之一。如果都用百格来比较，各要涂多少格？为什么十分位上的0不能省掉？",
  "decimalnames:3": "9/100表示9个百分之一。写成小数时，十分位和百分位各要写什么？为什么不能直接写成0.9？",
  "pctNames37:0": "20个百分之一可以合成几个五分之一？为什么20/100、1/5、0.2和20%都落在数轴的同一个位置？",
  "pctNames37:2": "四等份中的三份，如果把同一个整体改分成100份，会占多少份？为什么3/4、0.75和75%表示同一部分？",
  "pctWhole37:0": "35%是这整块百格的35份。若换成大小不同的整体，仍取35%，为什么所取的实际数量可能不同？",
  "pctWhole37:1": "40格是40个百分之一。每10小格合成一个十分之一，能合成几份？为什么0.4和0.40表示同样多？",
  "pctWhole37:2": "把100份平均分成两半，每半有多少份？为什么1/2、0.5和50%表示同一部分，而不是50个固定大小的物品？",
  "pctWhole37:3": "100格全部涂满时，涂出的份数与整体份数有什么关系？为什么100/100、1和100%都表示一个完整的整体？",
  "pctIdeas37:1": "30个百分之一能合成几个十分之一？为什么30/100、3/10、0.3和30%表示同一个量？",
  "pctFraction37:0": "60个百分之一可以合成几个十分之一？把60/100约成最简分数时，为什么分子、分母要同时除以20？"
 };
 const ratioNotationReflections={
  "ratioNotation37:1": "把0.5:1.5的两项同时乘2，为什么得到1:3而对应关系不变？如果只把前项乘2，还能保持原来的比吗？",
  "ratioNotation37:2": "1/2与3/4都乘4后，前项和后项各是多少？为什么得到2:3，且2和3没有大于1的公因数？"
 };
 for(const [adapter,expected,count] of [['fdpboard',fdpBoardReflections,11],['rationotation',ratioNotationReflections,2]]){
  assert.equal(Object.keys(expected).length,count);
  const reviews=positiveReview.filter(r=>r.category==='legacy'&&r.adapter===adapter);
  assert.deepEqual(reviews.map(r=>r.key.slice('native:'.length)).sort(),Object.keys(expected).sort());
  for(const [key,reflection] of Object.entries(expected)){
   const review=reviews.find(r=>r.key==='native:'+key);
   assert.ok(review?.gatesPassed,'reviewed representation/ratio source '+key);
   assert.equal(review.feedback?.connection,reflection,'source-specific representation/ratio reflection '+key);
   assert.equal(review.feedback?.method,null,'no new thinking tag '+key);
  }
 }
 // Existing source-specific transform and portion-group reflections were
 // checked against the B24/B16 task definitions. Pin their exact core scope
 // and preserve the distinction between tool output and independent work.
 const transformReflections={
  "pointmove:0":"点A向右3格时，为什么横坐标加3而纵坐标不变？如果改成向左3格呢？",
  "pointmove:1":"三角形每个点都向右4格、向上2格。怎样从三个对应点检查它们遵循同一移动规则？",
  "pointmove:2":"向右3格、向上2格，怎样分别计算新横坐标与新纵坐标？如果只向上走，哪个坐标不变？",
  "gridmotion:0":"整个三角形平移后，为什么对应边长不变？用各点相同的移动方向和距离说明。",
  "gridmotion:1":"沿竖轴反射时，为什么横坐标变号而纵坐标不变？对应点到竖轴的距离怎样比较？",
  "gridmotion:2":"绕原点逆时针转90°时，各点离原点的距离怎样变化？改成顺时针转90°，终点会一样吗？",
  "flipandmove:0":"沿竖轴翻过去后，A的横坐标和纵坐标分别怎样变化？为什么对应边长不变？",
  "flipandmove:1":"如果每个顶点都加上相同的横向3格和竖向2格，为什么图形不会被拉长或缩短？",
  "flipandmove:2":"沿横轴反射后，位置与朝向怎样变化？为什么对应边长和对应角仍相等？",
  "axisrules:0":"向右3格、向下2格，为什么横坐标加3而纵坐标减2？向左和向上又怎样写？",
  "axisrules:1":"以横轴为镜子，为什么纵坐标变号而横坐标不变？如果一个点就在横轴上呢？",
  "axisrules:2":"以竖轴为镜子，为什么横坐标变号而纵坐标不变？如果一个点就在竖轴上呢？"
 };
 const portionGroupReflections={
  "nonunitamount:0":"20÷5求出的4表示什么？为什么还要把3个这样的份接起来，才是20的3/5？",
  "nonunitamount:1":"18÷3×2中的3和2分别对应图上的什么？怎样用每份6颗解释最后的12颗？",
  "nonunitamount:2":"24÷8只找到了哪一份？3份八分之一为什么是3×3颗，而不是3颗？"
 };
 for(const [adapter,expected,count] of [['transform',transformReflections,12],['portiongroups',portionGroupReflections,3]]){
  assert.equal(Object.keys(expected).length,count);
  const reviews=positiveReview.filter(r=>r.category==='legacy'&&r.adapter===adapter);
  assert.deepEqual(reviews.map(r=>r.key.slice('native:'.length)).sort(),Object.keys(expected).sort());
  for(const [key,reflection] of Object.entries(expected)){
   const review=reviews.find(r=>r.key==='native:'+key);
   assert.ok(review?.gatesPassed,'reviewed transform/portion source '+key);
   assert.equal(review.feedback?.connection,reflection,'source-specific transform/portion reflection '+key);
   assert.equal(review.feedback?.method,null,'no new thinking tag '+key);
   if(adapter==='transform'){
    assert.match(review.feedback.observation,/工具每次都从原图计算/);
    assert.ok(review.feedback.detail.some(line=>line.includes('没有自动评价自由解释、独立作图、独立量取或长期掌握')),'tool output is not independent construction '+key);
   }else{
    assert.ok(review.feedback.detail.some(line=>line.includes('没有自动评价自由解释、独立计算步骤或长期掌握')),'grouping is not independent calculation '+key);
    assert.ok(review.feedback.detail.some(line=>line.includes('不能只把未选中的物品当作整体')),'preserve the whole '+key);
   }
  }
 }
 // B18/B37: distinguish the reference whole, the amount taken and the
 // resulting quantity. These are diagnostic replay fixtures, not student work.
 const fractionPartsReflections={
  "fractionOf37:0": "2小时换成120分钟后，为什么分母是120而不是2？怎样把45/120化成3/8，且所比较的两段时间都没变？",
  "fractionOf37:1": "这里把6厘米作为比较的整体。15厘米是它的几倍？为什么15/6化成5/2后大于1，换成比较6厘米占15厘米又会怎样？",
  "fractionOf37:2": "24颗是整个，18颗是部分。为什么先写18/24，再把分子和分母同时除以6得到3/4？这两种写法表示的数量关系变了吗？"
 };
 const fractionPartsObservations={
  "fractionOf37:0": "先将2小时换为120分钟，再将45/120写成最简分数3/8",
  "fractionOf37:1": "先把15/6写成最简分数5/2，再选择结果大于1",
  "fractionOf37:2": "先记录部分与整体的18/24，再化为最简分数3/4"
 };
 const scaleChainReflections={
  "portionoperator:0": "把200颗平均分成4份，每份多少颗？取3份时，为什么取出的量就是本轮结果？怎样用每份的量核对150颗？",
  "portionoperator:1": "20%等于1/5和0.2。把60颗看作整个，为什么取1份五分之一就够了？为什么取出的量就是本轮结果，而不是60减去12？",
  "portionoperator:2": "45元先减去9元得到36元，再以36元为整体算10%的3.6元，最后平分39.6元。为什么每次都要用上一轮的结果作为新整体，而不是一直用45元？",
  "portionoperator:3": "150%等于3/2。以200颗为一个整体，每半份有多少颗？为什么可以取更多份，超过一个整体而整体的大小仍不变？",
  "pctNames37:1": "60个的20%是五等份中的一份。20%、0.2和1/5怎样表示同一个倍数？为什么取出的量就是本轮结果12个？",
  "pctNames37:3": "40元的25%是减少的量，不是折后的价格。怎样从40元减去这一份求剩下的量？为什么折后是原价的75%？",
  "pctFraction37:2": "200颗的150%是一整个再加半个。为什么需要取更多份，但每个整体的大小仍是200颗？150%是原量的几倍？",
  "pctFraction37:3": "100元增加20%，20元是增加的量。为什么还要加上原来的100元才能得到最后的量？最后的金额是原来的百分之几？",
  "pctFraction37:4": "100元的10%是减少的量。怎样从100元拿走10元得到剩下的量？为什么结果是原来的90%而不是10%？"
 };
 const scaleChainObservations={
  "portionoperator:0": ["以 200颗 为整体","每份 50颗","取出 150颗","把取出的量作为本轮结果，得到 150颗"],
  "portionoperator:1": ["以 60颗 为整体","每份 12颗","把取出的量作为本轮结果，得到 12颗"],
  "portionoperator:2": ["第 1 轮以 45.00元 为整体","取出 9.00元","留下 36.00元","第 2 轮以 36.00元 为整体","取出 3.60元","得到 39.60元","第 3 轮以 39.60元 为整体","得到 19.80元"],
  "portionoperator:3": ["以 200颗 为整体","工具显示多个同样大的整体","每份 100颗","取出 300颗"],
  "pctNames37:1": ["以 60个 为整体","把取出的量作为本轮结果，得到 12个"],
  "pctNames37:3": ["以 40.00元 为整体","取出 10.00元","留下 30.00元"],
  "pctFraction37:2": ["以 200颗 为整体","工具显示多个同样大的整体","取出 300颗"],
  "pctFraction37:3": ["以 100.00元 为整体","取出 20.00元","把这部分加回本轮整体，得到 120.00元"],
  "pctFraction37:4": ["以 100.00元 为整体","取出 10.00元","从本轮整体减去这部分，留下 90.00元"]
 };
 for(const [adapter,expected,count] of [['fractionparts',fractionPartsReflections,3],['scalechain',scaleChainReflections,9]]){
  assert.equal(Object.keys(expected).length,count);
  const reviews=positiveReview.filter(r=>r.category==='legacy'&&r.adapter===adapter);
  assert.deepEqual(reviews.map(r=>r.key.slice('native:'.length)).sort(),Object.keys(expected).sort());
  for(const [key,reflection] of Object.entries(expected)){
   const review=reviews.find(r=>r.key==='native:'+key);
   assert.ok(review?.gatesPassed,'reviewed part/whole or scale source '+key);
   assert.equal(review.feedback?.connection,reflection,'source-specific part/whole or scale reflection '+key);
   assert.equal(review.feedback?.method,null,'no new thinking tag '+key);
   if(adapter==='fractionparts'){
    assert.ok(review.feedback.observation.includes(fractionPartsObservations[key]),'original two step results '+key);
    assert.ok(review.feedback.detail.some(line=>line.includes('不证明学生独立发明算法或理解了数学解释')),'supplied cards are not independent reasoning '+key);
    assert.ok(review.feedback.detail.some(line=>line.includes('没有自动核验学生自主策略、口头推理、实地测量或长期掌握')),'no mastery claim '+key);
   }else{
    let previous=-1;
    for(const expectedText of scaleChainObservations[key]){
     const at=review.feedback.observation.indexOf(expectedText,previous+1);
     assert.ok(at>previous,'ordered whole/amount/result '+key+' '+expectedText);
     previous=at;
    }
    assert.ok(review.feedback.detail.some(line=>line.includes('框和等分格由工具显示')&&line.includes('不判断独立作图、建模或长期掌握')),'tool diagram is not independent construction '+key);
    if(key==='portionoperator:2')assert.ok(review.feedback.detail.some(line=>line.includes('后一轮使用前一轮留下的结果作为新整体，不能直接沿用最初的整体')),'new whole for each round');
   }
  }
 }
 // B14/B15 exact core division sources: preserve the place-value and
 // capacity/precision distinctions without claiming independent allocation.
 const divisionReflections={
  "divide16:0": "3648÷16从千位开始，3个千分不到1份时怎样换成百？最后余数为0说明什么？怎样用228乘回除数核对总量？",
  "divide16:1": "商240的个位为什么要留下0？最后余数为0时，怎样用240乘回除数核对4080？",
  "divide16:2": "5米平均分给16人，把余量换成更小的单位时，商的每一位表示什么？为什么最后余数为0说明结果精确？",
  "longdivide:0": "4752÷13得到365余7；把这7继续平均分给13份，每份是多少？为什么要加在整数商365上，而不是写成365.7？",
  "longdivide:1": "80人坐每辆15座的车，余量也要安排。5辆能坐多少人？怎样用少一份的容量和当前容量说明6辆才够？",
  "longdivide:2": "34米绳每段5米，只留下完整份。为什么不能把余量当作另一整份？怎样用6×5加上剩下的长度核对原长？",
  "roundanswers:0": "59÷16逐位记到百分位，题目要求保留到哪里？怎样用百分位的8判断近似值，为什么3.7不是精确值？",
  "roundanswers:1": "10元平均分3份，题目要求保留到哪里？千分位上的3怎样决定近似值？为什么3.33元不是精确值？",
  "roundanswers:2": "80÷15的整数商是5，余量也要安排。为什么不能按最接近的整数来选车数？怎样用少一份的容量和当前容量核对？",
  "roundanswers:3": "34÷5=6.8，题目只留下完整份。为什么不能把余量当作另一整份？0.8段对应多少米？",
  "estimatecheck:3": "估得80÷15接近5，余量也要安排。为什么估得接近不能保证每人有座？怎样用少一份的容量和6辆的容量核对？"
 };
 assert.equal(Object.keys(divisionReflections).length,11);
 const divisionReviews=positiveReview.filter(r=>r.category==='legacy'&&r.adapter==='division');
 assert.deepEqual(divisionReviews.map(r=>r.key.slice('native:'.length)).sort(),Object.keys(divisionReflections).sort());
 for(const [key,reflection] of Object.entries(divisionReflections)){
  const review=divisionReviews.find(r=>r.key==='native:'+key);
  assert.ok(review?.gatesPassed,'reviewed division source '+key);
  assert.equal(review.feedback?.connection,reflection,'source-specific division reflection '+key);
  assert.equal(review.feedback?.method,null,'no new thinking tag '+key);
  assert.ok(review.feedback.detail.some(line=>line.includes('不据此评价独立画图、逐物分配或长期掌握')),'division tool evidence boundary '+key);
  assert.ok(review.feedback.detail.some(line=>line.includes('提交的倒算核对了整数商、除数和原单位余数')),'inverse relation '+key);
  if(['longdivide:1','longdivide:2','roundanswers:2','roundanswers:3','estimatecheck:3'].includes(key))
   assert.ok(review.feedback.detail.some(line=>line.includes('容器示意由工具按份数自动填充')),'container preview is not individual allocation '+key);
  if(['roundanswers:0','roundanswers:1'].includes(key))
   assert.ok(review.feedback.detail.some(line=>line.includes('近似值按精确分数')&&line.includes('实际逐位操作范围')),'rounded result is not exact '+key);
 }
 // Exact grouped fraction positions: replay, not independent learner reasoning.
 const groupedReflections={
  "manycopies:0":"5人每人吃3/8，共吃15/8。为什么实际吃了1又7/8个，却至少要买2个？",
  "manycopies:1":"每段绳2/3米，共4段。为什么接上4组、每组2个三分之一，得到8/3米？",
  "manycopies:2":"6份3/4得到18/4，为什么它在4和5之间？退回几个四分之一就到4？",
  "repeatfraction:0":"每次接3/8，接4次共12个八分之一。跨过1时，为什么每个八分之一的长度不变？",
  "repeatfraction:1":"2又1/3是7个三分之一。连续接3组为什么得到21/3，也就是7？整份和零头怎样一起参与？",
  "repeatfraction:2":"5次1/4得到5/4。为什么4个四分之一组成1，剩下的一个四分之一还要算进去？"
 };
 assert.equal(Object.keys(groupedReflections).length,6);
 const groupedReviews=positiveReview.filter(r=>r.category==='legacy'&&r.adapter==='groupwalk');
 assert.deepEqual(groupedReviews.map(r=>r.key.slice('native:'.length)).sort(),Object.keys(groupedReflections).sort());
 for(const [key,reflection] of Object.entries(groupedReflections)){
  const review=groupedReviews.find(r=>r.key==='native:'+key);
  assert.ok(review?.gatesPassed,'reviewed grouped source '+key);
  assert.equal(review.feedback?.connection,reflection,'source-specific grouped fraction reflection '+key);
  assert.equal(review.feedback?.method,null);
  assert.ok(review.feedback.detail.some(line=>line.includes('题目的组数与来回探索的前进次数分别计算')));
  assert.ok(review.feedback.detail.some(line=>line.includes('没有自动评价自由解释、独立论证')));
 }
 // #378: close the exact legacy reflection ledger, not real learner evidence.
 const remainingReflections={
   "decimalsum:0": "先估3.45＋2.78，再求精确结果。为什么估计只能帮助判断数量级？怎样用6.23减去其中一个加数核对另一个？",
   "decimalsum:1": "3.45与2.78相加时，百分位的5和8合成几个十分之一、还剩几个百分之一？十分位又怎样向个位进位？",
   "decimalsum:2": "3.4中的4表示4个十分之一。为什么它要和2.78中的7对齐，而不是8？把3.4写成3.40，数量变了吗？",
   "decimalsum:3": "5.03减2.67时，十分位没有可拆的十分之一。怎样先把1个一换成10个十分之一，再换出10个百分之一？",
   "decimalsum:4": "把4.9写成4.90，为什么数量不变？4.90与4.11相差多少？为什么小数写得长不一定更大？",
   "evenhalves:1": "把16颗平均分成2份，每份8颗。怎样用8＋8或2×8核对原来的16颗？为什么没有剩下的一颗？",
   "storylarger:0": "从35元先花12元，再得到5元。为什么第二步从23元开始，而不是从35元重新开始？怎样核对最后的28元？",
   "storylarger:1": "两周的12450个与8372个瓶子先按本轮选定的间隔估计。估计与精确合计20822个各有什么用途？为什么落在估计范围内不等于精确正确？",
   "storylarger:2": "第一周后还差12550个，第二周又收集8372个。为什么继续收集会使剩余差额变小？怎样用已收集的20822个与4178个核对25000个目标？",
   "storylarger:3": "从31550元花掉10750元，先估还剩多少。为什么要估计两数之差而不是相加？怎样用精确余款加回支出核对原预算？",
   "storylarger:4": "41000元依次支付18650元、收到9200元、支付10750元。怎样逐项区分收入与支出，并用最后的20800元倒着核对每一步？",
   "sharesmallpart:0": "把原整体的1/3再平均分给4人。为什么每人的量是原整体的1/12，而不是1/4？怎样把4人的量合回1/3？",
   "sharesmallpart:1": "在你填写的故事里，1/6表示哪个整体的一小份，3表示什么？如果再把这一小份平均分为3份，每份相对于最初整体是多少？",
   "sharesmallpart:2": "原整体的1/4平均分给2人，每人是原整体的几分之几？怎样用每人的1/8乘回2，检查得到原来的1/4？",
   "fractiondividewords:0": "半千克巧克力平均分给3个人，整条表示1千克。为什么每人得到1/6千克，而不是1/3千克？怎样用3份合回半千克？",
   "fractiondividewords:2": "在你填写的故事里，原整体是什么，1/4表示什么，2表示什么？怎样说明每人得到原整体的1/8，并使用故事中相应的单位？",
   "mixedexchange:0": "2又3/5与1又4/5合起来时，7个五分之一可以合成几个整份，还剩几个五分之一？为什么合拢前后总量不变？",
   "mixedexchange:1": "5又3/4拿走3又1/4，为什么整份和四分之一可以分别相减？剩下的2个四分之一怎样写成最简分数？",
   "mixedexchange:2": "4又2/6拿走1又5/6，小份不够时怎样把1个整体换成6个六分之一？为什么换开前后的总量不变？怎样用剩余量加回拿走的量核对？",
   "budgetchoices:0": "预算是60澳元，至少选两样商品。怎样根据你实际选的商品核对总价不超过预算？为什么用60元减去总价就得到余款，换一件商品可能怎样改变余款？",
   "bigproduct:0": "2463×37的两行分别表示7份与30份。为什么第二行是2463×30而不是2463×3？怎样用两行部分积的和核对最后结果？",
   "bigproduct:1": "4762×28的个位8与十位2分别代表8份与20份。为什么第二行要按十位排列？怎样用38096与95240相加核对总积？",
   "negativecontext:1": "温度从−4℃升高7度，先升高4度到0℃，还要升高多少度？为什么终点3℃不是一共升高3度？"
 };
 const remainingAdapters={
   "decimalsum:0": "estimate",
   "decimalsum:1": "place",
   "decimalsum:2": "place",
   "decimalsum:3": "place",
   "decimalsum:4": "place",
   "evenhalves:1": "groups",
   "storylarger:0": "storyledger",
   "storylarger:1": "estimate",
   "storylarger:2": "storyledger",
   "storylarger:3": "estimate",
   "storylarger:4": "storyledger",
   "sharesmallpart:0": "fracshare",
   "sharesmallpart:1": "fracshare",
   "sharesmallpart:2": "fracshare",
   "fractiondividewords:0": "fracshare",
   "fractiondividewords:2": "fracshare",
   "mixedexchange:0": "mixedtrade",
   "mixedexchange:1": "mixedtrade",
   "mixedexchange:2": "mixedtrade",
   "budgetchoices:0": "money-cart",
   "bigproduct:0": "multable",
   "bigproduct:1": "multable",
   "negativecontext:1": "directed-jump"
 };
 const remainingLimits={
   "estimate": "没有自动评价自由解释、独立逆算过程或长期掌握",
   "place": "没有自动评价自由解释、独立论证、心算策略或长期掌握",
   "groups": "没有自动评价自由解释、独立建模或长期掌握",
   "storyledger": "不把填写结果当作逐件操作、独立证明或长期掌握",
   "fracshare": "不评价独立作图、实物分享、自由解释或长期掌握",
   "mixedtrade": "没有自动评价独立作图、自由解释或长期掌握",
   "money-cart": "不据此评价独立心算、文字解释、真实付款或长期掌握",
   "multable": "不据此评价独立排版、文字解释或通用算法掌握",
   "directed-jump": "不评价最初猜想正确性、徒手绘图、自由解释或长期掌握"
 };
 assert.equal(Object.keys(remainingReflections).length,23);
 assert.deepEqual(Object.keys(remainingAdapters).sort(),Object.keys(remainingReflections).sort());
 for(const [key,reflection] of Object.entries(remainingReflections)){
  const review=positiveReview.find(r=>r.key==='native:'+key);
  assert.ok(review?.gatesPassed&&review.category==='legacy','reviewed remaining source '+key);
  assert.equal(review.adapter,remainingAdapters[key],'exact remaining adapter '+key);
  assert.equal(review.feedback?.connection,reflection,'source-specific remaining reflection '+key);
  assert.equal(review.feedback?.method,null,'no new thinking tag '+key);
  assert.ok(review.feedback.detail.some(line=>line.includes(remainingLimits[review.adapter])),'preserve original evidence limit '+key);
  if(key==='storylarger:2')assert.ok(review.feedback.detail.some(line=>line.includes('继续收集会减小这个差额')));
  if(key==='budgetchoices:0')assert.ok(review.feedback.detail.some(line=>line.includes('这条显示不作为一次独立的余款作答')));
  if(review.adapter==='fracshare'&&['sharesmallpart:1','fractiondividewords:2'].includes(key))
   assert.ok(review.feedback.detail.some(line=>line.includes('没有判断故事语义、作者或解释是否充分')));
 }
 const exactLegacyReflectionKeys=[measurementReflections,ratioReflections,decimalReflections,fractionUnitReflections,fractionOrderReflections,fractionCaseReflections,fractionOperationsReflections,fdpBoardReflections,ratioNotationReflections,transformReflections,portionGroupReflections,fractionPartsReflections,scaleChainReflections,divisionReflections,groupedReflections,remainingReflections].flatMap(map=>Object.keys(map));
 assert.equal(exactLegacyReflectionKeys.length,209,'all legacy source reflections have individual assertions');
 assert.equal(new Set(exactLegacyReflectionKeys).size,209,'no duplicate legacy reflection positions');
 assert.deepEqual(exactLegacyReflectionKeys.map(k=>'native:'+k).sort(),positiveReview.filter(r=>r.category==='legacy').map(r=>r.key).sort(),'exact legacy reflection union equals actual current core replay set');
 const n=fn=>rows.filter(fn).length,levels=Object.fromEntries(['A','B','C','D','E'].map(x=>[x,n(r=>r.currentEvidenceLevel===x)]));
 const leadCounts=Object.fromEntries([...new Set(rows.flatMap(r=>r.leads))].sort().map(x=>[x,n(r=>r.leads.includes(x))]));
 const summary={schema:'math-core-thinking-review/1',checkoutSha:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),core:rows.length,...feedbackLedger,historicalReviewedSourceBindings:n(r=>!!r.historicalAdmission),currentLegacyReplayVerified:n(r=>r.currentLegacyReplayVerified),currentFormalBinding:n(r=>r.currentFormalBinding),currentConservativeEvidenceLevels:levels,optionalGuides:n(r=>!!r.guide),negativeFeedbackGatesPassed:n(r=>r.negativeFeedbackGatesPassed),sourceTaggedMethodEntries:n(r=>!!r.historicalAdmission?.method),sourceThinkingNodes:48,sourceUntaggedNodes:2,errors:errors.length,leadCounts,semanticHumanReviewed:0,learnerMasteryVerified:0,limits:'Exact current source and negative gate regression only. Historical A admissions unchanged. No current replay claim for historical 949 original Checks. See separate legacy/unbound diagnostic feedback report; no new MP tags or semantic or child acceptance. Leads are not automatic defects or scope-wide downgrades.'};
 const positiveSummary={
  legacyPositions:positiveReview.filter(r=>r.category==='legacy').length,
  legacyFeedbackPassed:positiveReview.filter(r=>r.category==='legacy'&&r.gatesPassed).length,
  unboundPositions:positiveReview.filter(r=>r.category==='unbound').length,
  unboundGatesPassed:positiveReview.filter(r=>r.category==='unbound'&&r.gatesPassed).length,
  unboundCorrectExamples:positiveReview.filter(r=>r.category==='unbound'&&r.exampleCorrect).length,
  unboundGridObservations:positiveReview.filter(r=>r.category==='unbound'&&r.feedback&&r.type==='grid').length,
  unboundOtherFeedback:positiveReview.filter(r=>r.category==='unbound'&&r.feedback&&r.type!=='grid').length,
  semanticHumanReviewed:0,learnerMasteryVerified:0,
  limits:'Synthetic matching submission records on existing current replay fixtures or diagnostic examples only. No real learner Check or archived original Check replay. Text presence and source/gate boundaries are not mathematical semantic or child acceptance.'
 };
 const out=new URL('verification/teaching-tool-core-thinking-review/',root);mkdirSync(out,{recursive:true});
 writeFileSync(new URL('summary.json',out),JSON.stringify(summary,null,2)+'\n');
 writeFileSync(new URL('positions.json',out),JSON.stringify(rows,null,2)+'\n');
 writeFileSync(new URL('review-leads.json',out),JSON.stringify(rows.filter(r=>r.leads.length),null,2)+'\n');
 writeFileSync(new URL('legacy-unbound-feedback-positions.json',out),JSON.stringify(positiveReview,null,2)+'\n');
 writeFileSync(new URL('legacy-unbound-feedback-summary.json',out),JSON.stringify(positiveSummary,null,2)+'\n');
 console.log('TEACHING_TOOL_LEGACY_UNBOUND_FEEDBACK '+JSON.stringify(positiveSummary));
 console.log('TEACHING_TOOL_CORE_THINKING_REVIEW '+JSON.stringify(summary));
 console.log('TEACHING_TOOL_CORE_THINKING_ERRORS '+JSON.stringify(errors));
 console.log('TEACHING_TOOL_CORE_THINKING_LEGACY_GRID '+JSON.stringify(rows.filter(r=>r.leads.includes('grid-result-observation-no-source-tag')).map(r=>({key:r.key,nodeId:r.nodeId,historicalAdmission:r.historicalAdmission,sourceThinkingCode:r.sourceThinkingCode}))));
 assert.deepEqual(errors,[],'exact source or current submission gate errors');
 assert.equal(rows.length,400);assert.equal(summary.negativeFeedbackGatesPassed,400);
 assert.equal(positiveSummary.legacyPositions,209);assert.equal(positiveSummary.legacyFeedbackPassed,209);
 assert.equal(positiveSummary.unboundPositions,41);assert.equal(positiveSummary.unboundGatesPassed,41);
 assert.equal(positiveSummary.unboundGridObservations,4);assert.equal(positiveSummary.unboundOtherFeedback,0);
 assert.equal(Object.values(levels).reduce((a,b)=>a+b,0),400);
 assert.equal(summary.currentLegacyReplayVerified+summary.currentFormalBinding,summary.historicalReviewedSourceBindings,'historical binding categories remain disjoint');
});
