import test from'node:test';import assert from'node:assert/strict';import fs from'node:fs';
import{LESSONS,ROUTES,topicIds}from'../dist/learning/catalog.js';import{TASKS,defaultModel,exampleModel,validModel,inspect}from'../dist/learning/tasks.js';
import{BRIDGES,sourceBridge}from'../dist/learning/bridges.js';import{freshLesson,submitLesson,lessonSummary}from'../dist/learning/state.js';import{fresh,backup,parseBackup,completionSummary}from'../dist/exploration-core.js';import{addQuestion,captureSession,resumeQuestion}from'../dist/learning/daily.js';import*as b from'../dist/learning/phase5/b07-model.js';
const atlas=JSON.parse(fs.readFileSync(new URL('../dist/data/atlas.json',import.meta.url))),plan=JSON.parse(fs.readFileSync(new URL('../docs/content-plan/catalog.json',import.meta.url))),ids=Object.keys(LESSONS).filter(id=>LESSONS[id].batch==='B07');
test('B07 delivers the exact 21 planned nodes and 11 real source edges',()=>{assert.equal(ids.length,21);assert.deepEqual(ids.map(id=>LESSONS[id].topicId).sort(),[...plan.batches.find(b=>b.id==='B07').topicIds].sort());assert.ok(topicIds.length>=94);assert.equal(new Set(topicIds).size,topicIds.length);assert.equal(ids.flatMap(id=>TASKS[id]).length,71);assert.equal(ROUTES.filter(r=>r.ids.some(id=>ids.includes(id))).length,7);const links=Object.values(BRIDGES).filter(b=>b.batch==='B07');assert.equal(links.length,11);links.forEach(l=>assert.ok(sourceBridge(l.id,atlas)));});
test('all new nodes and links begin incomplete, have valid examples and can retain completion',()=>{for(const id of[...ids,...Object.keys(BRIDGES).filter(id=>BRIDGES[id].batch==='B07')]){const tasks=BRIDGES[id]?.tasks||TASKS[id],a=freshLesson(id);a.view='task';for(const[i,t]of tasks.entries()){assert.ok(validModel(t,defaultModel(t)),id+':'+i);assert.ok(!inspect(t,defaultModel(t)).correct,id+':'+i);a.index=i;a.models[i]=exampleModel(t);assert.ok(validModel(t,a.models[i]),id+':'+i);assert.ok(submitLesson(a).correct,id+':'+i);}assert.ok(lessonSummary(a).completed,id);}});
test('every exchange preserves value; insufficient and excessive exchanges do nothing',()=>{for(const u of[[0,0,10,0],[0,10,0,0],[10,0,0,0],[0,0,0,1],[3,14,2,0]])for(const k of['up1','down1','up10','down10','up100','down100']){const v=[...u],n=b.total(v);b.swap(v,k);assert.equal(b.total(v),n);assert.ok(v.every(n=>n>=0));}const u=[0,0,9,0];assert.equal(b.swap(u,'up1'),false);assert.deepEqual(u,[0,0,9,0]);});
test('the swap path and final composition are required, not only the numeric answer',()=>{const t=TASKS.tenexchange[0],m=b.example(t);m.history=[];assert.ok(!b.inspect(t,m).correct);m.history=['down1','up1'];assert.ok(!b.inspect(t,m).correct);m.history=['up1','down1'];assert.ok(b.inspect(t,m).correct);m.u=[0,1,0,0];assert.ok(!b.inspect(t,m).correct);});
test('renaming needs distinct decompositions and independent reconstructions for two forms',()=>{const t=TASKS.rename[1],m=b.example(t);m.saved=[m.saved[0],m.saved[0],m.saved[0]];assert.ok(!b.inspect(t,m).correct);const q=TASKS.faces120[1],v=b.example(q);assert.ok(b.inspect(q,v).correct);v.saved[0].u=[1,1,2,0];assert.ok(!b.inspect(q,v).correct);const a=b.initial(q);a.u=[0,11,2,0];b.act(q,a,'pv-save');b.act(q,a,'pv-form',{form:'blocks'});assert.deepEqual(a.u,[0,0,0,0]);assert.equal(a.saved.length,1);});
test('digit values and zeros are structural, not face values or concatenated words',()=>{const t=TASKS.threeplaces[2],m=b.example(t);m.parts=[7,0,6];assert.ok(!b.inspect(t,m).correct);m.parts=[700,0,6];m.answer=76;assert.ok(!b.inspect(t,m).correct);m.answer=706;assert.ok(b.inspect(t,m).correct);for(const[n,s]of[[10,'十'],[57,'五十七'],[108,'一百零八'],[115,'一百一十五'],[306,'三百零六'],[340,'三百四十'],[1000,'一千']])assert.equal(b.chinese(n),s);});
test('prediction is immutable and quantity changes must preserve accounting even across hundreds',()=>{const t=TASKS.shift100[5],m=b.initial(t);m.guess=390;b.act(t,m,'pv-predict');m.guess=290;b.act(t,m,'pv-predict');assert.equal(m.committed,390);b.act(t,m,'pv-move',{delta:-10});assert.equal(b.total(m.u),300);b.act(t,m,'pv-swap',{kind:'down10'});b.act(t,m,'pv-move',{delta:-10});m.answer=290;m.changed='ht';assert.ok(b.valid(t,m));assert.ok(b.inspect(t,m).correct);m.changed='t';assert.ok(!b.inspect(t,m).correct);m.u[2]=1;assert.ok(!b.valid(t,m));});
test('an incorrect move can be corrected without erasing its trace',()=>{const t=TASKS.shift10[0],m=b.initial(t);m.guess=66;b.act(t,m,'pv-predict');for(const delta of[-10,10,10])b.act(t,m,'pv-move',{delta});m.answer=66;m.changed='t';assert.ok(b.inspect(t,m).correct);assert.deepEqual(m.moves,[-10,10,10]);});
test('comparison includes highest differing place, ties, > < = and actual quantities',()=>{for(const t of TASKS.compare1000.filter(t=>t.type==='x-pvcompare')){const m=b.example(t);assert.ok(b.inspect(t,m).correct);m.first='wrong';assert.ok(!b.inspect(t,m).correct);}const t=TASKS.compare100[0],m=b.example(t);m.a=[0,0,0,0];assert.ok(!b.inspect(t,m).correct);});
test('numeric ordering and proportional positions must both agree',()=>{const t=TASKS.faces120[2],m=b.example(t);m.positions=[0,1,2,3];assert.ok(!b.inspect(t,m).correct);m.positions=[...t.values];m.order=[1,2,3,0];assert.ok(!b.inspect(t,m).correct);});
test('approximate positions respect the stated nearer benchmark and side of halfway',()=>{let t=TASKS.faces100[0],m=b.example(t);m.mark=45;assert.ok(!b.inspect(t,m).correct);m.mark=49;assert.ok(b.inspect(t,m).correct);t=TASKS.faces1000[0];m=b.example(t);m.mark=350;assert.ok(!b.inspect(t,m).correct);m.mark=346;assert.ok(b.inspect(t,m).correct);});
test('estimation preserves an inaccurate first guess, requires one marking per object and exact recount',()=>{const t=TASKS.faces100[2],m=b.example(t);m.committed=20;assert.ok(b.inspect(t,m).correct);m.taps[1]=0;assert.ok(!b.valid(t,m));m.taps=Array.from({length:t.n},(_,i)=>i);m.answer=20;assert.ok(!b.inspect(t,m).correct);});
test('pairing cannot reuse objects; zero is even and the two equal groups must sum to the total',()=>{const t=TASKS.parity[1],m=b.example(t);m.b=3;assert.ok(!b.inspect(t,m).correct);m.b=4;m.counts[2]=5;assert.ok(!b.inspect(t,m).correct);const z=b.example(TASKS.parity[2]);assert.ok(b.inspect(TASKS.parity[2],z).correct);z.kind='odd';assert.ok(!b.inspect(TASKS.parity[2],z).correct);});
test('how many complete tens differs from the tens digit; simulated money keeps its unit',()=>{const t=TASKS.problems1000[0],m=b.example(t);m.packs=3;assert.ok(!b.inspect(t,m).correct);m.packs=23;assert.ok(b.inspect(t,m).correct);const q=TASKS.problems1000[1],a=b.example(q);a.parts=[4,0,7];assert.ok(!b.inspect(q,a).correct);});
test('partial exchanges, saved forms and original question survive backup and displaced drafts',()=>{const s=fresh(),id='rename',a=freshLesson(id);a.view='task';a.index=1;a.models[1]=b.initial(TASKS[id][1]);b.act(TASKS[id][1],a.models[1],'pv-save');b.act(TASKS[id][1],a.models[1],'pv-swap',{kind:'down1'});s.lessons[id]=a;const q=addQuestion(s,'散颗多了，为什么总数没变？',{nodeId:LESSONS[id].topicId,scene:captureSession(a)});const copy=parseBackup(JSON.stringify(backup(s)),atlas);b.act(TASKS[id][1],copy.lessons[id].models[1],'pv-swap',{kind:'down1'});resumeQuestion(copy,q.id);assert.deepEqual(copy.lessons[id].models,a.models);assert.deepEqual(completionSummary(copy),{done:0,total:topicIds.length});assert.equal(copy.daily.questions[0].events.at(-1).displaced.record.models[1].u[1],3);});

