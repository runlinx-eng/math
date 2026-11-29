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

import * as FC from '../dist/learning/phase5/b18-model.js';
import * as FCV from '../dist/learning/phase5/b18-view.js';
import {TASKS as FCT} from '../dist/learning/phase5/b18.js';

test('B18 add/subtract mother template preserves source, real selected identities and original grade',()=>{
 const targets=Object.entries(FCT).flatMap(([id,tasks])=>tasks.map((t,index)=>({id,index,t}))).filter(({t})=>t.type==='x-fractioncase'&&['+','-'].includes(t.op));
 assert.equal(targets.length,21);
 for(const {id,index,t} of targets){
  const key=id+':'+index,m=FC.initial(t),source=structuredClone(t);
  const render=()=>{const before=structuredClone(m),html=FCV.visual(t,m),w=m.work.board;
   assert.deepEqual(m,before,key+' render must be read-only');assert.deepEqual(t,source,key+' source unchanged');
   if(!w.denom){assert.equal(matches(html,/data-b18-operand=/g),2,key);assert.doesNotMatch(html,/data-b18-combined/);}
   else{assert.match(html,/data-b18-selected-counts/);assert.ok(html.includes('第一个量已选 '+w.left.length+' 份'));
    assert.equal(matches(html,/data-b18-combined=/g),w.combined?1:0);
    if(w.combined){assert.equal(matches(html,/data-b18-result-piece="kept"/g)+matches(html,/data-b18-result-piece="second"/g),t.op==='+'?w.left.length+w.right.length:w.left.length-w.right.length,key);
     assert.equal(matches(html,/data-b18-result-piece="removed"/g),t.op==='-'?w.right.length:0,key);}
   }return html;};
  render();for(const s of FC.solveSteps(t)){if(s.field){if(s.field.startsWith('work.'))m.work[s.field.slice(5)]=s.value;else m[s.field]=s.value;FC.field(t,m,s.field);}else FC.act(t,m,s.action,s.data||{});render();}
  assert.ok(FC.valid(t,JSON.parse(JSON.stringify(m)))&&FC.inspect(t,m).correct,key);assert.deepEqual(m,FC.example(t),key+' original replay');
 }
});
test('B18 mixed-number source notation and non-minimal common denominator stay accepted',()=>{
 const t=FCT.unlikeparts[1],m=FC.initial(t),steps=FC.solveSteps(t);
 for(const s of steps){if(s.field){let v=s.field==='work.aform'?t.a:s.field==='work.bform'?t.b:s.value;if(s.field.startsWith('work.'))m.work[s.field.slice(5)]=v;else m[s.field]=v;FC.field(t,m,s.field);}else FC.act(t,m,s.action,s.data||{});if(s.action==='b18-start')assert.match(FCV.controls(t,m),/分数或带分数/);}
 assert.ok(FC.inspect(t,m).correct&&FC.valid(t,m));assert.match(FCV.visual(t,m),/data-b18-combined="subtract"/);
 const plus=FCT.unlikeparts[0],p=FC.initial(plus);for(const s of FC.solveSteps(plus)){if(s.action==='b18-op-common'){p.work.denom='24';FC.act(plus,p,s.action);break;}if(s.field){if(s.field.startsWith('work.'))p.work[s.field.slice(5)]=s.value;else p[s.field]=s.value;FC.field(plus,p,s.field);}else FC.act(plus,p,s.action,s.data||{});}
 assert.equal(p.work.board.denom,24);assert.match(FCV.visual(plus,p),/每小份是 1\/24/);assert.doesNotMatch(FCV.visual(plus,p),/data-b18-combined/);
 for(const [row,count]of [['left',16],['right',30]])for(let i=count-1;i>=0;i--)FC.act(plus,p,'b18-op-shade',{row,index:i});
 FC.act(plus,p,'b18-op-combine');p.work.answer='23/12';p.work.reason='same-parts';p.simple='23/12';p.inside='yes';assert.ok(FC.valid(plus,p)&&FC.inspect(plus,p).correct);
 assert.equal(matches(FCV.visual(plus,p),/data-b18-result-piece="second"/g),30);
});

