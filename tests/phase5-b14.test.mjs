import test from'node:test';import assert from'node:assert/strict';import fs from'node:fs';
import{TASKS,BRIDGES,LESSONS,ROUTES}from'../dist/learning/phase5/b14.js';
import{TYPES,initial,act,field,valid,inspect,example,solveSteps,number,isPrime,factors,leaves,primeExpression,rationalEquals,runCode,codeOptions}from'../dist/learning/phase5/b14-model.js';
import{defaultModel,exampleModel,validModel,inspect as inspectTask}from'../dist/learning/tasks.js';
import{sourceBridge}from'../dist/learning/bridges.js';import{visual,controls}from'../dist/learning/phase5/b14-view.js';
const set=(t,m,k,v)=>{m[k]=String(v);field(t,m,k);},replay=(t,m,steps=solveSteps(t))=>{for(const s of steps)s.field?set(t,m,s.field,s.value):act(t,m,s.action,s.data);return m;};
test('B14 all 73 node and 62 joint tasks reject untouched work and accept replayed serializable constructions',()=>{assert.equal(Object.keys(LESSONS).length,19);assert.equal(Object.values(TASKS).flat().length,73);assert.equal(BRIDGES.length,31);for(const t of [...Object.values(TASKS).flat(),...BRIDGES.flatMap(b=>b.tasks)]){assert.ok(validModel(t,defaultModel(t)),t.prompt);assert.equal(inspectTask(t,defaultModel(t)).correct,false,t.prompt);const m=exampleModel(t);assert.ok(validModel(t,m),t.prompt);assert.ok(inspectTask(t,m).correct,t.prompt);assert.ok(validModel(t,JSON.parse(JSON.stringify(m))),t.prompt);if(TYPES.has(t.type)){const p=initial(t);for(const s of solveSteps(t)){s.field?set(t,p,s.field,s.value):act(t,p,s.action,s.data);assert.ok(valid(t,p),t.type+JSON.stringify(s));}}}});
test('B14 eight short routes and all joint work use real source edges, not route proximity',()=>{const atlas=JSON.parse(fs.readFileSync(new URL('../dist/data/atlas.json',import.meta.url)));assert.equal(ROUTES.length,8);assert.ok(ROUTES.every(r=>r.ids.length>=2&&r.ids.length<=3));for(const b of BRIDGES)assert.ok(sourceBridge('link-'+b.from+'-'+b.to,atlas),b.from+'>'+b.to);});
test('B14 tens times tens needs hundreds, not a zero-adding answer',()=>{const t=TASKS.largerfacts[0],m=example(t);m.base='2400';assert.equal(inspect(t,m).correct,false);m.base='24';assert.ok(inspect(t,m).correct);});
test('B14 area cuts retain whole edges, accept mirrored tens splits and reject stale pending cuts',()=>{const t=TASKS.longproduct[2],m=initial(t);m.cutA='5';m.cutB='3';act(t,m,'b14-cut');for(const p of m.board.parts){m.part=String(p.a*p.b);act(t,m,'b14-part');}m.answer='1035';assert.ok(inspect(t,m).correct);m.cutA='40';assert.equal(inspect(t,m).correct,false);assert.match(visual(t,m),/grid-template-columns:40fr 5fr/);assert.doesNotMatch(visual(t,m),/<b>15<\/b>/);});
test('B14 multiplying cannot skip exchanges or hide a wrong carry behind a correct total',()=>{const t=TASKS.shortproduct[0],m=initial(t);m.estimate='300';act(t,m,'b14-estimate');m.raw='42';act(t,m,'b14-mul-count');m.digit='2';act(t,m,'b14-digit');assert.equal(m.board.col,0);assert.ok(m.issue);for(let i=0;i<4;i++)act(t,m,'b14-trade');act(t,m,'b14-digit');assert.equal(m.board.carry,4);assert.equal(m.board.work[0].raw,42);m.raw='24';act(t,m,'b14-mul-count');assert.ok(m.issue);m.raw='28';act(t,m,'b14-mul-count');assert.equal(m.board.pending.raw,28);assert.ok(valid(t,m));});
test('B14 wrong first estimate survives correction and reset, and estimate need not exceed exact answer',()=>{const t=TASKS.shortproduct[1],m=initial(t);m.estimate='100';act(t,m,'b14-estimate');replay(t,m);assert.equal(m.board.firstEstimate,'100');assert.ok(inspect(t,m).correct);assert.equal(m.answer,'1170');act(t,m,'b14-reset');assert.equal(m.board.firstEstimate,'100');assert.equal(m.history[0].data.fields.estimate,'100');});
test('B14 the tens row needs a shift even with the right final product, zero positions remain',()=>{const t=TASKS.bigproduct[2],m=initial(t),steps=solveSteps(t);for(const s of steps){if(s.field==='shift'&&s.value==='1'){m.shift='0';continue;}s.field?set(t,m,s.field,s.value):act(t,m,s.action,s.data);}assert.equal(m.board.rows.length,1);assert.equal(inspect(t,m).correct,false);m.shift='1';m.rowvalue='60800';act(t,m,'b14-row');assert.ok(inspect(t,m).correct);assert.deepEqual(m.board.rows[0].digits,[0,0,0,0]);});
test('B14 division records zero quotients and brings the exact remainder down',()=>{const t=TASKS.longdivide[0],m=example(t);assert.deepEqual(m.board.steps.map(s=>s.current),[4,47,85,72]);assert.deepEqual(m.board.steps.map(s=>s.q),[0,3,6,5]);assert.equal(m.board.steps.at(-1).r,7);assert.equal(m.answer,'365 7/13');m.answer='365 12/13';assert.equal(inspect(t,m).correct,false);});
test('B14 a quotient is rejected if the stated remainder can still make another share',()=>{const t=TASKS.writtenstart[1],m=initial(t);act(t,m,'b14-bring');m.q='0';m.used='0';m.rest='9';act(t,m,'b14-div-step');assert.equal(m.board.steps.length,0);assert.ok(m.issue);m.q='1';m.used='8';m.rest='1';act(t,m,'b14-div-step');assert.equal(m.board.steps.length,1);});
test('B14 short and expanded notation both work; neither implies a best mental method',()=>{const t=TASKS.divide16[0];for(const method of['short','long']){const m=initial(t);replay(t,m,solveSteps(t).map(s=>s.field==='method'?{...s,value:method}:s));assert.ok(inspect(t,m).correct);assert.equal(m.board.method,method);}});
test('B14 inverse checking is mandatory and accepts equality reversal',()=>{const t=TASKS.shortdivide[0],m=example(t);m.check='';assert.equal(inspect(t,m).correct,false);m.check='4932=6*822';assert.ok(inspect(t,m).correct);m.check='4932=6*823';assert.equal(inspect(t,m).correct,false);});
test('B14 vehicle and full-piece contexts cannot use ordinary nearest-integer rounding',()=>{for(const [t,wrong,want]of[[TASKS.longdivide[1],5,6],[TASKS.longdivide[2],7,6]]){const m=example(t);assert.equal(m.board.containers,want);m.answer=String(wrong);assert.equal(inspect(t,m).correct,false);m.answer=String(want);act(t,m,'b14-container',{value:'1'});assert.equal(inspect(t,m).correct,false);act(t,m,'b14-container',{value:'-1'});assert.ok(inspect(t,m).correct);}});
test('B14 exact fractions and decimals differ from requested rounded precision',()=>{assert.ok(rationalEquals('365 7/13',4752,13));assert.ok(rationalEquals('731/2',731,2));assert.equal(rationalEquals('0/0',1),false);const exact=example(TASKS.divide16[2]);assert.equal(exact.answer,'0.3125');const t=TASKS.roundanswers[1],m=example(t);assert.equal(m.answer,'3.33');m.precision='1';assert.equal(inspect(t,m).correct,false);const u=TASKS.roundanswers[0],p=example(u);assert.equal(p.answer,'3.7');p.answer='3.70';assert.equal(inspect(u,p).correct,false);});
test('B14 factor search requires a complete boundary check, includes 1 and squares once',()=>{const t=TASKS.factorlab[2],m=example(t);assert.deepEqual([...m.board.selected].sort((a,b)=>a-b),[1,2,3,4,6,12]);act(t,m,'b14-select',{value:'1'});assert.equal(inspect(t,m).correct,false);assert.deepEqual(factors(36),[1,2,3,4,6,9,12,18,36]);});
test('B14 common multiples are the first positive intersections of both constructed lists',()=>{const t=TASKS.factorlab[4],m=example(t);assert.deepEqual(m.board.selected,[24,48,72]);assert.equal(m.board.lists[0].length,12);assert.equal(m.board.lists[1].length,9);act(t,m,'b14-select',{value:6});assert.equal(inspect(t,m).correct,false);});
test('B14 1 is neither, 2 is prime, odd 51 is composite and 97 is prime',()=>{for(const n of[1,2,51,97]){const t={type:'x-numbersearch',mode:'prime',ns:[n]},m=example(t);assert.ok(inspect(t,m).correct);m.answer=n===1?'prime':isPrime(n)?'composite':'prime';assert.equal(inspect(t,m).correct,false);}assert.deepEqual(Array.from({length:19},(_,i)=>i+1).filter(isPrime),[2,3,5,7,11,13,17,19]);});
test('B14 being divisible by only 2 or only 3 does not suffice for 6',()=>{for(const i of[0,1,2]){const t=TASKS.factoruse[i],m=example(t);assert.ok(inspect(t,m).correct);assert.equal(m.answer,i===0?'yes':'no');}});
test('B14 odd and even reasoning retains wrong prediction and needs the matching structure',()=>{const t=TASKS.parityrules[1],m=initial(t);m.prediction='odd';act(t,m,'b14-predict');replay(t,m);assert.equal(m.board.first,'odd');assert.ok(inspect(t,m).correct);m.reason='whole';assert.equal(inspect(t,m).correct,false);act(t,m,'b14-reset');assert.equal(m.board.first,'odd');});
test('B14 every split keeps its original product; a prime cannot split using 1',()=>{const t=TASKS.primeforest[0],m=initial(t);act(t,m,'b14-leaf',{index:0});m.left='1';m.right='360';act(t,m,'b14-split');assert.equal(m.board.nodes.length,1);assert.ok(m.issue);m.left='12';m.right='30';act(t,m,'b14-split');assert.deepEqual(leaves(m.board).map(n=>n.value),[12,30]);});
test('B14 prime factors allow arbitrary valid trees and equivalent powers, not composite leaves',()=>{assert.ok(primeExpression('2³ × 3² × 5',360));assert.ok(primeExpression('5*3^2*2^3',360));assert.equal(primeExpression('4*90',360),false);assert.equal(primeExpression('1*2*3',6),false);const t=TASKS.primeforest[0],m=example(t);m.expression='5×3²×2³';assert.ok(inspect(t,m).correct);m.expression='2×2×2×3×3×5';assert.equal(inspect(t,m).correct,false);});
test('B14 a shared prime copy can be matched only once; coprime numbers still share factor 1',()=>{const t=TASKS.primeforest[1],m=example(t),n=m.board.matches.length;assert.equal(n,3);act(t,m,'b14-match',{index:m.board.matches[0][0]});assert.equal(m.board.matches.length,n);assert.ok(m.issue);assert.equal(m.hcf,'12');assert.equal(m.lcm,'72');const c=example(TASKS.primeforest[2]);assert.equal(c.board.matches.length,0);assert.equal(c.hcf,'1');assert.equal(c.lcm,'600');});
test('B14 uniqueness comparison requires a different first split, without claiming a general proof',()=>{const t=TASKS.primeforest[3],m=example(t);assert.ok(inspect(t,m).correct);assert.equal(inspect(t,m).evidence.generalProofAssessed,false);const first=initial(t),steps=solveSteps(t),stop=steps.findIndex(s=>s.action==='b14-tree-save');replay(t,first,steps.slice(0,stop+1));replay(t,first,steps.slice(0,stop));assert.equal(inspect(t,first).correct,false);});
test('B14 two-step stories preserve operands, unit conversion and corresponding n-equation',()=>{const t=TASKS.remainders[4],m=example(t);assert.equal(m.board.groups[0].value,750);assert.equal(m.answer,'7.50');m.answer='750';assert.equal(inspect(t,m).correct,false);m.answer='7.50';m.equation='7.5=n';assert.equal(inspect(t,m).correct,false);m.equation='30/6*1.50=N';assert.ok(inspect(t,m).correct);});
test('B14 a valid alternative two-step plan can find unit price first',()=>{const t=TASKS.remainders[4],m=initial(t);act(t,m,'b14-plan-pick',{index:2});act(t,m,'b14-plan-pick',{index:1});m.operator='/';m.result='25';act(t,m,'b14-merge');act(t,m,'b14-plan-pick',{index:0});act(t,m,'b14-plan-pick',{index:1});m.operator='*';m.result='750';act(t,m,'b14-merge');m.answer='7.50';m.equation='n=30×(1.50÷6)';assert.ok(inspect(t,m).correct);});
test('B14 replacing 24 by factors conserves identities and undo retains old operations',()=>{const t=TASKS.factoruse[4],m=example(t);assert.deepEqual([...m.board.groups[0].ids].sort(),['0a','0b',1].sort());assert.equal(m.answer,'600');const length=m.history.length;act(t,m,'b14-undo');assert.equal(m.history.length,length+1);assert.equal(m.board.groups.length,2);assert.equal(inspect(t,m).correct,false);});
test('B14 nonzero square pair excludes zero-plus-100 and accepts either orientation',()=>{const t=TASKS.factoruse[3],m=initial(t);m.sideA='0';m.sideB='10';act(t,m,'b14-square');assert.equal(inspect(t,m).correct,false);m.sideA='8';m.sideB='6';act(t,m,'b14-square');assert.ok(inspect(t,m).correct);m.sideA='7';assert.equal(inspect(t,m).correct,false);});
test('B14 child rules execute different outputs; bad order or predicates cannot earn completion',()=>{const t=TASKS.factorcode[1],blocks=codeOptions(t.mode).map(x=>x[0]);assert.equal(runCode(t,[...blocks].reverse(),'zero').ok,false);const bad=runCode(t,blocks,'nonzero');assert.equal(bad.ok,false);assert.ok(!bad.output.includes(1));const good=runCode(t,blocks,'zero');assert.deepEqual(good.output,[1,2,3,4,6,8,12,24]);assert.equal(good.trace.length,24);const primes=example(TASKS.factorcode[3]).board.runs.at(-1);assert.equal(primes.trace.length,50);assert.ok(primes.output.includes(2)&&!primes.output.includes(1)&&!primes.output.includes(49));});
test('B14 spreadsheet formula must use previous cell, and only common multiples are highlighted',()=>{const t=TASKS.factorcode[2],m=example(t);assert.deepEqual(m.board.values,[6,12,18,24,30,36,42,48,54,60]);assert.deepEqual(m.board.selected,[1,3,5,7,9]);m.formula='=6+6';assert.equal(inspect(t,m).correct,false);act(t,m,'b14-sheet');assert.ok(m.issue);m.formula='=6+A1';act(t,m,'b14-sheet');for(const value of[1,3,5,7,9])act(t,m,'b14-select',{value});assert.ok(inspect(t,m).correct);});
test('B14 forged steps and malformed history cannot bypass replay',()=>{for(const t of[TASKS.shortproduct[0],TASKS.shortdivide[0],TASKS.factorlab[2],TASKS.primeforest[1],TASKS.factorcode[3]]){const m=example(t);m.history=[];assert.equal(valid(t,m),false);}const t=TASKS.shortproduct[0],m=example(t);m.history[0].data.fields.estimate={};assert.equal(valid(t,m),false);});
test('B14 numeric parser and controls escape child text; visuals never replace focused text fields',()=>{assert.equal(number('1e3'),null);assert.equal(number(''),null);const t=TASKS.primeforest[0],m=example(t);m.expression='<img src=x onerror=evil>';assert.doesNotMatch(visual(t,m),/data-xfield/);assert.match(controls(t,m),/&lt;img/);assert.doesNotMatch(controls(t,m),/<img/);});

