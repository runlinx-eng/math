// #378 batch9: diagnostic submissions, not child evidence.
import test from 'node:test';
import {assertBatchCoverage} from './core-thinking-feedback-ledger.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sessionTaskFor} from '../dist/learning/bridges.js';
import {exampleModel} from '../dist/learning/tasks.js';
import * as circle from '../dist/learning/phase5/b23-model.js';
import {ISSUE341_FORMAL_MANIFEST} from '../dist/learning/issue341-formal-admissions.js';
import {createIssue341ManifestGatedRouting} from '../dist/learning/issue341-formal-source-routing.js';
const route=createIssue341ManifestGatedRouting(ISSUE341_FORMAL_MANIFEST);
const grade=new Map(JSON.parse(readFileSync(new URL('../dist/data/grade-panorama-lite.json',import.meta.url),'utf8')).nodeMappings.map(r=>[r.nodeId,r.curriculum]));
function circleAttempts(task){
 const m=circle.initial(task,314159);
 const draw=r=>{
  m.radius=String(r);circle.field(task,m,'radius');
  for(const a of ['circle','radial','diameter','rim',...(task.turn?['turn']:[])])circle.act(task,m,'g23-'+a);
  task.questions.forEach((q,i)=>{m.answers[i]=String(q.value);circle.field(task,m,'answers.'+i);});
 };
 draw(task.radius+1);const wrong=structuredClone(m);
 draw(task.radius);
 return [wrong,m];
}
const specs=[
 ['circleparts',0,'issue341-P007F','4.5 × 2 = 9 厘米'],
 ['circleparts',1,'issue341-P007F','直径转向 45° 后仍经过圆心，长度仍是 6 厘米'],
 ['circleparts',2,'issue341-P007F','4 ÷ 2 = 2 厘米'],
 ['evenhalves',3,'issue341-B126-p102f','这次逐项核对的记录'],
 ['quarters',1,'issue341-A-P052C','1/2 = 0.5（水位 50%）；3/4 = 0.75（水位 75%）；1/4 = 0.25（水位 25%）'],
 ...[1,3].map(i=>['tenthtohundred',i,'issue341-A214-hundredths-construction','两部分使用同一个整体，格子没有重复计算']),
 ['amounts',2,'issue341-A214-fraction-line','保存的逐段落点为'],
 ...[1,2,3].map(i=>['hundredths',i,'issue341-A214-fraction-line','保存的逐段落点为']),
 ...[0,1,3].map(i=>['parity',i,'issue341-A214-parity-pairs','两两配成']),
 ['evenhalves',0,'issue341-A214-parity-pairs','两个相等的部分各有']
];
for(const [sessionId,index,adapter,expected] of specs)test('#378 batch9 '+sessionId+':'+index,()=>{
 const ctx={sessionId,index},task=sessionTaskFor(sessionId,index);
 const models=sessionId==='circleparts'?circleAttempts(task):[exampleModel(task)];
 const model=models.at(-1);
 const entry=ISSUE341_FORMAL_MANIFEST.tasks.find(r=>r.sessionId===sessionId&&r.index===index);
 assert.equal(entry?.adapter,adapter);assert.equal(grade.get(entry.nodeId)?.roles?.['stage-3'],'main');
 const record={attempts:models.map(value=>({value:structuredClone(value)})),support:false};
 const before=JSON.stringify({task,model,record});
 const note=route.feedback(task,model,record,ctx);
 assert.ok(note,'exact submitted feedback');assert.equal(note.method,null);
 assert.ok(note.observation.includes(expected),note.observation);
 assert.ok(note.connection.endsWith('？'));
 assert.match(note.detail.join(' '),/不评定自由解释、独立策略、理解或长期掌握/);
 if(sessionId==='circleparts')assert.equal(route.feedback(task,model,{attempts:[{value:model}]},ctx),null);
 if(sessionId==='tenthtohundred')assert.ok(note.observation.includes((task.tenths*10)+'/100 + '+task.hundredths+'/100 = '+(task.tenths*10+task.hundredths)+'/100'));
 if(sessionId==='amounts'||sessionId==='hundredths')assert.ok(note.observation.endsWith('最后到 '+task.n+'/'+(task.d*(task.end===0.1?10:1))+'。'));
 if(adapter==='issue341-A214-parity-pairs')assert.ok(note.observation.includes(Math.floor(task.n/2)+' × 2 + '+task.n%2+' = '+task.n));
 if(sessionId==='evenhalves'&&index===3)for(const c of task.cases)assert.ok(note.observation.includes(c.kind==='parity'?c.n+' 是'+(c.n%2?'奇数':'偶数'):c.a+' '+c.op+' '+c.b+' = '));
 assert.equal(route.feedback(task,model,{attempts:[]},ctx),null);
 assert.equal(route.feedback(task,{...model,__changed:true},record,ctx),null);
 assert.equal(route.feedback(task,model,record,{...ctx,index:-1}),null);
 assert.equal(JSON.stringify({task,model,record}),before);
});
test('#378 batch9 exact 15 distinct formal core positions',()=>{
 assert.equal(specs.length,15);assert.equal(new Set(specs.map(([id,i])=>id+':'+i)).size,15);
});

test('#378 batch 9 exact cross-batch ledger membership',()=>assertBatchCoverage(9,specs.map(([id,index])=>id+':'+index)));
