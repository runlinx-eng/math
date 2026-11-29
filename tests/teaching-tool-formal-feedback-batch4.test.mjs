// #378 batch4: diagnostic examples, not historical learner evidence.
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
 ['decimalproduct',0,'issue341-P094',/456 个百分之一.*3192 个百分之一.*31\.92/],
 ['decimalproduct',1,'issue341-P094',/32 个十分之一.*160 个十分之一.*16/],
 ...[0,1,2].map(i=>['decimaldivide',i,'issue341-B218-p094d',/最后余数为0，商是 .*乘回 .*得到原数/]),
 ['wholefractions',0,'issue341-P059',/最后到 5；用分数命名就是 5\/1/],
 ['fdpswitch',1,'issue341-P019',/1\/5 = 0\.2 = 20%.*1\/4 = 0\.25 = 25%.*1\/10 = 0\.1 = 10%/],
 ['pctCalculate37',0,'issue341-P019',/10%是 36 元，5%是 18 元.*共 15%，金额是 54 元/],
 ['pctCalculate37',2,'issue341-P019',/10%是 14 元，5%是 7 元.*共 35%，金额是 49 元/],
 ['pctFraction37',1,'issue341-P068',/8\/32 = 25%/],
 ['decimalestimate',0,'issue341-P013',/估出 .*14\.61 与合理数量范围不符/],
 ['decimalestimate',1,'issue341-P013',/估出 .*31\.8 与合理数量范围不符/],
 ['decimalestimate',2,'issue341-P013',/估出 .*984 在合理数量范围内.*不能保证/],
 ['estimatecheck',0,'issue341-P013',/估出 .*1120 与合理数量范围不符/],
 ['estimatecheck',1,'issue341-P013',/估出 .*11201 在合理数量范围内.*不能保证/],
 ['estimatecheck',2,'issue341-P013',/估出 .*大概的量，不是精确结果/],
 ...[0,1,2].map(i=>['decpercent',i,'issue341-A214-decimal-representations',/个整个和 .*个百分之一.*等量名字是 .*%/])
];
for(const [sessionId,index,adapter,expected] of specs)test('#378 batch4 '+sessionId+':'+index,()=>{
 const ctx={sessionId,index},task=sessionTaskFor(sessionId,index),model=exampleModel(task);
 const entry=ISSUE341_FORMAL_MANIFEST.tasks.find(r=>r.sessionId===sessionId&&r.index===index);
 assert.equal(entry?.adapter,adapter);assert.equal(grade.get(entry.nodeId)?.roles?.['stage-3'],'main');
 const record={attempts:[{value:structuredClone(model)}],support:false};
 const before=JSON.stringify({task,model,record});
 const note=route.feedback(task,model,record,ctx);
 assert.ok(note,'exact submitted feedback');assert.equal(note.method,null);assert.match(note.observation,expected);
 assert.ok(note.connection.endsWith('？'));
 if(sessionId==='decimaldivide'){
  assert.ok(note.observation.includes('商是 '+String(model.answer).trim()));
  assert.ok(note.observation.includes('乘回 '+task.divisor+' 得到原数 '+task.decimal));
 }
 if(adapter==='issue341-P013')assert.ok(note.observation.includes('估出 '+model.board.estimate.value+'。'));
 if(sessionId==='decpercent'){
  assert.ok(note.observation.includes(model.ones+' 个整个和 '+model.selected.length+' 个百分之一'));
  assert.ok(note.observation.includes(model.decimal+' = '+model.fraction.replace(/\s/g,'')+' = '+model.percent+'%'));
 }
 assert.match(note.detail.join(' '),/不评定自由解释、独立策略、理解或长期掌握/);
 assert.equal(route.feedback(task,model,{attempts:[]},ctx),null);
 assert.equal(route.feedback(task,{...model,__changed:true},record,ctx),null);
 assert.equal(route.feedback(task,model,record,{...ctx,index:-1}),null);
 assert.equal(JSON.stringify({task,model,record}),before);
});
test('#378 batch4 exact 19 distinct formal core positions',()=>{
 assert.equal(specs.length,19);assert.equal(new Set(specs.map(([id,i])=>id+':'+i)).size,19);
});

test('#378 batch 4 exact cross-batch ledger membership',()=>assertBatchCoverage(4,specs.map(([id,index])=>id+':'+index)));
