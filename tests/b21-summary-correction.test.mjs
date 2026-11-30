import test from 'node:test';
import assert from 'node:assert/strict';
import {TASKS,PRACTICE,BRIDGES} from '../dist/learning/phase5/b21.js';
import * as M from '../dist/learning/phase5/b21-model.js';
import * as V from '../dist/learning/phase5/b21-view.js';

// Active #378 regression; deliberately independent of the historical Phase 5 suite.
test('B21 statbrief presentation and Check guidance follow the actual saved report',()=>{
 const positions=[...Object.entries(TASKS).flatMap(([id,ts])=>ts.map((t,index)=>({kind:'native',id,index,t}))),...Object.entries(PRACTICE).map(([id,t])=>({kind:'practice',id,index:-1,t})),...BRIDGES.flatMap(b=>b.tasks.map((t,index)=>({kind:'bridge',id:b.from+'-'+b.to,index,t})))].filter(x=>x.t.type==='x-statbrief');
 assert.deepEqual(positions.filter(x=>x.kind==='native').map(x=>x.id+':'+x.index),['datasummary:0','datasummary:1','datasummary:2']);
 assert.deepEqual(positions.filter(x=>x.kind==='practice').map(x=>x.id),['datasummary']);
 assert.ok(positions.some(x=>x.kind==='bridge'),'associated summary positions must not be silently omitted');
 for(const {t} of positions){
  const blank=M.initial(t);assert.equal(M.inspect(t,blank).correct,false);assert.match(M.inspect(t,blank).feedback,/把它们拼成一段摘要/);
  const m=M.example(t),positive=M.inspect(t,m);assert.equal(positive.correct,true);
  const initialHistory=structuredClone(m.history);
  m.unit='none';M.act(t,m,'b21-report');
  assert.equal(m.board.saved.unit,'none');assert.equal(m.history.at(-1).f.unit,'none');
  const old=JSON.parse(JSON.stringify(m)),before=structuredClone(old);
  assert.ok(M.valid(t,old));assert.equal(M.inspect(t,old).correct,false);
  assert.match(M.inspect(t,old).feedback,/先核对「使用的单位」/);
  assert.doesNotMatch(M.inspect(t,old).feedback,/平均14|平均是14/);
  const card=V.visual(t,old).split('你拼出的摘要')[1];
  assert.ok(card);assert.match(card,/没有单位/);assert.doesNotMatch(card,/\bnone\b/);
  assert.deepEqual(old,before,'render and Check inspection do not rewrite stored model/history');
  m.unit=t.unit;assert.equal(M.inspect(t,m).correct,false);assert.match(M.inspect(t,m).feedback,/重新点「把它们拼成一段摘要」/);
  M.act(t,m,'b21-report');assert.ok(M.inspect(t,m).correct);
  assert.equal(M.inspect(t,m).feedback,positive.feedback);
  assert.deepEqual(m.history.slice(0,initialHistory.length),initialHistory);
  assert.equal(m.history.at(-2).f.unit,'none');assert.equal(m.history.at(-1).f.unit,t.unit);
  assert.ok(M.valid(t,JSON.parse(JSON.stringify(m))));
  assert.doesNotMatch(V.visual(t,m).split('你拼出的摘要')[1],/没有单位|单位待核对/);
 }
 const t=TASKS.datasummary[1],m=M.example(t);
 m.answers[0]='always';assert.equal(M.inspect(t,m).correct,false);
 assert.doesNotMatch(M.inspect(t,m).feedback,/平均14|平均是14/);
});
