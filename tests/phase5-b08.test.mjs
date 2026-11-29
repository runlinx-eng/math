import test from'node:test';import assert from'node:assert/strict';import fs from'node:fs';
import{LESSONS,TASKS,ROUTES,BRIDGES}from'../dist/learning/phase5/b08.js';import{initial,valid,inspect,example,act,field,shifted,columns,changed}from'../dist/learning/phase5/b08-model.js';import{ticks,decimal,rounded,sfUnit,significant,chinese,roman,romanValue}from'../dist/learning/phase5/b08-math.js';
import{LESSONS as ALL,ROUTES as ALL_ROUTES}from'../dist/learning/catalog.js';import{BRIDGES as ALL_LINKS,sourceBridge}from'../dist/learning/bridges.js';import{exampleModel,inspect as inspectModel}from'../dist/learning/tasks.js';
const atlas=JSON.parse(fs.readFileSync(new URL('../dist/data/atlas.json',import.meta.url)));const plan=JSON.parse(fs.readFileSync(new URL('../docs/content-plan/catalog.json',import.meta.url)));
test('B08 covers precisely its 24 planned source nodes; routes stay short and source edges are real',()=>{assert.equal(Object.keys(LESSONS).length,24);assert.deepEqual(Object.values(LESSONS).map(l=>l.topicId).sort(),plan.batches.find(b=>b.id==='B08').topicIds.slice().sort());assert.ok(Object.keys(ALL).length>=118);assert.equal(ROUTES.length,9);assert.ok(ROUTES.every(r=>r.ids.length>=2&&r.ids.length<=3));assert.equal(new Set(ROUTES.flatMap(r=>r.ids)).size,24);for(const b of Object.values(ALL_LINKS).filter(b=>b.batch==='B08'))assert.ok(sourceBridge(b.id,atlas));assert.equal(BRIDGES.length,14);});
test('all 80 activities start incomplete and valid examples meet the actual contracts',()=>{let count=0;for(const[id,tasks]of Object.entries(TASKS))for(const[i,t]of tasks.entries()){assert.ok(valid(t,initial(t)),id+i+' initial valid');assert.equal(inspect(t,initial(t)).correct,false,id+i+' no click completion');assert.ok(valid(t,example(t)),id+i+' example valid');assert.ok(inspect(t,example(t)).correct,id+i+' example correct');assert.ok(inspectModel(t,exampleModel(t)).correct,id+i+' dispatch');count++;}assert.equal(count,80);});
test('exact decimal arithmetic rejects nonfinite input and gets ties without binary drift',()=>{assert.equal(ticks('12.95'),12950000);assert.equal(decimal(12950000), '12.95');for(const bad of ['',null,NaN,Infinity,'1e3','0.0000001','100000001'])assert.equal(ticks(bad),null);for(const[v,u,want]of [['12.95','0.1','13.0'],['3.4567','0.01','3.46'],['2.895','0.01','2.90'],['0.004982','0.01','0.00'],['950500','100000','1000000']])assert.equal(decimal(rounded(v,u).result,u.includes('.')?u.split('.')[1].length:0),want);assert.equal(rounded('3.449','0.1').result,ticks('3.4'));assert.equal(rounded('-1','1'),null);});
test('effective digits differ from decimal places and preserve magnitude and precision',()=>{assert.deepEqual(significant('0.004982',2),[4,5]);assert.equal(sfUnit('0.004982',2),'0.0001');assert.equal(sfUnit('34962',2),'1000');const t=TASKS.accuracy[1],m=example(t);m.steps[0].result='0.005';assert.equal(inspect(t,m).correct,false);m.steps[0].result='0.0050';m.sig=[0,2];assert.equal(inspect(t,m).correct,false);const z=example(TASKS.accuracy[4]);z.steps[0].result='35';assert.equal(inspect(TASKS.accuracy[4],z).correct,false);});
test('first predictions survive edits; crossing ten thousand requires an actual conserved swap',()=>{const t=TASKS.thousandstep[2],m=initial(t);m.guess='9999';act(t,m,'wide-predict');m.guess='10500';act(t,m,'wide-predict');assert.equal(m.committed,'9999');act(t,m,'wide-move',{delta:1});assert.deepEqual(m.u,[0,10,5,0,0]);assert.ok(valid(t,m));m.answer='10500';m.changed=[0,1];assert.equal(inspect(t,m).correct,false);act(t,m,'wide-swap',{kind:'up',index:1});assert.ok(inspect(t,m).correct);assert.deepEqual(changed(t),[0,1]);const r=TASKS.thousandstep[3],n=initial(r);n.guess='9500';act(r,n,'wide-predict');act(r,n,'wide-move',{delta:-1});assert.equal(n.moves.length,0);act(r,n,'wide-swap',{kind:'down',index:0});act(r,n,'wide-move',{delta:-1});assert.deepEqual(n.u,[0,9,5,0,0]);assert.ok(valid(r,n));});
test('place movement is bidirectional, exact and bounded, including the million-fold gap',()=>{assert.equal(shifted('6000',-6),6000);assert.equal(shifted('0.4',-1),40000);assert.equal(shifted('0.000001',-1),null);assert.equal(shifted('10000000',2),null);const t=TASKS.decimalscale[2],m=example(t);m.factor='1000';assert.equal(inspect(t,m).correct,false);m.factor='1000000';assert.ok(inspect(t,m).correct);});
test('scientific notation must normalize and compensate, not change the original magnitude',()=>{for(const[i,s,e]of [[0,-5,'5'],[1,4,'-4']]){const t=TASKS.standardform[i],m=example(t);assert.equal(m.shift,s);assert.equal(m.exponent,e);m.exponent=String(-Number(e));assert.equal(inspect(t,m).correct,false);}const t=TASKS.standardform[0],m=example(t);m.shift=-4;m.trace=Array.from({length:4},()=>-1);m.answer='72';m.exponent='4';assert.equal(inspect(t,m).correct,false);});
test('decimal comparison uses aligned positions; count of digits is not magnitude',()=>{const t=TASKS.decimalwords[1],m=example(t);assert.deepEqual(columns(t),[0,-1,-2,-3]);assert.equal(m.relation,'<');assert.equal(m.first,'2');m.relation='>';assert.equal(inspect(t,m).correct,false);m.relation='<';m.first='3';assert.equal(inspect(t,m).correct,false);});
test('negative depth sorting agrees with numeric order, not absolute depth',()=>{const t=TASKS.tenmillion[1],m=example(t);assert.deepEqual(m.order,[2,0,1]);m.order=[1,0,2];assert.equal(inspect(t,m).correct,false);});
test('rounding needs positioning and exact requested trailing zeros; equality in an estimate is allowed',()=>{const t=TASKS.roundtenths[2],m=example(t);m.steps[0].result='13';assert.equal(inspect(t,m).correct,false);m.steps[0].result='13.0';m.steps[0].mark=499;assert.equal(inspect(t,m).correct,false);const a=TASKS.roundtenths[3],n=example(a);assert.equal(n.estimate,'7');assert.equal(n.exact,'7');assert.equal(n.relation,'=');n.steps[0].touched=false;assert.equal(inspect(a,n).correct,false);});
test('error intervals include the lower tie and exclude upper tie; both endpoints must be tested',()=>{const t=TASKS.estbounds[2],m=example(t);assert.equal(m.low,'3.15');assert.equal(m.high,'3.25');assert.ok(inspect(t,m).correct);m.trials=[];assert.equal(inspect(t,m).correct,false);for(const v of ['3.15','3.25']){m.probe=v;act(t,m,'wide-probe');}assert.deepEqual(m.trials.map(x=>x.inside),[true,false]);assert.ok(inspect(t,m).correct);m.right='closed';assert.equal(inspect(t,m).correct,false);m.trials[1].inside=true;assert.equal(valid(t,m),false);});
test('Roman canonical combinations and Chinese myriad grouping preserve zero positions',()=>{assert.equal(roman(1999),'MCMXCIX');assert.equal(roman(2024),'MMXXIV');assert.equal(romanValue('XLIV'),44);assert.equal(roman(0),'');assert.equal(roman(4000),'');assert.equal(chinese(403072),'四十万三千零七十二');assert.equal(chinese(4302561),'四百三十万二千五百六十一');assert.equal(chinese(10000001),'');const t=TASKS.romanyears[2],m=example(t);m.roman='IIII';assert.equal(inspect(t,m).correct,false);const r=TASKS.romanyears[0],n=example(r);n.cuts=[];assert.equal(inspect(r,n).correct,false);});
test('malformed imported arrays, forged shift history and overlarge inputs cannot become evidence',()=>{for(const tasks of Object.values(TASKS))for(const t of tasks){const m=example(t);if(m.rows)m.rows[0][0]=100;if(m.trace)m.trace.push(1);if(m.steps)m.steps[0].mark=1001;if(m.trials)m.trials.push({value:'bad',inside:true});if(m.roman)m.roman+='Z';assert.equal(valid(t,m),false,t.prompt);} });
test('valid Chinese two-thousand variants are accepted without accepting a missing zero',()=>{const t=TASKS.millionwords[0],m=example(t);m.words[0]='四百三十万两千五百六十一';assert.ok(inspect(t,m).correct);const a=TASKS.sixdigits[0],n=example(a);n.words[0]='四十万三千七十二';assert.equal(inspect(a,n).correct,false);});

