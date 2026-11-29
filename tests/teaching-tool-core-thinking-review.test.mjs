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
