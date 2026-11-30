import test from 'node:test';
import assert from 'node:assert/strict';
import {TASKS,PRACTICE,BRIDGES} from '../dist/learning/phase4/b04.js';
import * as M from '../dist/learning/phase4/b04-model.js';
import * as V from '../dist/learning/phase4/b04-view.js';
import {executionCue} from '../dist/learning/workspace-flow.js';

const generic='每格代表的量 × 格数才是记录里的数量。换画法也不能换数据。选择画法的理由要对应眼前要回答的问题；不按某个唯一按钮判理解。';
function original(t,m){
 const answer=t.topTwo?[...t.counts].sort((a,b)=>b-a).slice(0,2).reduce((a,b)=>a+b):t.purpose==='exact'?t.counts[1]:Math.max(...t.counts)-Math.min(...t.counts);
 return m.scale===t.scale&&m.heights.every((v,i)=>v*m.scale===t.counts[i])&&m.answer===answer&&(!t.diffPair||m.difference===t.counts[t.diffPair[0]]-t.counts[t.diffPair[1]])&&(!t.vocab||(m.title==='preference'&&m.x==='category'&&m.y==='count'&&JSON.stringify(m.terms)===JSON.stringify({tally:'marks',frequency:'times',picture:'symbols'})&&m.visited.length===4))&&(!t.compare||(m.visited.includes('bar')&&m.visited.includes('table')&&m.most!==''&&t.counts[+m.most]===Math.max(...t.counts)&&['bar','table'].includes(m.preferred)&&m.reason===t.purpose));
}
test('B04 chart Check identifies missing and wrong difference without changing the grader',()=>{
 const positions=[...Object.entries(TASKS).flatMap(([id,ts])=>ts.map((t,index)=>({kind:'native',id,index,t}))),...Object.entries(PRACTICE).map(([id,t])=>({kind:'practice',id,index:-1,t})),...BRIDGES.flatMap(b=>b.tasks.map((t,index)=>({kind:'bridge',id:b.from+'-'+b.to,index,t})))].filter(x=>x.t.type==='x-chartlab');
 const targets=positions.filter(x=>x.t.vocab);
 assert.deepEqual(targets.filter(x=>x.kind==='native').map(x=>x.id+':'+x.index),['datavocab:0']);
 assert.deepEqual(targets.filter(x=>x.kind==='practice').map(x=>x.id),['datavocab']);
 assert.ok(targets.some(x=>x.kind==='bridge'));
 assert.ok(positions.some(x=>!x.t.vocab));
 for(const {t,kind} of positions){
  const bridge=kind==='bridge',cue=executionCue({stage:'explore',task:t,bridge});
  if(t.vocab&&!t.topTwo&&t.purpose!=='exact'){
   assert.match(cue,/每格代表的数.*四种表示.*三个术语.*最多与最少相差/);
   assert.doesNotMatch(cue,/\d/);
   assert.equal(executionCue({stage:'recheck',task:t,bridge}),'作品已经修改。原检查结果不再适用，请重新检查。');
  }else assert.equal(cue,bridge?'用下方实际配置的教具完成这条知识联系中的任务，再检查。':'按当前问题在下方直接操作、观察或填写，完成后检查。');
  const m=M.example(t),right=M.inspect(t,m);
  assert.equal(right.correct,true);assert.equal(original(t,m),true);
  assert.equal(M.inspect(t,M.initial(t)).feedback,generic);
  for(const answer of [null,m.answer+1]){
   const bad={...structuredClone(m),answer},saved=JSON.parse(JSON.stringify(bad));
   assert.ok(M.valid(t,saved));assert.equal(M.inspect(t,saved).correct,original(t,saved));assert.equal(M.inspect(t,saved).correct,false);
   assert.deepEqual(saved,bad);
   if(t.vocab){
    assert.match(V.controls(t,saved),/最多与最少相差/);
    assert.match(M.inspect(t,saved).feedback,answer===null?/请补填「最多与最少相差」/:/请核对「最多与最少相差」/);
    assert.doesNotMatch(M.inspect(t,saved).feedback,/\d/);
    for(const other of [{scale:m.scale===1?2:1},{title:''},{x:''},{y:''},{terms:{...m.terms,tally:''}},{visited:['bar']}]){
     const mixed={...structuredClone(saved),...other};
     assert.equal(M.inspect(t,mixed).correct,original(t,mixed));assert.equal(M.inspect(t,mixed).feedback,generic);
    }
   }else assert.equal(M.inspect(t,saved).feedback,generic);
   saved.answer=m.answer;assert.deepEqual(M.inspect(t,saved),right);
  }
 }
});
