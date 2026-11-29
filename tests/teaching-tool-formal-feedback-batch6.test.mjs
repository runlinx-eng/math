// #378 batch6 diagnostic examples, not learner evidence.
import test from 'node:test';
import {assertBatchCoverage} from './core-thinking-feedback-ledger.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sessionTaskFor} from '../dist/learning/bridges.js';
import {exampleModel} from '../dist/learning/tasks.js';
import {ISSUE341_FORMAL_MANIFEST} from '../dist/learning/issue341-formal-admissions.js';
import {createIssue341ManifestGatedRouting} from '../dist/learning/issue341-formal-source-routing.js';
const route=createIssue341ManifestGatedRouting(ISSUE341_FORMAL_MANIFEST);
const grade=new Map(JSON.parse(readFileSync(new URL('../dist/data/grade-panorama-lite.json',import.meta.url),'utf8')).nodeMappings.map(r=>[r.nodeId,r.curriculum]));
const specs=[
 ['temperaturechange',0,'issue341-P095','3 + 5 = 8 ℃'],
 ['temperaturechange',1,'issue341-P095','120 + 350 = 470 元'],
 ['temperaturechange',2,'issue341-P063','-7 < -3 < 0 < 2 < 5'],
 ['temperaturechange',3,'issue341-B126-p095i','7 + 5 = 12 格'],
 ['temperaturechange',4,'issue341-P016','相差 6℃'],
 ['negativefirst',0,'issue341-P017','4、3、2、1、0、-1、-2、-3，共走 8 步'],
 ['negativecontext',2,'issue341-P017','2、1、0、-1、-2，共走 5 步'],
 ['practicalmeasure',1,'issue341-B126-p095s','2500 ÷ 4 = 625 g，也就是 0.625 kg'],
 ['practicalmeasure',2,'issue341-P012','到达 11:05'],
 ['practicalmeasure',3,'issue341-B126-p099c','0.75 + 1.2 + 0.95 = 2.9 m'],
 ['practicalmeasure',4,'issue341-B126-p095s','3000 ÷ 4 = 750 g，也就是 0.75 kg']
];
for(const [sessionId,index,adapter,expected] of specs)test('#378 batch6 '+sessionId+':'+index,()=>{
 const ctx={sessionId,index},task=sessionTaskFor(sessionId,index),model=exampleModel(task);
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
test('#378 batch6 exact 11 distinct formal core positions',()=>{
 assert.equal(specs.length,11);assert.equal(new Set(specs.map(([id,i])=>id+':'+i)).size,11);
});

test('#378 batch 6 exact cross-batch ledger membership',()=>assertBatchCoverage(6,specs.map(([id,index])=>id+':'+index)));
