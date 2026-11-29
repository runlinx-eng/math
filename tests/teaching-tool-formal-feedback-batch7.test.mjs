// #378 batch7: diagnostic submissions, not learner evidence.
import test from 'node:test';
import {assertBatchCoverage} from './core-thinking-feedback-ledger.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sessionTaskFor} from '../dist/learning/bridges.js';
import {exampleModel} from '../dist/learning/tasks.js';
import * as equations from '../dist/learning/phase5/b35-model.js';
import {ISSUE341_FORMAL_MANIFEST} from '../dist/learning/issue341-formal-admissions.js';
import {createIssue341ManifestGatedRouting} from '../dist/learning/issue341-formal-source-routing.js';
const route=createIssue341ManifestGatedRouting(ISSUE341_FORMAL_MANIFEST);
const grade=new Map(JSON.parse(readFileSync(new URL('../dist/data/grade-panorama-lite.json',import.meta.url),'utf8')).nodeMappings.map(r=>[r.nodeId,r.curriculum]));
const trials=task=>{
 const m=equations.initial(task);
 m.value='10';equations.field(task,m,'value');equations.act(task,m,'a35-try',{});
 m.value='7';equations.field(task,m,'value');equations.act(task,m,'a35-try',{});
 task.questions.forEach((q,i)=>{m.answers[i]=Array.isArray(q.value)?q.value.join('='):String(q.value);equations.field(task,m,'answers.'+i);});
 return m;
};
const specs=[
 ['formula36',0,'issue341-P042','(5 + 3) × 2 = 16 cm；(6 + 3) × 2 = 18 cm'],
 ['formula36',1,'issue341-P042','6 × 4 ÷ 2 = 12 cm²；6 × 5 ÷ 2 = 15 cm²'],
 ['formula36',2,'issue341-B126-p109s','3 × 2 + 2 = 8；3 × 5 + 2 = 17'],
 ['twostep35',0,'issue341-B218-p109b','21 ÷ 3 = 7。代回原关系：3 × 7 + 5 = 26'],
 ['twostep35',1,'issue341-B126-p111t','3 × 7 + 5 = 26，等式两边都是 26',trials],
 ['twostep35',2,'issue341-B218-p109b','16 ÷ 2 = 8。代回原关系：2 × 8 + 4 = 20'],
 ['bigproduct',2,'issue341-P062','0 和 60800，相加得到 60800'],
 ['rateWords37',3,'issue341-P051','千米/小时（每小时多少千米）、元/千克（每千克多少元）、克/立方厘米（每立方厘米多少克）'],
 ['budgetchoices',1,'issue341-P011','12 + 14.50 + 3.50 = 30.00 澳元'],
 ['budgetchoices',2,'issue341-P011','5.80 ÷ 2 = 2.90 澳元/kg；1.60 × 2 = 3.20 澳元/kg'],
 ['budgetchoices',3,'issue341-P011','24.20 澳元；比25澳元预算少0.80澳元'],
 ['pctCalculate37',1,'issue341-P011','50 × 20% = 10 元；150 × 10% = 15 元'],
 ['roughmoney',0,'issue341-P011','4.95 + 2.10 + 7.85 = 14.90 澳元'],
 ['roughmoney',1,'issue341-P011','12.37 澳元向下取到12.35 澳元，8.48 澳元向上取到8.50 澳元'],
 ['roughmoney',2,'issue341-P011','50 − 6.90 − 8.15 = 34.95 澳元']
];
for(const [sessionId,index,adapter,expected,make=exampleModel] of specs)test('#378 batch7 '+sessionId+':'+index,()=>{
 const ctx={sessionId,index},task=sessionTaskFor(sessionId,index),model=make(task);
 const entry=ISSUE341_FORMAL_MANIFEST.tasks.find(r=>r.sessionId===sessionId&&r.index===index);
 assert.equal(entry?.adapter,adapter);assert.equal(grade.get(entry.nodeId)?.roles?.['stage-3'],'main');
 const record={attempts:[{value:structuredClone(model)}],support:false};
 const before=JSON.stringify({task,model,record});
 const note=route.feedback(task,model,record,ctx);
 assert.ok(note,'exact submitted feedback');assert.equal(note.method,null);
 assert.ok(note.observation.includes(expected),note.observation);
 assert.ok(note.connection.endsWith('？'));
 assert.match(note.detail.join(' '),/不评定自由解释、独立策略、理解或长期掌握/);
 assert.equal(route.feedback(task,model,{attempts:[]},ctx),null);
 assert.equal(route.feedback(task,{...model,__changed:true},record,ctx),null);
 assert.equal(route.feedback(task,model,record,{...ctx,index:-1}),null);
 assert.equal(JSON.stringify({task,model,record}),before);
});
test('#378 batch7 exact 15 distinct formal core positions',()=>{
 assert.equal(specs.length,15);assert.equal(new Set(specs.map(([id,i])=>id+':'+i)).size,15);
});

test('#378 batch7 equation feedback does not invent a prior trial',()=>{
 const ctx={sessionId:'twostep35',index:1},task=sessionTaskFor(ctx.sessionId,ctx.index);
 for(const model of [exampleModel(task),trials(task)]){
  const record={attempts:[{value:structuredClone(model)}],support:false};
  const note=route.feedback(task,model,record,ctx);
  assert.ok(note?.observation.includes('3 × 7 + 5 = 26，等式两边都是 26'));
  assert.doesNotMatch(note.observation,/试10|35，比26大/);
 }
});

test('#378 batch 7 exact cross-batch ledger membership',()=>assertBatchCoverage(7,specs.map(([id,index])=>id+':'+index)));