import {visual as pairVisual} from '../dist/learning/phase5/b07-view.js';
test('#378 six stage-3 pairing positions expose actual pairs, remaining beads and undo, including zero',()=>{
 for(const [id,indices] of [['parity',[0,1,2,3]],['evenhalves',[0,2]]])for(const i of indices){
  const t=TASKS[id][i],m=b.initial(t),key=id+':'+i;
  assert.equal(t.type,'x-pvpair',key);
  const check=()=>{const raw=JSON.stringify(m),html=pairVisual(t,m);assert.equal(JSON.stringify(m),raw,key);assert.match(html,/data-b7-pair-record/);assert.ok(html.includes('当前已配 '+m.pairs.length+' 对，尚未配 '+(t.n-m.pairs.length*2)+' 颗'),key);return html;};
  check();
  if(t.n){b.act(t,m,'pv-pair',{index:0});assert.match(check(),/已选珠子 1/);b.act(t,m,'pv-pair',{index:0});assert.doesNotMatch(check(),/已选珠子/);}
  for(let j=0;j+1<t.n;j+=2){b.act(t,m,'pv-pair',{index:j});b.act(t,m,'pv-pair',{index:j+1});check();}
  const solved=b.example(t);for(const k of ['pairsCount','leftover','kind','a','b','counts'])m[k]=structuredClone(solved[k]);
  assert.ok(b.inspect(t,m).correct,key);
  if(m.pairs.length){b.act(t,m,'pv-unpair',{index:0});check();assert.equal(b.inspect(t,m).correct,false);b.act(t,m,'pv-pair',{index:0});b.act(t,m,'pv-pair',{index:1});check();}
  assert.ok(b.valid(t,JSON.parse(JSON.stringify(m))),key);assert.ok(b.inspect(t,m).correct,key);
 }
});

