// #378 batch8: exact source diagnostic submissions, not child evidence.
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
 ['sharewholes',0,'issue341-B218-p096w','每人合计 3/4 个面包'],
 ['sharewholes',1,'issue341-B218-p096w','每人合计 5 + 5/9 千克'],
 ['sharewholes',2,'issue341-B218-p096w','每人合计 1 + 1/3 个面包'],
 ['triangleangles',0,'issue341-A-P005I','50° + 60° + 70° = 180°'],
 ['triangleangles',1,'issue341-A-P005J','2 × 180° = 360°'],
 ['triangleangles',2,'issue341-A-P005J','720° ÷ 6 = 120°'],
 ['solidpictures',0,'issue341-B218-p114s','展开的纸核对后对应长方体'],
 ['solidpictures',1,'issue341-B218-p114s','画1表示长方体，画2表示两头是三角形的立体'],
 ['solidpictures',2,'issue341-B218-p114s','纸1折成正方体，纸2折成两头是三角形的立体'],
 ['decimalproduct',2,'issue341-B126-p107a','3192 个百分之一，也就是 31.92'],
 ['proportionGraph37',1,'issue341-P016','经过(0,1)，不经过原点'],
 ['chanceorder',1,'issue341-B218-p112b','3/4，乙袋是 6/12 = 1/2'],
 ...[0,1,2].map(i=>['chance',i,'issue341-A214-chance-draws','的理论机会是 '])
];
for(const [sessionId,index,adapter,expected] of specs)test('#378 batch8 '+sessionId+':'+index,()=>{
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
 if(sessionId==='chance'){
  assert.ok(note.observation.includes(task.labels.map((s,j)=>s+' '+model.counts[j]+' 次').join('、')));
  assert.ok(note.observation.includes('预测 '+model.prediction+' 次，实际 '+model.counts[0]+' 次'));
 }
 if(sessionId==='chanceorder')assert.ok(note.observation.includes('分别出现 '+model.board.drawA.filter(v=>v===0).length+' 次和 '+model.board.drawB.filter(v=>v===0).length+' 次'));
 if(sessionId==='decimalproduct')assert.ok(note.observation.includes(model.board.values.join(' 和 ')));
 assert.equal(route.feedback(task,model,{attempts:[]},ctx),null);
 assert.equal(route.feedback(task,{...model,__changed:true},record,ctx),null);
 assert.equal(route.feedback(task,model,record,{...ctx,index:-1}),null);
 assert.equal(JSON.stringify({task,model,record}),before);
});
test('#378 batch8 exact 15 distinct formal core positions',()=>{
 assert.equal(specs.length,15);assert.equal(new Set(specs.map(([id,i])=>id+':'+i)).size,15);
});

test('#378 batch 8 exact cross-batch ledger membership',()=>assertBatchCoverage(8,specs.map(([id,index])=>id+':'+index)));
