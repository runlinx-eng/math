// #378 current feedback presentation regression. The archived P020, P093N,
// P112O and P116T tests remain byte-for-byte unchanged.
// Diagnostic fixture submissions verify rendering semantics, not child evidence.
import test from 'node:test';
import {assertBatchCoverage} from './core-thinking-feedback-ledger.mjs';
import assert from 'node:assert/strict';
import {sessionTaskFor} from '../dist/learning/bridges.js';
import {act,initial,solveSteps} from '../dist/learning/phase5/b30-model.js';
import {example as netExample} from '../dist/learning/phase4/b02-model.js';
import {example as graphExample} from '../dist/learning/phase5/b20-model.js';
import {example as chanceExample} from '../dist/learning/phase5/b22-model.js';
import {ISSUE341_FORMAL_MANIFEST} from '../dist/learning/issue341-formal-admissions.js';
import {createIssue341ManifestGatedRouting} from '../dist/learning/issue341-formal-source-routing.js';
const route=createIssue341ManifestGatedRouting(ISSUE341_FORMAL_MANIFEST);
const play=(task,model,steps)=>{
 for(const step of steps){
  if(step.field){
   if(step.field.startsWith('answers.'))model.answers[Number(step.field.split('.')[1])]=step.value;
   else model[step.field]=step.value;
  }else act(task,model,step.action==='turn-extra'?'a30-turn':step.action,step.data);
 }
 return model;
};
const specs=[
 ...[40,12,42,50].map((area,index)=>({id:'triArea',index,make:task=>play(task,initial(task),solveSteps(task)),observation:new RegExp(String(area)+' cm²'),connection:/面积|垂直高/})),
 {id:'foldprism',index:0,make:task=>{const m=netExample(task);if(!m.guess){m.pair=[null,null];m.runs[0].pair=[null,null];}return m;},observation:/六块方格.*同一处.*不能围成/,connection:/六个不同的面/},
 {id:'chanceorder',index:0,make:chanceExample,observation:/0、1\/4、1\/2、3\/4、1.*两种机会各占一半/,connection:/蓝珠从1颗增加到3颗/},
 {id:'chanceorder',index:2,make:chanceExample,observation:/0、1\/4、1\/2、3\/4、1.*仍不是一定发生/,connection:/不能说一定/},
 {id:'timebuilder',index:0,make:graphExample,observation:/5 个点.*13 时 19℃/,connection:/温度下降/},
 {id:'timebuilder',index:1,make:graphExample,observation:/每小时升温 2℃.*两次记录之间只能按直线估计/,connection:/比较升温快慢/},
 {id:'timebuilder',index:2,make:graphExample,observation:/改变了纵轴刻度.*增加 4℃/,connection:/实际温度变化却不变/}
];
for(const spec of specs)test('#378 current checked feedback '+spec.id+':'+spec.index,()=>{
 const context={sessionId:spec.id,index:spec.index},task=sessionTaskFor(spec.id,spec.index);
 const model=spec.make(task),record={attempts:[{value:structuredClone(model)}],support:false};
 const before=JSON.stringify({model,record});
 const note=route.feedback(task,model,record,context);
 assert.ok(note);assert.equal(note.method,null);
 assert.match(note.observation,spec.observation);
 assert.match(note.connection,spec.connection);
 assert.doesNotMatch(note.observation,/保存记录符合本题/);
 assert.match(note.detail.join(' '),/不评定自由解释、独立策略、理解或长期掌握/);
 assert.equal(route.feedback(task,model,{attempts:[]},context),null);
 assert.equal(route.feedback(task,{...model,__changed:true},record,context),null);
 assert.equal(route.feedback(task,model,record,{...context,index:-1}),null);
 assert.equal(JSON.stringify({model,record}),before);
});
test('#378 current feedback scope is exactly ten distinct original positions',()=>{
 assert.equal(specs.length,10);assert.equal(new Set(specs.map(s=>s.id+':'+s.index)).size,10);
 for(const spec of specs)assert.ok(ISSUE341_FORMAL_MANIFEST.tasks.some(r=>r.sessionId===spec.id&&r.index===spec.index));
});

test('#378 batch 1 exact cross-batch ledger membership',()=>assertBatchCoverage(1,specs.map(s=>s.id+':'+s.index)));
