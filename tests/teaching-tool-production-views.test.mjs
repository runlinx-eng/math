import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../dist/learning/phase5/b22-model.js';
import * as PV from '../dist/learning/phase5/b22-view.js';
import {TASKS as PT} from '../dist/learning/phase5/b22.js';
import * as R from '../dist/learning/phase5/b37-model.js';
import * as RV from '../dist/learning/phase5/b37-view.js';
import {TASKS as RT} from '../dist/learning/phase5/b37.js';
import * as F from '../dist/learning/phase5/b17-model.js';
import * as FV from '../dist/learning/phase5/b17-view.js';
import {TASKS as FT} from '../dist/learning/phase5/b17.js';
import * as A from '../dist/learning/phase5/b16-model.js';
import * as AV from '../dist/learning/phase5/b16-view.js';
import {TASKS as AT} from '../dist/learning/phase5/b16.js';
import * as G from '../dist/learning/phase5/b27-model.js';
import * as GV from '../dist/learning/phase5/b27-view.js';
import {TASKS as GT} from '../dist/learning/phase5/b27.js';

const matches=(html,pattern)=>(html.match(pattern)||[]).length;
test('B22 real bag composition, prediction, independent draws and ordering without early probability answers',()=>{
 const t=PT.chanceorder[1],m=P.initial(t,246810),before=structuredClone(m),start=PV.render(t,m);
 assert.equal(matches(start,/data-bag-color="red"/g),9);
 assert.equal(matches(start,/data-bag-color="other"/g),7);
 assert.doesNotMatch(start,/data-x="p22-put"|b22-numberline|3\/4大于6\/12/);
 assert.match(start,/data-x="p22-start"/);
 assert.deepEqual(m,before);
 m.guess='b';P.act(t,m,'p22-start');
 P.act(t,m,'p22-sample',{index:0});
 assert.match(PV.visual(t,m),/已抽 50 次，红珠 \d+ 次/);
 assert.doesNotMatch(PV.controls(t,m),/data-x="p22-put"/);
 const first=structuredClone(m.board.drawA);
 P.act(t,m,'p22-sample',{index:1});
 assert.match(PV.controls(t,m),/data-x="p22-put"/);
 P.act(t,m,'p22-sample',{index:0});
 assert.deepEqual(m.board.drawA,first);
 assert.ok(P.valid(t,JSON.parse(JSON.stringify(m))));
 assert.ok(P.inspect(t,P.example(t)).correct);
 assert.match(PV.controls(PT.chanceorder[0],P.initial(PT.chanceorder[0],1)),/data-x="p22-put"/);
});
test('B37 equal-piece counts follow original assignments for the three real ratio candidates',()=>{
 for(const t of [RT.ratioShare37[0],RT.ratioShare37[1],RT.ratioDivide37[0]]){
  const m=R.initial(t,123),n=t.parts.reduce((a,b)=>a+b,0);
  const first=RV.visual(t,m);
  assert.equal(matches(first,/data-x="r37-slot"/g),n);
  assert.ok(first.includes('待分配 '+n+' 份'));
  const before=structuredClone(m);RV.render(t,m);assert.deepEqual(m,before);
  R.act(t,m,'r37-person',{index:0});R.act(t,m,'r37-slot',{index:0});
  assert.match(RV.visual(t,m),/已分配 1 份/);
  assert.match(RV.visual(t,m),/已分 1 份/);
  R.act(t,m,'r37-slot',{index:0});assert.match(RV.visual(t,m),/已分配 0 份/);
  assert.ok(R.valid(t,JSON.parse(JSON.stringify(m))));
  assert.ok(R.inspect(t,R.example(t)).correct);
 }
});
test('B17 equivalent fraction keeps shared quantity color without replacing saved-name contract',()=>{
 const t=FT.recutnames[2],m=F.initial(t,1),before=structuredClone(m),html=FV.visual(t,m);
 assert.equal(matches(html,/background:#c98550/g),2);
 assert.doesNotMatch(html,/已留下的名字/);
 assert.deepEqual(m,before);
 const solved=F.example(t);
 assert.ok(F.inspect(t,solved).correct);
 assert.match(FV.visual(t,solved),/已留下的名字/);
 assert.equal(solved.board.saved.length,2);
});
test('B16 repeated unit steps keep original action hooks and show whole boundary on the actual axis',()=>{
 const t=AT.unitcopies[1],m=A.initial(t,1),before=structuredClone(m);
 const html=AV.visual(t,m);
 assert.match(html,/stroke-dasharray="4 5"/);
 assert.match(AV.controls(t,m),/data-x="b16-walk"/);
 assert.deepEqual(m,before);
 assert.ok(A.inspect(t,A.example(t)).correct);
});
test('B27 actual net allows unfolding halfway and disables invalid piece edits without changing stored topology',()=>{
 const t=GT.foldprism[1],m=G.initial(t,1);
 for(let i=0;i<3;i++)G.act(t,m,'g27-piece',{index:i});
 G.act(t,m,'g27-predict',{index:'no'});
 assert.match(GV.controls(t,m),/已连接 4 片纸 · 折合 0%/);
 m.foldPosition='50';G.field(t,m,'foldPosition');
 const before=structuredClone(m),half=GV.controls(t,m);
 assert.match(half,/已连接 4 片纸 · 折合 50%/);
 assert.equal(matches(half,/data-x="g27-piece"[^>]* disabled/g),4);
 assert.match(half,/data-x="g27-unfold"/);
 assert.match(half,/data-x="g27-fold"/);
 assert.deepEqual(m,before);
 G.act(t,m,'g27-unfold');assert.equal(m.board.fold,0);
 assert.equal(matches(GV.controls(t,m),/data-x="g27-piece"[^>]* disabled/g),0);
 assert.ok(G.valid(t,JSON.parse(JSON.stringify(m))));
 assert.ok(G.inspect(t,G.example(t)).correct);
});
