import test from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../dist/learning/phase5/b16-model.js';
import * as FV from '../dist/learning/phase5/b16-view.js';
import * as O from '../dist/learning/phase5/b17-model.js';
import * as OV from '../dist/learning/phase5/b17-view.js';
import {TASKS} from '../dist/learning/tasks.js';
const fdp=['decimalnames:0','decimalnames:2','decimalnames:3','pctNames37:0','pctNames37:2','pctWhole37:0','pctWhole37:1','pctWhole37:2','pctWhole37:3','pctIdeas37:1','pctFraction37:0'];
const order=['fractionbench:0','fractionbench:1','fractionbench:2','beyondoneorder:0','beyondoneorder:1','beyondoneorder:2','beyondoneorder:3','simplestparts:1','fdpswitch:2','fdpswitch:4','fractionsanity:2'];
const get=k=>{const [id,i]=k.split(':');return TASKS[id][Number(i)];};
function render(R,V,t,m){const before=structuredClone(m),html=V.render(t,m);assert.deepEqual(m,before,'render must be read-only');assert.ok(R.valid(t,JSON.parse(JSON.stringify(m))));return html;}
function apply(R,t,m,a){if(a.field){m[a.field]=a.value;R.field(t,m,a.field);}else R.act(t,m,a.action,a.data);}
test('11 core FDP boards report actual selected count, not requested amount',()=>{
 assert.equal(new Set(fdp).size,11);
 for(const key of fdp){const t=get(key),src=structuredClone(t),m=F.initial(t);assert.equal(t.type,'x-fdpboard',key);
  const read=()=>{const h=render(F,FV,t,m);assert.ok(h.includes('data-b16-fdp-count="'+m.board.selected.length+'"'),key);return h;};
  read();apply(F,t,m,{action:'b16-cell',data:{index:0}});assert.equal(m.board.selected.length,1);read();
  apply(F,t,m,{action:'b16-cell',data:{index:0}});assert.equal(m.board.selected.length,0);read();
  for(const a of F.solveSteps(t)){apply(F,t,m,a);read();}
  assert.ok(F.inspect(t,m).correct,key);assert.deepEqual(t,src);
 }
});
test('11 core fraction comparison boards preserve first prediction, current placement and later order',()=>{
 assert.equal(new Set(order).size,11);
 for(const key of order){const t=get(key),src=structuredClone(t),m=O.initial(t);assert.equal(t.type,'x-fracorder',key);
  const read=()=>render(O,OV,t,m),steps=O.solveSteps(t),n=t.cards.length;
  assert.doesNotMatch(read(),/data-b17-prediction/);
  for(const a of steps.slice(0,n).reverse())apply(O,t,m,a);
  apply(O,t,m,steps[n]);assert.ok(m.board.committed,key);const first=structuredClone(m.board.first);
  let h=read();assert.match(h,/data-b17-prediction/);assert.match(h,/data-b17-current-order/);
  if(t.mismatch)apply(O,t,m,{action:'b17-align'});
  apply(O,t,m,{field:'position',value:'0'});apply(O,t,m,{action:'b17-place'});h=read();assert.match(h,/已放位置：0/);
  assert.equal(O.inspect(t,m).correct,false);
  for(const a of steps.slice(n+1)){apply(O,t,m,a);h=read();}
  assert.ok(O.inspect(t,m).correct,key);assert.deepEqual(m.board.first,first,key);assert.deepEqual(t,src);
  assert.equal((h.match(/data-b17-placement=/g)||[]).length,n,key);
  assert.equal((h.match(/data-b17-shaded=/g)||[]).length,n,key);
 }
});