import {TASKS as WIDE14} from '../dist/learning/phase5/b14.js';
import {visual as wideVisual} from '../dist/learning/phase5/b08-view.js';
import {rowValue} from '../dist/learning/phase5/b08-model.js';
test('15 stage-3 place-value positions reflect real current tokens and reversible shifts, not edited answers',()=>{
 const targets=[[TASKS,'decimalscale',[0,1,2]],[TASKS,'decimalplaces',[0,1,2]],[TASKS,'decimalwords',[0,2]],[WIDE14,'shifttens',[0,1,2,3]],[WIDE14,'shiftfine',[0,1,2]]];
 let count=0;for(const [bank,id,indices] of targets)for(const i of indices){
  const t=bank[id][i],m=initial(t),key=id+':'+i;
  const render=()=>{const before=structuredClone(m),s=wideVisual(t,m);assert.deepEqual(m,before,key);return s;};
  if(t.type==='x-wideboard'){
   assert.equal(t.mode,'build');assert.match(render(),/还没有摆筹码/);
   act(t,m,'wide-add',{index:0,delta:1});assert.ok(render().includes('已摆 1 枚筹码'));
   assert.ok(render().includes('现在表示 '+decimal(rowValue(m.rows[m.active],columns(t)))));
   m.answers[0]='999';assert.match(render(),/不是检查结果/);
   act(t,m,'wide-add',{index:0,delta:-1});assert.match(render(),/还没有摆筹码/);
  }else{
   assert.equal(t.type,'x-wideshift');
   act(t,m,'wide-move',{delta:1});assert.equal(m.trace.length,0);assert.doesNotMatch(render(),/data-b8-shift-record/);
   m.guess='bad';act(t,m,'wide-predict');assert.equal(m.committed,null);m.guess='0';act(t,m,'wide-predict');
   const d=Math.sign(t.step);act(t,m,'wide-move',{delta:d});assert.equal(m.trace.length,1,key);
   assert.match(render(),/data-b8-shift-record/);assert.ok(render().includes(decimal(shifted(t.start,m.shift))));
   act(t,m,'wide-move',{delta:-d});assert.match(render(),/回到原位/);assert.equal(m.shift,0);
  }
  assert.ok(valid(t,JSON.parse(JSON.stringify(m))),key);assert.ok(inspect(t,example(t)).correct,key);count++;
 }
 assert.equal(count,15);
});

test('#378 remaining decimal comparison uses actual aligned chips and does not certify an unverified relation',()=>{
 const t=TASKS.decimalwords[1],m=initial(t),done=example(t),check=()=>{const raw=JSON.stringify(m),h=wideVisual(t,m);assert.equal(JSON.stringify(m),raw);assert.match(h,/data-b8-compare-record/);assert.match(h,/不是检查结果/);return h;};
 assert.match(check(),/第1行：0 个一/);
 for(const [i,row]of done.rows.entries()){act(t,m,'wide-active',{index:i});for(const [j,n]of row.entries())for(let k=0;k<n;k++){act(t,m,'wide-add',{index:j,delta:1});check();}}
 m.relation=done.relation;m.first=done.first;assert.ok(inspect(t,m).correct);assert.match(check(),/自己选的第一处差别：百分之一/);
 act(t,m,'wide-active',{index:0});act(t,m,'wide-add',{index:3,delta:1});assert.match(check(),/3 个千分之一/);assert.equal(inspect(t,m).correct,false);
 assert.ok(valid(t,JSON.parse(JSON.stringify(m))));assert.equal(wideVisual(t,m),wideVisual(t,JSON.parse(JSON.stringify(m))));
});