test('B18 product and quotient mother templates follow live selections and fitted groups on all 16 B18 native sources',()=>{
 const targets=Object.entries(FCT).flatMap(([id,tasks])=>tasks.map((t,index)=>({id,index,t}))).filter(({t})=>t.type==='x-fractioncase'&&['*','/'].includes(t.op));
 assert.deepEqual(targets.filter(({t})=>t.op==='*').map(({id,index})=>id+':'+index),['fractionarea:0','fractionarea:1','fractionarea:2','productfractions:0','productfractions:1','productfractions:2','fractionrecipe:0','fractionrecipe:1','fractionrecipe:2']);
 assert.deepEqual(targets.filter(({t})=>t.op==='/').map(({id,index})=>id+':'+index),['countsmallgroups:0','countsmallgroups:1','countsmallgroups:2','fractiondividewords:1','fractionquotient:0','fractionquotient:1','fractionquotient:2']);
 for(const {id,index,t} of targets){
  const key=id+':'+index,m=FC.initial(t),source=structuredClone(t);
  const render=()=>{const before=structuredClone(m),html=FCV.visual(t,m),w=m.work.board;
   assert.deepEqual(m,before,key+' render read only');assert.deepEqual(t,source,key+' source unchanged');
   if(t.op==='*'){
    assert.equal(matches(html,/data-b18-area-selection/g),w.forms?1:0,key);
    if(w.forms){assert.ok(html.includes('data-columns="'+w.columns.length+'" data-rows="'+w.rows.length+'"'),key);
     assert.equal(matches(html,/background:#c98d55/g),w.columns.length*w.rows.length,key);}
   }else{
    assert.equal(matches(html,/data-b18-quotient-selection/g),w.denom?1:0,key);
    assert.equal(matches(html,/data-b18-quotient-packed/g),w.fits||w.rest?1:0,key);
    assert.equal(matches(html,/data-b18-quotient-remainder/g),w.rest?1:0,key);
    if(w.denom){assert.ok(html.includes('原来的量已选 '+w.left.length+' 份，每组的量已选 '+w.right.length+' 份'),key);
     if(w.fits||w.rest){assert.ok(html.includes('已装 '+w.fits*w.right.length+' 小份，尚余 '+(w.left.length-w.fits*w.right.length)+' 小份'),key);}
    }
   }return html;};
  const act=(action,data={})=>{FC.act(t,m,action,data);render();};
  render();
  for(const s of FC.solveSteps(t)){
   if(s.field){if(s.field.startsWith('work.'))m.work[s.field.slice(5)]=s.value;else m[s.field]=s.value;FC.field(t,m,s.field);render();}
   else act(s.action,s.data||{});
  }
  assert.ok(FC.inspect(t,m).correct&&FC.valid(t,JSON.parse(JSON.stringify(m))),key);
  assert.deepEqual(m,FC.example(t),key+' original example remains unchanged');
  if(t.op==='*'){
   const i=m.work.board.columns[0];act('b18-op-column',{index:i});assert.equal(FC.inspect(t,m).correct,false,key);act('b18-op-column',{index:i});assert.ok(FC.inspect(t,m).correct,key);
  }else{
   const i=m.work.board.left[0];act('b18-op-shade',{row:'left',index:i});assert.equal(m.work.board.fits,0,key);assert.equal(m.work.board.rest,false,key);
   act('b18-op-fit');assert.equal(m.work.board.fits,0,key);assert.ok(m.issue,key);
   assert.equal(FC.inspect(t,m).correct,false,key);
  }
  act('b18-reset');assert.doesNotMatch(render(),/data-b18-area-selection|data-b18-quotient-(selection|packed|remainder)/);
  assert.ok(FC.valid(t,JSON.parse(JSON.stringify(m))),key+' reset retains valid history');
 }
});
