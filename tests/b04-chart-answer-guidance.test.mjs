import test from 'node:test';
import assert from 'node:assert/strict';
import {TASKS,PRACTICE,BRIDGES} from '../dist/learning/phase4/b04.js';
import * as M from '../dist/learning/phase4/b04-model.js';
import * as V from '../dist/learning/phase4/b04-view.js';
import {executionCue} from '../dist/learning/workspace-flow.js';

import {freshLesson,submitLesson,validateLesson,currentSubmission,lessonSummary} from '../dist/learning/state.js';
import {workflowFor} from '../dist/learning/p3-workflow.js';

const generic='每格代表的量 × 格数才是记录里的数量。换画法也不能换数据。选择画法的理由要对应眼前要回答的问题；不按某个唯一按钮判理解。';
function original(t,m){
 const answer=t.topTwo?[...t.counts].sort((a,b)=>b-a).slice(0,2).reduce((a,b)=>a+b):t.purpose==='exact'?t.counts[1]:Math.max(...t.counts)-Math.min(...t.counts);
 return m.scale===t.scale&&m.heights.every((v,i)=>v*m.scale===t.counts[i])&&m.answer===answer&&(!t.diffPair||m.difference===t.counts[t.diffPair[0]]-t.counts[t.diffPair[1]])&&(!t.vocab||(m.title==='preference'&&m.x==='category'&&m.y==='count'&&JSON.stringify(m.terms)===JSON.stringify({tally:'marks',frequency:'times',picture:'symbols'})&&m.visited.length===4))&&(!t.compare||(m.visited.includes('bar')&&m.visited.includes('table')&&m.most!==''&&t.counts[+m.most]===Math.max(...t.counts)&&['bar','table'].includes(m.preferred)&&m.reason===t.purpose));
}
test('B04 chart Check preserves original results and guidance at the specified or example scale',()=>{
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
    for(const [other,expected] of [[{scale:m.scale===1?2:1},generic],[{title:''},/「标题说明什么」/],[{x:''},/「横轴放什么」/],[{y:''},/「纵轴放什么」/],[{terms:{...m.terms,tally:''}},/「计数笔画」/],[{terms:{...m.terms,frequency:''}},/「频数」/],[{terms:{...m.terms,picture:''}},/「图案记录」/],[{visited:['bar']},/请切换四种表示/]]){
     const mixed={...structuredClone(saved),...other};
     assert.equal(M.inspect(t,mixed).correct,original(t,mixed));assert.equal(M.inspect(t,mixed).correct,false);
     const actual=M.inspect(t,mixed).feedback;
     if(typeof expected==='string')assert.equal(actual,expected);else assert.match(actual,expected);
     assert.doesNotMatch(actual,/\d/);
    }
   }else assert.equal(M.inspect(t,saved).feedback,generic);
   saved.answer=m.answer;assert.deepEqual(M.inspect(t,saved),right);
  }
 }
});

test('B04 separates chart construction, reading and vocabulary without changing controls or saved work',()=>{
 const t=TASKS.datavocab[0],model=M.initial(t);
 delete model.chartLayout; // Pre-choice v2 draft, with two independent saved axes.
 const fields=['title','x','y','answer','terms.tally','terms.frequency','terms.picture'];
 for(const view of ['bar','table','picture','tally']){
  M.act(t,model,'chart-view',{value:view});
  const before=structuredClone(model),html=V.controls(t,model);
  const section=key=>html.split('data-b04-'+key)[1].split('</section>')[0];
  const axes=section('chart-settings'),read=section('read-chart'),terms=section('stat-terms');
  assert.match(axes,/标题和坐标轴/);assert.match(axes,/不是这两种表示的组成部分/);
  for(const key of fields){
   const attr='data-xfield="'+key+'"';
   assert.equal(html.split(attr).length,2,key+' unique');
   assert.equal(axes.includes(attr),['title','x','y'].includes(key));
   assert.equal(read.includes(attr),key==='answer');
   assert.equal(terms.includes(attr),key.startsWith('terms.'));
  }
  assert.match(terms,/这里不是条形图的设置/);
  assert.ok(html.indexOf('data-b04-chart-settings')<html.indexOf('data-b04-read-chart'));
  assert.ok(html.indexOf('data-b04-read-chart')<html.indexOf('data-b04-stat-terms'));
  assert.deepEqual(model,before);
 }
 const other=TASKS.scaledgraphs[0];assert.doesNotMatch(V.controls(other,M.initial(other)),/data-b04-stat-terms|data-b04-chart-settings/);
 const good=M.example(t);
 for(const [key,bad,pattern] of [['title','time',/「标题说明什么」/],['x','count',/「横轴放什么」/],['y','category',/「纵轴放什么」/],['tally','times',/「计数笔画」/],['frequency','marks',/「频数」/],['picture','names',/「图案记录」/]]){
  const wrong=structuredClone(good);if(key in wrong.terms)wrong.terms[key]=bad;else wrong[key]=bad;
  const before=structuredClone(wrong);assert.equal(M.inspect(t,wrong).correct,false);assert.match(M.inspect(t,wrong).feedback,pattern);assert.deepEqual(wrong,before);
 }
 assert.equal(M.inspect(t,good).correct,true);
});

