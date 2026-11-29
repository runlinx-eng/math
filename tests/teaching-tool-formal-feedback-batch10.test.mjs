// #378 batch10: exact statistical investigation feedback, diagnostic not child evidence.
import test from 'node:test';
import {assertBatchCoverage} from './core-thinking-feedback-ledger.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sessionTaskFor} from '../dist/learning/bridges.js';
import * as native from '../dist/learning/phase5/b19-model.js';
import {ISSUE341_FORMAL_MANIFEST} from '../dist/learning/issue341-formal-admissions.js';
import {createIssue341ManifestGatedRouting} from '../dist/learning/issue341-formal-source-routing.js';
const route=createIssue341ManifestGatedRouting(ISSUE341_FORMAL_MANIFEST);
const grade=new Map(JSON.parse(readFileSync(new URL('../dist/data/grade-panorama-lite.json',import.meta.url),'utf8')).nodeMappings.map(r=>[r.nodeId,r.curriculum]));
const specs=[
 ['ownstudy',2,'issue341-A-P006C',['0小时：3 人','1小时：6 人','3 + 6 + 4 + 2 = 15 人','不是45人']],
 ['studyplan',0,'issue341-A-P006E',['事先确定的一组人','同一个上学日前夜','还没有实际收集数据']],
 ['studyplan',2,'issue341-A-P006F',['不能直接代表其他人或其他晚上','在其他晚上重新记录并比较']],
 ['ownstudy',1,'issue341-A-P006G',['昨天','按整小时记录','各只选一项','未使用']],
 ['studyplan',1,'issue341-A-P006I',['7 小时：1 人','8 小时：3 人','9 小时：3 人','10 小时：1 人','8 小时和9 小时','7 小时和10 小时','频数相差 2 人']],
 ['ownstudy',0,'issue341-A-P006K',['15 份模拟答卷','45 个填写格','0 小时：3 人','1 小时：6 人','2 小时：4 人','3 小时：2 人','频数之和仍是 15 人']]
];
function diagnostic(t){
 // Original frequency adapter requires the final total and gap AFTER all tally and extremum events.
 if(t.type!=='x-datacount')return native.example(t);
 const m=native.initial(t);
 for(const s of native.solveSteps(t).filter(s=>!s.field))native.act(t,m,s.action,s.data);
 for(const s of native.solveSteps(t).filter(s=>s.field)){m[s.field]=s.value;native.field(t,m,s.field);}
 return m;
}
for(const [sessionId,index,adapter,expected] of specs)test('#378 batch10 '+sessionId+':'+index,()=>{
 const ctx={sessionId,index},task=sessionTaskFor(sessionId,index),model=diagnostic(task);
 const entry=ISSUE341_FORMAL_MANIFEST.tasks.find(r=>r.sessionId===sessionId&&r.index===index);
 assert.equal(entry?.adapter,adapter);assert.equal(grade.get(entry.nodeId)?.roles?.['stage-3'],'main');
 assert.equal(native.inspect(task,model).correct,true);
 const record={attempts:[{value:structuredClone(model)}],support:false};
 const before=JSON.stringify({task,model,record});
 const note=route.feedback(task,model,record,ctx);
 assert.ok(note,'exact submitted feedback');assert.equal(note.method,null);
 for(const fact of expected)assert.ok(note.observation.includes(fact),note.observation);
 assert.ok(note.connection.endsWith('？'));
 assert.match(note.detail.join(' '),/不评定自由解释、独立策略、理解或长期掌握/);
 assert.equal(route.feedback(task,model,{attempts:[]},ctx),null);
 assert.equal(route.feedback(task,{...model,__changed:true},record,ctx),null);
 assert.equal(route.feedback(task,model,record,{...ctx,index:-1}),null);
 assert.equal(JSON.stringify({task,model,record}),before);
});
test('#378 batch10 exact six distinct formal core positions',()=>{
 assert.equal(specs.length,6);assert.equal(new Set(specs.map(([id,i])=>id+':'+i)).size,6);
});

test('#378 batch 10 exact cross-batch ledger membership',()=>assertBatchCoverage(10,specs.map(([id,index])=>id+':'+index)));
