// #378 batch5: diagnostic examples, not historical learner evidence.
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
 ...[0,1,2].map(i=>['mirrorfold',i,'issue341-P101']),
 ['foldprism',1,'issue341-P093'],
 ...[0,1].map(i=>['netSurface',i,'issue341-P079']),
 ...[1,2].map(i=>['prismFormulas',i,'issue341-P040']),
 ...[0,1].map(i=>['circleArea',i,'issue341-P020']),
 ...[0,1,2].map(i=>['nets',i,'issue341-B218-p093n']),
 ...[0,1,2].map(i=>['pointread',i,'issue341-B126-p115r']),
 ['pointstory',2,'issue341-B126-p115r']
];
for(const [sessionId,index,adapter] of specs)test('#378 batch5 '+sessionId+':'+index,()=>{
 const ctx={sessionId,index},task=sessionTaskFor(sessionId,index),model=exampleModel(task);
 const entry=ISSUE341_FORMAL_MANIFEST.tasks.find(r=>r.sessionId===sessionId&&r.index===index);
 assert.equal(entry?.adapter,adapter);assert.equal(grade.get(entry.nodeId)?.roles?.['stage-3'],'main');
 const record={attempts:[{value:structuredClone(model)}],support:false};
 const before=JSON.stringify({task,model,record});
 const note=route.feedback(task,model,record,ctx);
 assert.ok(note,'exact submitted feedback');assert.equal(note.method,null);
 const obs=note.observation;
 if(sessionId==='mirrorfold'){
  for(const [x,y] of task.half){
   if(x===0)assert.ok(obs.includes('(0,'+y+')'));
   else assert.ok(obs.includes('('+x+','+y+') → ('+(-x)+','+y+')'));
  }
  assert.match(obs,/横坐标变成相反数，纵坐标不变.*对应点重合/);
 }else if(sessionId==='foldprism'){
  assert.match(obs,/3 个长方形和 2 个三角形.*9 条，顶点有 6 个.*没有留下未合上的边/);
 }else if(sessionId==='netSurface'){
  assert.ok(obs.includes(task.faces.map(f=>f.area).join(' + ')+' = '+task.surface+' '+task.unit+'²'));
 }else if(sessionId==='prismFormulas'){
  const h=task.kind==='cylinder'?task.size[1]:task.size[2];
  assert.ok(obs.includes('= '+task.baseArea+' cm²，再乘高 '+h+' cm，得到体积 '+task.volume+' cm³'));
  if(task.kind==='cylinder')assert.ok(obs.includes('π≈3.14'));
 }else if(sessionId==='circleArea'){
  const r=task.radius,d=r*2,p=314*d/100,a=314*r*r/100;
  assert.ok(obs.includes('半径 '+r+' cm，直径 '+d+' cm'));
  assert.ok(obs.includes('周长为 '+p+' cm，面积为 '+a+' cm²'));
  assert.ok(obs.includes('π≈3.14'));
 }else if(sessionId==='nets'){
  if(model.guess)assert.match(obs,/六个不同的面.*相对面配对.*6个面、12条棱和8个顶点/);
  else assert.match(obs,/有面落在同一处.*不能围出六个不同的正方体面/);
 }else{
  assert.ok(obs.includes(task.points.map(p=>'('+p.join(',')+')').join('、')));
  if(task.polygon)assert.ok(obs.includes('共有 '+task.points.length+' 个'));
 }
 assert.ok(note.connection.endsWith('？'));
 assert.match(note.detail.join(' '),/不评定自由解释、独立策略、理解或长期掌握/);
 assert.equal(route.feedback(task,model,{attempts:[]},ctx),null);
 assert.equal(route.feedback(task,{...model,__changed:true},record,ctx),null);
 assert.equal(route.feedback(task,model,record,{...ctx,index:-1}),null);
 assert.equal(JSON.stringify({task,model,record}),before);
});
test('#378 batch5 exact 17 distinct formal core positions',()=>{
 assert.equal(specs.length,17);assert.equal(new Set(specs.map(([id,i])=>id+':'+i)).size,17);
});

test('#378 batch 5 exact cross-batch ledger membership',()=>assertBatchCoverage(5,specs.map(([id,index])=>id+':'+index)));
