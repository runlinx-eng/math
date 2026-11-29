// #378 batch3: diagnostic submissions, not historical learner evidence.
import test from 'node:test';
import {assertBatchCoverage} from './core-thinking-feedback-ledger.mjs';
import assert from 'node:assert/strict';
import {sessionTaskFor} from '../dist/learning/bridges.js';
import * as rectangles from '../dist/learning/phase5/b13-model.js';
import * as numbers from '../dist/learning/phase5/b14-model.js';
import {ISSUE341_FORMAL_MANIFEST} from '../dist/learning/issue341-formal-admissions.js';
import {createIssue341ManifestGatedRouting} from '../dist/learning/issue341-formal-source-routing.js';
const route=createIssue341ManifestGatedRouting(ISSUE341_FORMAL_MANIFEST);
const specs=[
 ['factorlab',0,/1 × 36、2 × 18、3 × 12、4 × 9、6 × 6/,rectangles.example],
 ['primetest',0,/共 1 个；1 既不是质数也不是合数/],
 ['primetest',1,/1、2，共 2 个；2 是质数/],
 ['primetest',2,/1、3、17、51，共 4 个；51 是合数/],
 ['factoruse',3,/6 × 6 = 36 格、8 × 8 = 64 格.*100 格/],
 ['factoruse',4,/4 × 25 = 100；6 × 100 = 600/],
 ['factorcode',0,/6、12、18、24、30。/],
 ['factorcode',1,/1、2、3、4、6、8、12、24/],
 ['factorcode',2,/也能被 4 整除的数是 12、24、36、48、60/],
 ['factorcode',3,/2、3、5、7、11、13、17、19、23、29、31、37、41、43、47/],
 ['primeforest',0,/360 = 2 × 2 × 2 × 3 × 3 × 5/],
 ['primeforest',1,/最大公因数是 12，最小公倍数是 72/],
 ['primeforest',2,/没有相同的质数块。最大公因数是 1，最小公倍数是 600/],
 ['primeforest',3,/两次最后得到的质数块相同：60 = 2 × 2 × 3 × 5/]
];
for(const [sessionId,index,expected,make=numbers.example] of specs)test('#378 batch3 '+sessionId+':'+index,()=>{
 const ctx={sessionId,index},task=sessionTaskFor(sessionId,index),model=make(task);
 const record={attempts:[{value:structuredClone(model)}],support:false};
 const before=JSON.stringify({task,model,record});
 const note=route.feedback(task,model,record,ctx);
 assert.ok(note);assert.equal(note.method,null);assert.match(note.observation,expected);
 assert.ok(note.connection.endsWith('？'));
 assert.match(note.detail.join(' '),/不评定自由解释、独立策略、理解或长期掌握/);
 assert.equal(route.feedback(task,model,{attempts:[]},ctx),null);
 assert.equal(route.feedback(task,{...model,__changed:true},record,ctx),null);
 assert.equal(route.feedback(task,model,record,{...ctx,index:-1}),null);
 assert.equal(JSON.stringify({task,model,record}),before);
});
test('#378 batch3 exact 14 distinct formal positions',()=>{
 assert.equal(specs.length,14);
 assert.equal(new Set(specs.map(([id,i])=>id+':'+i)).size,14);
 for(const [sessionId,index] of specs)assert.ok(ISSUE341_FORMAL_MANIFEST.tasks.some(r=>r.sessionId===sessionId&&r.index===index));
});

test('#378 batch 3 exact cross-batch ledger membership',()=>assertBatchCoverage(3,specs.map(([id,index])=>id+':'+index)));
