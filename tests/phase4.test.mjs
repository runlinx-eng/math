import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import{LESSONS,ROUTES,topicIds}from'../dist/learning/catalog.js';import{TASKS,defaultModel,exampleModel,inspect,validModel}from'../dist/learning/tasks.js';
import{BRIDGES,sessionTasks,sourceBridge,personalRelations,bridgeEdgeKey}from'../dist/learning/bridges.js';import{freshLesson,submitLesson,lessonSummary,supportLesson}from'../dist/learning/state.js';import{fresh,backup,parseBackup,merge,validate,completionSummary}from'../dist/exploration-core.js';import{captureSession,addQuestion,resumeQuestion,dailySummary,continuation}from'../dist/learning/daily.js';
import*as f from'../dist/learning/phase4/b03-model.js';import*as d from'../dist/learning/phase4/b04-model.js';import*as p from'../dist/learning/phase4/b05-model.js';
const atlas=JSON.parse(fs.readFileSync(new URL('../dist/data/atlas.json',import.meta.url))),plan=JSON.parse(fs.readFileSync(new URL('../docs/content-plan/catalog.json',import.meta.url))),newIds=Object.keys(LESSONS).filter(id=>['B02','B03','B04','B05'].includes(LESSONS[id].batch)),at='2026-10-24T12:00:00Z';
function finish(id){const a=freshLesson(id);a.view='task';for(const[i,t]of sessionTasks(id).entries()){a.index=i;a.models[i]=exampleModel(t);assert.ok(submitLesson(a).correct,id+':'+i);a.cases[i].attempts.at(-1).at=at;}return a;}
const phase4Topics=Object.values(LESSONS).filter(l=>!l.batch||['B02','B03','B04','B05'].includes(l.batch)).map(l=>l.topicId);
test('exactly the planned 50 unique nodes, bounded routes and source connections are present',()=>{assert.equal(newIds.length,38);assert.equal(phase4Topics.length,50);assert.equal(new Set(phase4Topics).size,50);assert.deepEqual([...phase4Topics].sort(),plan.batches.slice(0,5).flatMap(b=>b.topicIds).sort());assert.equal(Object.keys(TASKS).filter(id=>!LESSONS[id].batch||['B02','B03','B04','B05'].includes(LESSONS[id].batch)).flatMap(id=>TASKS[id]).length,136);assert.equal(ROUTES.filter(r=>r.ids.every(id=>!LESSONS[id].batch||['B02','B03','B04','B05'].includes(LESSONS[id].batch))).length,15);for(const r of ROUTES){assert.ok(r.ids.length>=2&&r.ids.length<=4);assert.ok(atlas.themes.some(t=>t.id===r.themeId));}assert.equal(Object.values(BRIDGES).filter(b=>b.phase<=4).length,21);for(const id in BRIDGES)assert.ok(sourceBridge(id,atlas),id);});
test('all new task models start incomplete and accept constructed work with durable records',()=>{for(const id of newIds){for(const t of TASKS[id]){assert.ok(validModel(t,defaultModel(t)),id);assert.ok(!inspect(t,defaultModel(t)).correct,id);assert.ok(validModel(t,exampleModel(t)),id);}assert.ok(lessonSummary(finish(id)).completed);}});
test('same amount accepts different shapes but color renaming is not a second partition',()=>{const t=TASKS.equalparts[1],m=exampleModel(t);assert.ok(inspect(t,m).correct);m.cells=m.saved[0].map(x=>(x+1)%4);assert.ok(!inspect(t,m).correct);m.cells[0]=m.cells[1];assert.ok(!inspect(t,m).correct);});
test('unit fractions are proper too; overflowing quarters also require a correct mixed expression',()=>{let t=TASKS.notation[0],m=exampleModel(t);m.classes=['unit'];assert.ok(!inspect(t,m).correct);m.classes=['proper','unit'];assert.ok(inspect(t,m).correct);t=TASKS.notation[2];m=exampleModel(t);m.remainder=5;assert.ok(!inspect(t,m).correct);m=exampleModel(t);m.selected.pop();assert.ok(!inspect(t,m).correct);});
test('fractions refer to the entire set and the correct number-line unit',()=>{let t=TASKS.amounts[0],m=exampleModel(t);m.answer=3;assert.ok(!inspect(t,m).correct);m=exampleModel(t);m.groups[0]=-1;assert.ok(!inspect(t,m).correct);t=TASKS.hundredths[1];m=exampleModel(t);m.d=10;assert.ok(!inspect(t,m).correct);m=exampleModel(t);m.unitDen=10;assert.ok(!inspect(t,m).correct);});
test('equivalence requires preserved quantity and decimal place-value errors do not pass',()=>{let t=TASKS.visualeq[1],m=exampleModel(t);m.counts[1]=2;assert.ok(!inspect(t,m).correct);t=TASKS.decpercent[2];m=exampleModel(t);m.decimal='.9';assert.ok(!inspect(t,m).correct);m=exampleModel(t);m.fraction='9/1000';assert.ok(!inspect(t,m).correct);});
test('scaling checks pre-action predictions and ratio models must account for total parts',()=>{const t=TASKS.scale[0],m=exampleModel(t);m.runs[0].prediction='longer';m.prediction='shorter';assert.ok(!inspect(t,m).correct);const r=TASKS.ratios[0],n=exampleModel(r);n.value=20/3;assert.ok(!inspect(r,n).correct);});
test('classification keeps every object, handles tied ordering and measured quantities',()=>{const t={...TASKS.sortdata[0],items:[{value:0},{value:1},{value:2}],labels:['a','b','c']},m=d.example(t);m.order=[2,0,1];assert.ok(d.inspect(t,m).correct);m.dest[0]=1;assert.ok(!d.inspect(t,m).correct);const v=TASKS.datavocab[1],n=d.example(v);n.choices[1]='count';assert.ok(!d.inspect(v,n).correct);});
test('statistics anticipates variation, including repeated observations of one person',()=>{const t=TASKS.statquestions[2],m=exampleModel(t);assert.ok(inspect(t,m).correct);m.population='one-once';assert.ok(!inspect(t,m).correct);m.population='self-days';m.answerB=m.answerA;assert.ok(!inspect(t,m).correct);});
test('same chart data must survive scale and representation changes; choice of display is not a single-answer trap',()=>{const t=TASKS.displaypurpose[0],m=exampleModel(t);m.preferred='bar';assert.ok(inspect(t,m).correct);m.scale=1;assert.ok(!inspect(t,m).correct);const v=TASKS.scaledgraphs[1],n=exampleModel(v);n.answer=8;assert.ok(!inspect(v,n).correct);});
test('trial data replay exactly, forged outcomes fail, prediction need not equal observed counts',()=>{const t=TASKS.chance[0],m=exampleModel(t);m.guess=0;m.prediction=0;m.comparison=m.counts[0]?'higher':'same';assert.ok(inspect(t,m).correct);const bad=structuredClone(m);bad.draws[0]=1-bad.draws[0];assert.ok(!validModel(t,bad));const a=d.initial(t);a.guess=10;d.act(t,a,'experiment-draw',{});d.act(t,a,'experiment-draw',{});assert.equal(a.draws.length,1);assert.ok(new Set(d.randoms(123,100,[1,1,1,1,1,1])).size===6);});
test('repeated spinner runs advance the random stream; areas, not equal observed counts, determine equal chance',()=>{const t=TASKS.fairness[1],m=exampleModel(t),old=structuredClone(m.runs[0]);d.act(t,m,'spinner-run',{});assert.notDeepEqual(m.runs[1].counts,old.counts);assert.ok(validModel(t,m));assert.ok(inspect(t,m).correct);m.sectors[0]=1;assert.ok(!inspect(t,m).correct);});
test('simulation plots unedited samples and accepts even a less-concentrated observed batch',()=>{const t=TASKS.simulation[0],m=exampleModel(t);assert.equal(m.runs.length,15);assert.ok(validModel(t,m));assert.ok(inspect(t,m).correct);m.runs[0].hits++;assert.ok(!validModel(t,m));const a=exampleModel(t);a.guarantee='yes';assert.ok(!inspect(t,a).correct);for(let s=1;s<30;s++){const a=d.initial(t);a.seed=s;for(const n of[10,100,1000])for(let i=0;i<5;i++)a.runs.push(d.simRun(s,n,a.runs.length));a.trend='usually';a.guarantee='no';assert.ok(inspect(t,a).correct);}});
test('repetition, fixed growth and equality are structural checks rather than count-only answers',()=>{let t=TASKS.repeat[0],m=exampleModel(t);m.chain[1]='○';assert.ok(!inspect(t,m).correct);t=TASKS.growing[2];m=exampleModel(t);m.heights[5]=14;assert.ok(!inspect(t,m).correct);t=TASKS.equality[1];m=exampleModel(t);m.symbol='equal';assert.ok(!inspect(t,m).correct);t=TASKS.unknown[1];m=exampleModel(t);m.box=2;assert.ok(!validModel(t,m));});
test('story equations retain the whole/parts; arithmetic coincidence is insufficient',()=>{const t=TASKS.represent[1],m=exampleModel(t);m.first=6;m.second=4;m.op='plus';m.result=10;assert.ok(inspect(t,m).correct);m.first=8;m.second=2;assert.ok(!inspect(t,m).correct);});
test('exchange preserves quantity and examples without a general reason cannot finish proof',()=>{const t=TASKS.justify[0],m=p.initial(t);p.act(t,m,'join-units',{});const before=m.tens*10+m.ones;p.act(t,m,'exchange',{});assert.equal(m.tens*10+m.ones,before);assert.equal(before,45);const q=TASKS.justify[2],a=exampleModel(q);a.chain=[];assert.ok(!inspect(q,a).correct);a.chain=[...p.PROOF];a.counterB=4;assert.ok(!inspect(q,a).correct);});
test('all current nodes plus joint work survive backup, deduplication, errors and next-day question continuation',()=>{const s=fresh();for(const id in LESSONS)s.lessons[id]=finish(id);for(const id in BRIDGES)s.daily.bridges[id]=finish(id);assert.deepEqual(completionSummary(s),{done:topicIds.length,total:topicIds.length});const record=s.lessons.simulation;record.view='task';record.index=0;const q=addQuestion(s,'为什么这轮 1000 次反而离得远？',{nodeId:LESSONS.simulation.topicId,scene:captureSession(record)},at);const out=parseBackup(JSON.stringify(backup(s)),atlas);assert.equal(continuation(out,'2026-10-25T12:00:00Z','Asia/Shanghai').questionId,q.id);resumeQuestion(out,q.id);assert.deepEqual(out.lessons.simulation.models[0].runs,record.models[0].runs);assert.deepEqual(completionSummary(validate(merge(out,s),atlas)),{done:topicIds.length,total:topicIds.length});assert.equal(dailySummary(s,atlas,at,'Asia/Shanghai').connections.length,Object.keys(BRIDGES).length);});
test('route choice does not fabricate source edges, and overview exposes only actual completed links',()=>{assert.equal(personalRelations(atlas,null,[]).length,0);const key=bridgeEdgeKey('link-equality-unknown');assert.equal(personalRelations(atlas,null,[key]).length,1);const pack={kind:'pack',id:'same-amount'};assert.equal(personalRelations(atlas,pack,[],null).length,0);});

