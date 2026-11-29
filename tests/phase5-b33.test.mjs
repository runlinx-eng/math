import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {LESSONS,TASKS,ROUTES,BRIDGES} from '../dist/learning/phase5/b33.js';
import {TASKS as R37} from '../dist/learning/phase5/b37.js';
import * as M from '../dist/learning/phase5/b33-model.js';import * as V from '../dist/learning/phase5/b33-view.js';
import {exampleModel,inspect as oldInspect} from '../dist/learning/tasks.js';import {LESSONS as oldLessons} from '../dist/learning/catalog.js';
const a=(t,m,name,index)=>M.act(t,m,'m33-'+name,index===undefined?{}:{index});
const f=(t,m,key,value)=>{const[k,i]=key.split('.');if(i!==undefined)m[k][+i]=String(value);else m[k]=String(value);M.field(t,m,key);};
test('16 B33 source nodes, 50 tasks and six small routes have valid examples',()=>{assert.equal(Object.keys(LESSONS).length,16);assert.equal(Object.values(TASKS).flat().length,50);assert.equal(ROUTES.length,6);assert.equal(new Set(ROUTES.map(r=>r.section)).size,3);assert.ok(ROUTES.every(r=>r.ids.length>=2&&r.ids.length<=3));for(const[id,ts]of Object.entries(TASKS))for(const t of ts){const own=M.TYPES.has(t.type),m=own?M.example(t):exampleModel(t);assert.ok((own?M.inspect(t,m):oldInspect(t,m)).correct,id+' '+t.prompt);assert.equal((own?M.inspect(t,M.initial(t)):oldInspect(t,exampleModel({...t})) ).correct,own?false:true);}});
test('each B33 joint activity follows an actual directed source edge',()=>{const edges=JSON.parse(fs.readFileSync(new URL('../vendor/os-taxonomy/data/dependencies.json',import.meta.url))).dependencies;const all={...oldLessons,...LESSONS};assert.equal(BRIDGES.length,20);for(const x of BRIDGES)assert.ok(edges.some(e=>e.prerequisiteId===all[x.from].topicId&&e.topicId===all[x.to].topicId),`${x.from} → ${x.to}`);});
test('currency parser keeps major, minor and currency notation distinct',()=>{assert.equal(M.parseMoney('£1.50','GBP'),150);assert.equal(M.parseMoney('150p','GBP','minor'),150);assert.equal(M.parseMoney('£1.50p','GBP'),null);assert.equal(M.parseMoney('$2.70','AUD'),270);assert.equal(M.parseMoney('270c','AUD','minor'),270);assert.equal(M.parseMoney('£2.70','AUD'),null);assert.equal(M.parseMoney('1.50','GBP','minor'),null);});
test('expression evaluator uses exact decimal rationals and half-up rounding to cents',()=>{assert.equal(M.evaluateFormula('=4.85+12.30+7.95').cents,2510);assert.equal(M.evaluateFormula('10-6.45').cents,355);assert.equal(M.evaluateFormula('=A1*15%',{A1:6490}).cents,974);assert.equal(M.evaluateFormula('=A1*(1-25%)',{A1:8000}).cents,6000);assert.equal(M.evaluateFormula('=A1*1.1',{A1:4500}).cents,4950);});
test('expression evaluator rejects executable code, malformed values and zero division',()=>{for(const x of ['globalThis.alert(1)','1/0','1..2','A1;alert(1)','1e8','1+','()'])assert.equal(M.evaluateFormula(x,{A1:100}),null,x);});
test('a formula must use all specified references and be recalculated after edits',()=>{const t=TASKS.moneysheet[0],m=M.initial(t);f(t,m,'estimate',17);a(t,m,'estimate');f(t,m,'formula','=16.50+0');a(t,m,'run');assert.equal(m.board.last.valid,false);f(t,m,'formula','=A1+A2-A3');a(t,m,'run');f(t,m,'answers.0','16.50');assert.equal(M.inspect(t,m).correct,true);f(t,m,'formula','=A1+A2+A3');assert.equal(M.inspect(t,m).correct,false);assert.match(V.visual(t,m),/重新计算/);assert.equal(m.board.first.formula,'=16.50+0');assert.ok(M.valid(t,m));});
test('three 50p arrangements must really be different and equal 50p',()=>{const t=TASKS.coincombo[0],m=M.initial(t);for(const counts of t.examples){counts.forEach((n,i)=>{for(let j=0;j<n;j++)a(t,m,'add',i);});a(t,m,'save');a(t,m,'clear');}f(t,m,'answers.0',50);assert.equal(M.inspect(t,m).correct,true);assert.equal(new Set(m.board.saved.map(s=>s.counts.join(','))).size,3);});
test('wrong first coin combination stays in the history after correction',()=>{const t=TASKS.pennyshop[1],m=M.initial(t);a(t,m,'add',0);a(t,m,'save');assert.equal(m.board.bad,true);a(t,m,'clear');a(t,m,'add',2);a(t,m,'add',3);a(t,m,'save');f(t,m,'answers.0',15);assert.equal(M.inspect(t,m).correct,true);assert.equal(m.board.first.build.total,50);assert.ok(M.valid(t,m));});
test('fewest Australian coins for 85 cents is four',()=>{const t=TASKS.austrans[2];assert.equal(M.fewestCoins(85,t.denoms.map(d=>d.cents)),4);const m=M.example(t);assert.equal(M.inspect(t,m).correct,true);assert.equal(m.board.saved[0].counts.reduce((x,y)=>x+y,0),4);});
test('AU two-dollar coin is smaller but has higher value than 50 cents',()=>{const cards=TASKS.auscoins[0].cards,small=cards.find(x=>x.cents===200),large=cards.find(x=>x.cents===50);assert.ok(small.size<large.size);assert.ok(small.cents>large.cents);assert.notEqual(small.group,large.group);});
test('different valid shopping selections under budget are accepted',()=>{const t=TASKS.budgetchoices[0],m=M.initial(t);a(t,m,'choose',0);a(t,m,'choose',1);assert.equal(M.inspect(t,m).correct,true);a(t,m,'clear');a(t,m,'choose',2);a(t,m,'choose',3);assert.equal(M.inspect(t,m).correct,true);assert.match(V.visual(t,m),/余下/);});
test('an unfinished budget from the earlier estimate-first version remains readable',()=>{const t=TASKS.budgetchoices[0],old={...t,estimate:true},m=M.initial(old);f(old,m,'estimate',30);a(old,m,'estimate');assert.equal(m.board.revealed,false);assert.ok(M.valid(t,m));a(t,m,'reveal');a(t,m,'choose',0);a(t,m,'choose',1);assert.ok(M.valid(t,m));assert.equal(M.inspect(t,m).correct,true);});
test('over-budget shopping cannot complete',()=>{const t={...TASKS.budgetchoices[0],budget:1000},m=M.initial(t);a(t,m,'choose',0);a(t,m,'choose',1);assert.equal(M.inspect(t,m).correct,false);assert.match(V.visual(t,m),/超过预算/);});
test('first incorrect estimate remains support after the exact calculation',()=>{const t=TASKS.moneycalc[0],m=M.initial(t);f(t,m,'estimate',1);a(t,m,'estimate');f(t,m,'formula','4.85+12.30+7.95');a(t,m,'run');f(t,m,'answers.0','25.10');assert.equal(M.inspect(t,m).correct,true);assert.equal(m.board.first.estimate,'1');assert.equal(m.board.bad,true);});
test('unit-price comparison hides comparable prices until a prediction',()=>{const t=TASKS.budgetchoices[2],m=M.initial(t);assert.doesNotMatch(V.visual(t,m),/2\.90/);a(t,m,'guess','right');a(t,m,'reveal');assert.match(V.visual(t,m),/2\.90/);a(t,m,'pick','left');f(t,m,'answers.0','3.20');assert.equal(M.inspect(t,m).correct,true);assert.equal(m.board.bad,true);assert.equal(m.board.first.guess,'right');});
test('close estimate is not treated as an exact change amount',()=>{const t=TASKS.roughmoney[2],m=M.example(t);assert.equal(M.inspect(t,m).correct,true);assert.equal(m.answers[1],'near');f(t,m,'answers.1','exact');assert.equal(M.inspect(t,m).correct,false);});
test('models allow a child to select bar, line or equation for the same length',()=>{const t=TASKS.modmoney[0];for(const style of ['bar','line','equation']){const m=M.initial(t);a(t,m,'method',style);f(t,m,'answers.0',27);assert.equal(M.inspect(t,m).correct,true);assert.equal(m.board.method,style);}});
test('GST is applied to tax-exclusive price and never automatically twice',()=>{const t=TASKS.discounts[1],m=M.example(t);assert.equal(m.board.last.result,4950);assert.equal(M.inspect(t,m).correct,true);f(t,m,'answers.2','again');assert.equal(M.inspect(t,m).correct,false);});
test('changed board cannot be forged without replayable actions',()=>{const t=TASKS.coincombo[0],m=M.initial(t);m.board.saved.push({counts:[1,0,0,0,0,0,0],total:50});assert.equal(M.valid(t,m),false);});