import {controls as pairControlsView} from '../dist/learning/phase5/b07-view.js';
import {PRACTICE as PAIR_PRACTICE} from '../dist/learning/tasks.js';
test('#378 pair-count risk: staged evidence fields follow actual retained pairs across native, practice and bridges',()=>{
 const sources=[...Object.values(TASKS).flat(),...Object.values(PAIR_PRACTICE),...Object.values(BRIDGES).flatMap(x=>x.tasks)];
 const cases=sources.filter(t=>t.type==='x-pvpair'&&t.equation);assert.ok(cases.length>=3);
 const fields=h=>[...h.matchAll(/data-xfield="([^"]+)"/g)].map(x=>x[1]);
 for(const t of cases){
  const m=b.initial(t),check=()=>{const raw=JSON.stringify(m),h=pairControlsView(t,m);assert.equal(JSON.stringify(m),raw);const f=fields(h);assert.equal(f.filter(k=>k.startsWith('counts.')).length,m.pairs.length);assert.equal(f.includes('a'),m.pairs.length===Math.floor(t.n/2));return f;};
  assert.equal(check().length,t.n===0?5:0);assert.equal(b.inspect(t,m).correct,false);
  for(let j=0;j+1<t.n;j+=2){b.act(t,m,'pv-pair',{index:j});b.act(t,m,'pv-pair',{index:j+1});assert.ok(check().includes('counts.'+(j/2)));m.counts[j/2]=j+2;}
  assert.equal(check().length,Math.floor(t.n/2)+5);
  const done=b.example(t);for(const k of ['pairsCount','leftover','kind','a','b'])m[k]=done[k];
  assert.ok(b.inspect(t,m).correct);
  if(t.n){const last=m.counts.at(-1);b.act(t,m,'pv-unpair',{index:0});assert.equal(check().includes('a'),false);assert.equal(m.counts.at(-1),last);assert.equal(b.inspect(t,m).correct,false);b.act(t,m,'pv-pair',{index:0});b.act(t,m,'pv-pair',{index:1});assert.equal(check().length,t.n/2+5);assert.ok(b.inspect(t,m).correct);}
  assert.ok(b.valid(t,JSON.parse(JSON.stringify(m))));assert.deepEqual(fields(pairControlsView(t,JSON.parse(JSON.stringify(m)))),check());
 }
});