import {visual as fractionView} from '../dist/learning/phase4/b03-view.js';
import {visual as chanceView} from '../dist/learning/phase4/b04-view.js';
test('#378 fifteen core legacy fraction, hundredths, decimal and ratio positions display actual units and operations',()=>{
 const cases=[...TASKS.amounts,...TASKS.visualeq,...TASKS.hundredths,...TASKS.decpercent,...TASKS.ratios];assert.equal(cases.length,15);
 for(const t of cases){
  const m=f.initial(t),done=f.example(t),check=()=>{const raw=JSON.stringify(m),h=fractionView(t,m);assert.equal(JSON.stringify(m),raw);assert.match(h,/data-b03-representation-record/);assert.match(h,/不是整题检查结果/);return h;};check();
  const a=(name,data={})=>{f.act(t,m,name,data);check();assert.ok(f.valid(t,m),t.prompt+' '+name);};
  if(t.type==='x-fraction'){
   m.den=done.den;f.field(t,m,'den');for(const index of done.selected)a('fraction-cell',{index});m.n=done.n;m.d=done.d;assert.ok(check().includes('实际选中 '+m.selected.length+' 份'));assert.ok(f.inspect(t,m).correct);a('fraction-cell',{index:done.selected[0]});assert.equal(f.inspect(t,m).correct,false);
  }else if(t.type==='x-fgroups'){
   done.groups.forEach((group,index)=>{a('group-select',{index:group});a('group-token',{index});});a('take-group',{index:done.take});m.answer=done.answer;assert.match(check(),/还未分组 0 颗/);assert.ok(f.inspect(t,m).correct);a('group-select',{index:(m.groups[0]+1)%t.groups});a('group-token',{index:0});assert.equal(f.inspect(t,m).correct,false);
  }else if(t.type==='x-fline'){
   assert.ok(check().includes('1/'+(m.parts*(t.end===.1?10:1))+'。'));
   m.parts=done.parts;f.field(t,m,'parts');for(let i=0;i<done.mark;i++)a('jump');m.unitDen=done.unitDen;m.n=done.n;m.d=done.d;
   assert.ok(check().includes('实际从零走了 '+m.jumps.length+' 段'));assert.ok(f.inspect(t,m).correct);a('zero');assert.match(check(),/实际从零走了 0 段/);assert.equal(f.inspect(t,m).correct,false);
  }else if(t.type==='x-fwall'){
   done.counts.forEach((n,row)=>a('wall-cell',{row,index:n-1}));m.names=[...done.names];m.equal=done.equal;assert.ok(f.inspect(t,m).correct);a('wall-cell',{row:0,index:done.counts[0]-1});assert.ok(check().includes('第1条 0 个'));assert.equal(f.inspect(t,m).correct,false);
  }else if(t.type==='x-hundredsplit'){
   assert.match(check(),/还不是百分之一/);assert.doesNotMatch(check(),/15\/100/);m.parts=10;f.field(t,m,'parts');m.den=done.den;
   while(m.count<12)a('count-hundred');m.final=done.final;assert.match(check(),/当前数到第 12 小份/);assert.ok(f.inspect(t,m).correct);m.parts=5;f.field(t,m,'parts');assert.match(check(),/还不是百分之一/);assert.doesNotMatch(check(),/15\/100/);assert.equal(f.inspect(t,m).correct,false);
  }else if(t.type==='x-decvalue'){
   m.ones=done.ones;f.field(t,m,'ones');for(const index of done.selected)a('dec-cell',{index});Object.assign(m,{decimal:done.decimal,fraction:done.fraction,percent:done.percent,digits:[...done.digits]});assert.ok(check().includes('实际涂出的 '+m.selected.length+' 个百分格'));assert.ok(f.inspect(t,m).correct);a('dec-cell',{index:done.selected[0]});assert.equal(f.inspect(t,m).correct,false);
  }else if(t.type==='x-ratio'){
   for(const row of ['a','b'])for(let j=0;j<done[row];j++)a('ratio-block',{row,delta:1});m.value=done.value;f.field(t,m,'value');m.left=done.left;m.right=done.right;
   if(t.compare){for(const value of ['table','line','bar']){a('ratio-view',{value});assert.ok(check().includes('合起来 '+t.total+' 颗'));}m.preferred=done.preferred;}
   assert.ok(f.inspect(t,m).correct);a('ratio-block',{row:'a',delta:-1});assert.equal(f.inspect(t,m).correct,false);
  }else assert.fail(t.type);
  assert.ok(f.valid(t,JSON.parse(JSON.stringify(m))));assert.equal(fractionView(t,JSON.parse(JSON.stringify(m))),fractionView(t,m));
 }
});
test('#378 four core probability positions distinguish first predictions, actual observations and manual tallies',()=>{
 const cases=[...TASKS.likelihood,...TASKS.chance];assert.equal(cases.length,4);
 for(const t of cases){
  const m=d.initial(t),check=()=>{const raw=JSON.stringify(m),h=chanceView(t,m);assert.equal(JSON.stringify(m),raw);assert.match(h,/data-b04-experiment-record/);assert.match(h,/不是整题检查结果/);return h;};
  const a=(name,data={})=>{d.act(t,m,name,data);check();assert.ok(d.valid(t,m),t.prompt+' '+name);};check();
  if(t.type==='x-likelihood'){
   a('counterexample');assert.match(check(),/不是随机抽取的试验/);
   for(let index=0;index<5;index++){a('likely-event',{index});a('likely-place',{index});}m.word='likely';assert.ok(d.inspect(t,m).correct);a('likely-place',{index:0});assert.equal(d.inspect(t,m).correct,false);
  }else{
   m.seed=314159;assert.match(check(),/还没有锁定预测/);a('experiment-draw');assert.equal(m.draws.length,0);m.guess=0;
   for(let n=1;n<=t.count;n++){
    a('experiment-draw');assert.equal(m.draws.length,n);assert.match(check(),/目前不能继续下一次试验/);
    a('experiment-draw');assert.equal(m.draws.length,n);a('experiment-tally',{index:m.draws.at(-1),delta:1});
    assert.ok(check().includes('模拟实际发生 '+n+' 次；自己的表格记录 '+n+' 次'));
   }
   m.comparison=m.counts[0]===m.prediction?'same':m.counts[0]>m.prediction?'higher':'lower';
   assert.equal(m.prediction,0);assert.match(check(),/仍需比较预测/);assert.ok(d.inspect(t,m).correct);
   const index=m.counts.findIndex(n=>n>0);a('experiment-tally',{index,delta:-1});a('experiment-tally',{index:(index+1)%t.labels.length,delta:1});assert.match(check(),/目前不能继续下一次试验/);assert.equal(d.inspect(t,m).correct,false);
  }
  assert.ok(d.valid(t,JSON.parse(JSON.stringify(m))));assert.equal(chanceView(t,JSON.parse(JSON.stringify(m))),chanceView(t,m));
 }
});