test('#378 eight native money and percentage positions retain actual estimates and selections without certifying them',()=>{
 const cases=['roughmoney:0','roughmoney:1','roughmoney:2','budgetchoices:0','budgetchoices:1','budgetchoices:2','budgetchoices:3','pctCalculate37:1'];
 for(const key of cases){
  const [id,index]=key.split(':'),t=(id==='pctCalculate37'?R37:TASKS)[id][Number(index)],m=M.initial(t),tag=/data-m33-operation-record/;
  assert.ok(M.TYPES.has(t.type),key);assert.doesNotMatch(V.visual(t,m),tag,key);
  for(const step of M.solveSteps(t)){
   if(step.field)f(t,m,step.field,step.value);else M.act(t,m,step.action,step.data);
   const raw=JSON.stringify(m);V.visual(t,m);assert.equal(JSON.stringify(m),raw);assert.ok(M.valid(t,m),key);
  }
  assert.ok(M.inspect(t,m).correct,key);
  const html=V.visual(t,m);assert.match(html,tag,key);assert.equal(V.visual(t,JSON.parse(JSON.stringify(m))),html,key);
  if(['x-m33-calc','x-m33-sheet'].includes(t.type)){
   assert.match(html,/显示的是计算器结果/);f(t,m,'formula','1/0');
   assert.match(V.visual(t,m),/尚未重新计算/);assert.equal(M.inspect(t,m).correct,false);
   a(t,m,'run');assert.match(V.visual(t,m),/这次没有得到计算结果/);assert.equal(M.inspect(t,m).correct,false);
  }
  if(t.type==='x-m33-cart'){a(t,m,'clear');assert.doesNotMatch(V.visual(t,m),/当前已选/);}
  if(t.type==='x-m33-sort'){a(t,m,'clear');assert.doesNotMatch(V.visual(t,m),/已放入/);}
  if(t.type==='x-m33-compare'){
   assert.match(html,/先前的猜想/);assert.match(html,/现在自己选择/);
   a(t,m,'pick',t.want==='left'?'right':'left');assert.match(V.visual(t,m),/不是检查结果/);assert.equal(M.inspect(t,m).correct,false);
  }
  assert.doesNotMatch(V.visual(t,M.initial(t)),tag,key+' fresh reset');
 }
});
