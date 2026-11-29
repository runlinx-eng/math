// #378: post-Check feedback from existing exact source proofs only.
// Diagnostic current examples, not new learner history or evidence admissions.
import test from 'node:test';
import {assertBatchCoverage} from './core-thinking-feedback-ledger.mjs';
import assert from 'node:assert/strict';
import {sessionTaskFor} from '../dist/learning/bridges.js';
import * as search from '../dist/learning/phase5/b14-model.js';
import * as geometry from '../dist/learning/phase5/b23-model.js';
import * as points from '../dist/learning/phase5/b24-model.js';
import {ISSUE341_FORMAL_MANIFEST} from '../dist/learning/issue341-formal-admissions.js';
import {createIssue341ManifestGatedRouting} from '../dist/learning/issue341-formal-source-routing.js';
const route=createIssue341ManifestGatedRouting(ISSUE341_FORMAL_MANIFEST);
const specs=[
 ...[/7、14、21、28、35/,/最大的是 12/,/最大的是 12/,/24、48、72/,/97 是质数/].map((observation,i)=>({id:'factorlab',index:i+1,make:search.example,observation})),
 ...[156,8,9].map((n,index)=>({id:'factoruse',index,make:search.example,observation:new RegExp(n+(index===0?' 能':' 不能')+'被6整除')})),
 {id:'primetest',index:3,make:search.example,observation:/2、3、5、7、11、13、17、19/},
 ...[/横边长 4、竖边长 3/,/第四个点 \(1,4\)/,/\(2,5\).*三个角/].map((observation,index)=>({id:'pointbuild',index,make:points.example,observation})),
 ...[/\(0,0\).*原点/,/横坐标为 3、纵坐标为 5/,/交换横坐标和纵坐标后，两个点的位置不同/].map((observation,index)=>({id:'pointaxes',index,make:points.example,observation})),
 ...[/横坐标为 4、纵坐标为 7/,/\(2,4\) 表示2分钟走了4米/].map((observation,index)=>({id:'pointstory',index,make:points.example,observation})),
 ...[2,4,3,6,2,1,0].map((n,index)=>({id:'shapeaxes',index,make:geometry.example,observation:n?new RegExp('标出的 '+n+' 条是真正的对称轴'):/没有对称轴/})),
 ...[6,238,111,8].map((n,index)=>({id:'parityrules',index,make:task=>{
  const model=search.initial(task);
  model.prediction=index===3?'even':'odd';search.act(task,model,'b14-predict');search.act(task,model,'b14-join');
  model.answer=index===3?'odd':'even';model.reason=['two','two','whole','one'][index];return model;
 },observation:new RegExp((index===2?'共 ':'工具显示 ')+n+' 对')}))
];
for(const spec of specs)test('#378 batch2 '+spec.id+':'+spec.index,()=>{
 const ctx={sessionId:spec.id,index:spec.index},task=sessionTaskFor(spec.id,spec.index),model=spec.make(task);
 const record={attempts:[{value:structuredClone(model)}],support:false},before=JSON.stringify({model,record});
 const note=route.feedback(task,model,record,ctx);
 assert.ok(note);assert.equal(note.method,null);assert.match(note.observation,spec.observation);
 assert.doesNotMatch(note.observation,/保存记录符合本题/);
 assert.ok(note.connection.endsWith('？'));assert.match(note.detail.join(' '),/不评定自由解释、独立策略、理解或长期掌握/);
 assert.equal(route.feedback(task,model,{attempts:[]},ctx),null);
 assert.equal(route.feedback(task,{...model,__changed:true},record,ctx),null);
 assert.equal(route.feedback(task,model,record,{...ctx,index:-1}),null);
 assert.equal(JSON.stringify({model,record}),before);
});
test('#378 batch2 covers exactly 28 distinct manifest positions',()=>{
 assert.equal(specs.length,28);assert.equal(new Set(specs.map(s=>s.id+':'+s.index)).size,28);
 for(const spec of specs)assert.ok(ISSUE341_FORMAL_MANIFEST.tasks.some(r=>r.sessionId===spec.id&&r.index===spec.index));
});

test('#378 batch 2 exact cross-batch ledger membership',()=>assertBatchCoverage(2,specs.map(s=>s.id+':'+s.index)));