test('15 stage-3 factor search and forest positions record only accepted operations and learner selections',()=>{
 const targets=[['factorlab',[1,2,3,4,5]],['primetest',[0,1,2]],['factoruse',[0,1,2]],['primeforest',[0,1,2,3]]];let count=0;
 for(const [id,indices] of targets)for(const i of indices){
  const t=TASKS[id][i],m=initial(t),key=id+':'+i;
  const show=()=>{const before=structuredClone(m),s=visual(t,m);assert.deepEqual(m,before,key);
   if(t.type==='x-numbersearch'){assert.match(s,/data-b14-search-record/);for(const [j,n] of t.ns.entries())assert.ok(s.includes(n+'：'+(['multiples','squares'].includes(t.mode)?'已接 '+m.board.lists[j].length+' 块':'已实际核对 '+m.board.tests[j].length+' / ')),key);}
   else{assert.match(s,/data-b14-tree-record/);for(const [j,n] of t.ns.entries())assert.ok(s.includes(n+' · 当前末端：'+leaves(m.board).filter(x=>x.root===j).map(x=>x.value).join(' × ')),key);}
   return s;
  };
  show();if(t.type==='x-numbersearch'){if(t.mode==='multiples'){m.answer='-1';act(t,m,'b14-list',{side:0});assert.equal(m.board.lists[0].length,0);}else{m.candidate='0';m.remainder='0';act(t,m,'b14-test',{side:0});assert.equal(m.board.tests[0].length,0);}show();}
  else{act(t,m,'b14-leaf',{index:0});m.left='1';m.right=String(t.ns[0]);act(t,m,'b14-split');assert.equal(m.board.nodes.length,t.ns.length);show();}
  const solved=initial(t);for(const step of solveSteps(t)){if(step.field){solved[step.field]=step.value;field(t,solved,step.field);}else act(t,solved,step.action,step.data||{});const html=visual(t,solved);assert.match(html,t.type==='x-numbersearch'?/data-b14-search-record/:/data-b14-tree-record/);}
  assert.ok(valid(t,JSON.parse(JSON.stringify(solved)))&&inspect(t,solved).correct,key);act(t,solved,'b14-reset');assert.match(visual(t,solved),t.type==='x-numbersearch'?/data-b14-search-record/:/data-b14-tree-record/);count++;
 }
 assert.equal(count,15);
});