const voteCharts=[['datavocab',0],['displaypurpose',0],['displaypurpose',1]];
for(const [id,index] of voteCharts){
 const t=TASKS[id][index];
 test(id+':'+index+' accepts equivalent votes, still checks each category and every required response',()=>{
  for(const scale of [1,5]){
   const m={...M.example(t),scale,heights:scale===1?[15,10,5]:[3,2,1]};
   const before=structuredClone(m);
   assert.equal(M.inspect(t,m).correct,true);
   assert.deepEqual(m,before);
   for(let i=0;i<3;i++){
    const wrong=structuredClone(m);
    wrong.heights[i]++;
    assert.equal(M.inspect(t,wrong).correct,false);
   }
   const invalid=t.vocab
    ? [{title:''},{x:''},{y:''},{visited:['bar','table','picture']},{terms:{...m.terms,tally:''}}]
    : [{most:'1'},{preferred:''},{reason:t.purpose==='exact'?'compare':'exact'},{visited:['bar']}];
   for(const change of [...invalid,{answer:null},{answer:9},{scale:scale===1?5:1},{heights:[...m.heights].reverse()}]){
    assert.equal(M.inspect(t,{...m,...change}).correct,false,JSON.stringify(change));
   }
   if(t.vocab){
    assert.match(M.inspect(t,{...m,answer:null}).feedback,/请补填「最多与最少相差」/);
    assert.match(M.inspect(t,{...m,x:''}).feedback,/横轴放什么/);
   }
  }
 });
 test(id+':'+index+' rechecks old work without giving past failures first-try credit',()=>{
  const a=freshLesson(id);
  a.index=index;
  const m=a.models[index]={...M.example(t),scale:1,heights:[15,10,5]};
  assert.equal(submitLesson(a).correct,true);
  const restored=()=>validateLesson(JSON.parse(JSON.stringify(a)),id);
  assert.equal(currentSubmission(restored()).status,'correct');
  assert.equal(lessonSummary(restored()).cases[index].independent,true);
  delete m.chartScaleRule;
  delete a.cases[index].attempts[0].value.chartScaleRule;
  const old=restored(),first=structuredClone(old.cases[index].attempts[0]);
  assert.equal(currentSubmission(old).status,'revise');
  assert.equal(lessonSummary(old).cases[index].complete,false);
  assert.equal(workflowFor({nodes:[],edges:[]},id,old).latestCheck,'revise');
  assert.equal(submitLesson(old).correct,true);
  const reloaded=validateLesson(JSON.parse(JSON.stringify(old)),id);
  assert.equal(currentSubmission(reloaded).status,'correct');
  assert.equal(lessonSummary(reloaded).cases[index].independent,false);
  assert.deepEqual(reloaded.cases[index].attempts[0],first);
  for(const x of [m,a.cases[index].attempts[0].value])Object.assign(x,{scale:5,heights:[3,2,1]});
  assert.equal(currentSubmission(restored()).status,'correct');
  assert.equal(lessonSummary(restored()).cases[index].independent,true);
 });
}
test('B04 keeps specified scales and separate bridge tasks fixed even for equal totals',()=>{
 const fixed=[...TASKS.scaledgraphs,PRACTICE.scaledgraphs,...BRIDGES.flatMap(b=>b.tasks).filter(t=>t.type==='x-chartlab'&&!t.vocab)];
 assert.equal(fixed.length,6);
 for(const t of fixed){
  const m=M.example(t);
  assert.equal(M.inspect(t,m).correct,true);
  assert.equal(M.inspect(t,{...m,scale:1,heights:t.counts,chartScaleRule:1}).correct,false);
 }
 for(const t of [PRACTICE.datavocab,PRACTICE.displaypurpose,...BRIDGES.flatMap(b=>b.tasks).filter(t=>t.vocab)]){
  assert.equal(M.inspect(t,{...M.example(t),scale:1,heights:t.counts}).correct,true);
 }
});

test('native chart offers one axes control and one matching question per view, with unchanged grading',()=>{
 const t=TASKS.datavocab[0],m=M.initial(t),all=new Set();
 assert.equal(m.chartLayout,1);
 for(const [value,term] of [['bar',null],['table','frequency'],['picture','picture'],['tally','tally']]){
  M.act(t,m,'chart-view',{value});
  const html=V.controls(t,m),fields=[...html.matchAll(/data-xfield="([^"]+)"/g)].map(v=>v[1]);
  assert.deepEqual(fields.filter(k=>k.startsWith('terms.')),term?['terms.'+term]:[]);
  assert.ok(fields.includes('axes')&&!fields.includes('x')&&!fields.includes('y'));
  fields.forEach(k=>all.add(k));
 }
 assert.equal(all.size,10); // one default scale and nine required changes
 for(const axes of ['','category/count','count/category','count/count','category/category']){
  const v=M.example(t);v.axes=axes;M.field(t,v,'axes');
  assert.ok(!Object.hasOwn(v,'axes'));
  assert.deepEqual([v.x,v.y],axes?axes.split('/'):['','']);
  assert.equal(M.inspect(t,v).correct,axes==='category/count');
 }
 for(const t of [PRACTICE.datavocab,...BRIDGES.flatMap(b=>b.tasks),...TASKS.displaypurpose,...TASKS.scaledgraphs].filter(t=>t?.type==='x-chartlab'))
  assert.equal(M.initial(t).chartLayout,undefined);
});
