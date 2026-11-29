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