test('#378 four parity rules distinguish initial prediction and actual join from correctness',()=>{
 for(const t of TASKS.parityrules){
  const m=initial(t);assert.doesNotMatch(visual(t,m),/data-b14-parity-record/);
  act(t,m,'b14-join');assert.equal(m.board.joined,false);
  const done=example(t);m.prediction=done.board.first==='odd'?'even':'odd';act(t,m,'b14-predict');
  assert.match(visual(t,m),/还没有把两边合起来观察/);
  act(t,m,'b14-join');const raw=JSON.stringify(m),html=visual(t,m);
  assert.equal(JSON.stringify(m),raw);assert.match(html,/不是最终检查结果/);assert.doesNotMatch(html,/还没有把两边/);
  if(t.op==='+')assert.ok(html.includes('仍落单 '+((t.a%2+t.b%2)%2)+' 颗'));
  assert.equal(inspect(t,m).correct,false);
  m.answer=done.answer;m.reason=done.reason;assert.ok(inspect(t,m).correct);assert.ok(valid(t,JSON.parse(JSON.stringify(m))));
  act(t,m,'b14-reset');assert.match(visual(t,m),/还没有把两边合起来观察/);assert.equal(inspect(t,m).correct,false);
 }
});

import {TASKS as B15_TASKS} from '../dist/learning/phase5/b15.js';
test('#378 eleven core integer product, factor and area positions expose retained calculation states and stale inputs',()=>{
 const cases=[...TASKS.bigproduct,...TASKS.factorcode,TASKS.factoruse[3],TASKS.factoruse[4],TASKS.primetest[3],B15_TASKS.decimalproduct[2]];
 assert.equal(cases.length,11);
 for(const t of cases){
  const m=initial(t),check=()=>{const raw=JSON.stringify(m),h=visual(t,m);assert.equal(JSON.stringify(m),raw);assert.match(h,/data-b14-calculation-record/);assert.match(h,/不是整题检查结果/);return h;};
  check();
  for(const step of solveSteps(t)){
   if(step.field)set(t,m,step.field,step.value);else act(t,m,step.action,step.data);
   const h=check(),b=m.board;
   if(t.type==='x-multable'){assert.ok(h.includes('已留下 '+b.rows.length+' 行'));if(b.pending)assert.match(h,/还未记入这一位/);}
   if(t.type==='x-areaproduct'&&b.cuts&&number(m.cutA)===b.cuts[0]&&number(m.cutB)===b.cuts[1])assert.ok(h.includes('已留下 '+b.values.length+' / '+b.parts.length));
  }
  assert.ok(valid(t,JSON.parse(JSON.stringify(m)))&&inspect(t,m).correct,t.prompt);
  if(t.type==='x-factorcode'){act(t,m,'b14-block-undo');assert.match(check(),/尚未重新运行/);assert.equal(inspect(t,m).correct,false);act(t,m,'b14-run');assert.match(check(),/最近一次运行未通过/);}
  if(t.type==='x-multisheet'){set(t,m,'formula','=A1+999');assert.match(check(),/表格仍是上次生成/);assert.equal(inspect(t,m).correct,false);}
  if(t.type==='x-squarepair'){set(t,m,'sideA',1);assert.match(check(),/尚未重新提交/);assert.equal(inspect(t,m).correct,false);}
  if(t.type==='x-areaproduct'){set(t,m,'cutA',1);assert.match(check(),/当前分界已修改/);assert.equal(inspect(t,m).correct,false);}
  if(t.type==='x-numbersearch'){act(t,m,'b14-select',{value:1});assert.match(check(),/每个数仍需要按质数的定义核对/);assert.equal(inspect(t,m).correct,false);}
  act(t,m,'b14-reset');check();assert.ok(valid(t,m));assert.equal(inspect(t,m).correct,false);
 }
});
