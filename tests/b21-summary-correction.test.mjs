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

test('reaction-time summary offers full and local views before the original fields without changing work',()=>{
 const t=TASKS.datasummary[0],m=M.initial(t),before=structuredClone(m),taskBefore=structuredClone(t);
 const html=V.render(t,m);
 assert.match(html,/先看看发生了什么/);
 assert.match(html,/0～5秒/);
 assert.match(html,/0\.20～0\.50秒/);
 assert.match(html,/两图刻度不同/);
 assert.match(html,/能只凭这些时间知道/);
 const points=(s,key)=>{const part=s.split('data-b21-reaction-'+key+'>')[1]?.split('</div>')[0];assert.ok(part);return [...part.matchAll(/<circle [^>]*><title>([^<]+)<\/title>/g)].map(x=>x[1]);};
 assert.deepEqual(points(html,'all'),t.values.map(n=>String(n)+' 秒'));
 assert.deepEqual(points(html,'near'),t.values.filter(n=>n>=.2&&n<=.5).map(n=>String(n)+' 秒'));
 assert.ok(html.indexOf('把发现说清楚')<html.indexOf('data-xfield="who"'));
 assert.doesNotMatch(html,/你拼出的摘要/);
 assert.deepEqual(m,before);assert.deepEqual(t,taskBefore);
 assert.equal(M.inspect(t,m).correct,false);
 const good=M.example(t);assert.equal(M.inspect(t,good).correct,true);
 assert.match(V.visual(t,good),/你拼出的摘要/);
 for(const other of TASKS.datasummary.slice(1))assert.doesNotMatch(V.visual(other,M.initial(other)),/data-b21-reaction-guide/);
 assert.doesNotMatch(V.visual(PRACTICE.datasummary,M.initial(PRACTICE.datasummary)),/data-b21-reaction-guide/);
});
