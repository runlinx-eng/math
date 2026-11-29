import test from 'node:test';
import assert from 'node:assert/strict';
import {TASKS,LESSONS,BRIDGES} from '../dist/learning/phase5/b29.js';
import {initial,act,field,inspect,valid,example,equationMatches,solveSteps} from '../dist/learning/phase5/b29-model.js';
import {controls,visual} from '../dist/learning/phase5/b29-view.js';
import {sourceBridge} from '../dist/learning/bridges.js';
import atlas from '../dist/data/atlas.json' with {type:'json'};
const put=(t,m,k,v)=>{m[k]=String(v);field(t,m,k);},go=(t,m,a,data={})=>act(t,m,'m29-'+a,data);
test('all authored models use the actual task rules and preserve replayable records',()=>{
 for(const [id,tasks] of Object.entries(TASKS))for(const [i,t]of tasks.entries())if(t.type.startsWith('x-m29-')){const m=example(t);assert.ok(valid(t,m),id+':'+i);assert.ok(inspect(t,m).correct,id+':'+i);assert.ok(solveSteps(t).length>0);}
});
test('real source edges are oriented prerequisite to dependent',()=>{assert.equal(Object.keys(LESSONS).length,4);assert.equal(BRIDGES.length,15);for(const b of BRIDGES)assert.ok(sourceBridge(`link-${b.from}-${b.to}`,atlas),`${b.from}>${b.to}`);});
test('a length model preserves an incorrect first cut after correction',()=>{const t=TASKS.lengthstory[0],m=initial(t);put(t,m,'cut',20);go(t,m,'cut');assert.equal(m.board.first.cut,'20');assert.equal(m.board.bad,true);assert.equal(m.board.cut,20);put(t,m,'cut',18);go(t,m,'cut');put(t,m,'equation','18 + ? = 45');put(t,m,'answer',27);put(t,m,'unit','cm');assert.ok(inspect(t,m).correct);assert.equal(m.board.first.cut,'20');assert.ok(valid(t,m));});
test('unknown may stand on either side of the equal sign but numbers must represent the same relation',()=>{const t=TASKS.lengthstory[0];for(const x of ['45-18=□','□=45−18','18+?=45','45=□+18','45-□=18'])assert.ok(equationMatches(t,x),x);for(const x of ['45+18=□','45-27=□','45=18+27','45=□+□','alert(1)'])assert.equal(equationMatches(t,x),false,x);});
test('a correct arithmetic answer with a wrong model or unit is incomplete',()=>{const t=TASKS.lengthstory[2],m=example(t);put(t,m,'unit','m');assert.equal(inspect(t,m).correct,false);put(t,m,'unit','cm');put(t,m,'cut',12);go(t,m,'cut');assert.equal(inspect(t,m).correct,false);});
test('moving the slider after recording a cut cannot submit a stale construction',()=>{const t=TASKS.lengthstory[0],m=example(t);assert.ok(inspect(t,m).correct);put(t,m,'cut',19);assert.equal(inspect(t,m).correct,false);});
test('joining uses all original quantities, permits a different order and retains the unit',()=>{const t=TASKS.practicalmeasure[3],m=initial(t);for(const index of [2,0,1])go(t,m,'choose',{index});put(t,m,'answer','2.90');put(t,m,'unit','m');assert.ok(inspect(t,m).correct);go(t,m,'undo');assert.equal(inspect(t,m).correct,false);go(t,m,'choose',{index:1});put(t,m,'unit','cm');assert.equal(inspect(t,m).correct,false);});
test('a difference is not a total',()=>{const t=TASKS.measurecalc[5],m=example(t);assert.ok(inspect(t,m).correct);put(t,m,'answer','850');assert.equal(inspect(t,m).correct,false);});
test('sharing conserves total, accepts multiple rounds and refuses unequal shares',()=>{const t=TASKS.practicalmeasure[1],m=initial(t);put(t,m,'amount',2501);go(t,m,'give',{index:0});assert.equal(m.board.moves.length,0);assert.equal(m.board.first.give.amount,'2501');for(const amount of [500,125]){put(t,m,'amount',amount);for(const index of [3,1,0,2])go(t,m,'give',{index});}put(t,m,'answer','0.625');put(t,m,'unit','kg');assert.ok(inspect(t,m).correct);go(t,m,'undo');assert.equal(inspect(t,m).correct,false);assert.ok(valid(t,m));});
test('one-sided zero distance, crossing zero and a single direct jump are distinct',()=>{for(const idx of [0,1,3,4]){const t=TASKS.temperaturechange[idx],m=initial(t),distance=Math.abs(t.end-t.start);put(t,m,'jump',distance);go(t,m,'move');put(t,m,'answer',distance);put(t,m,'unit',t.unit);assert.ok(inspect(t,m).correct);put(t,m,'answer',Math.abs(Math.abs(t.end)-Math.abs(t.start)));if(t.start*t.end<0)assert.equal(inspect(t,m).correct,false);}});
test('negative ordering accepts the correct sequence and keeps first error',()=>{const t=TASKS.temperaturechange[2],m=initial(t);go(t,m,'choose',{index:1});assert.equal(m.board.bad,true);go(t,m,'undo');for(let index=0;index<5;index++)go(t,m,'choose',{index});assert.ok(inspect(t,m).correct);assert.equal(m.board.first.choice,1);});
test('clock uses 60-minute hours, keeps the start and rejects over-travel',()=>{const t=TASKS.practicalmeasure[2],m=initial(t);put(t,m,'jump',106);go(t,m,'move');assert.equal(m.board.moves.length,0);put(t,m,'jump',40);go(t,m,'move');put(t,m,'jump',65);go(t,m,'move');put(t,m,'answer','10:65');assert.equal(inspect(t,m).correct,false);put(t,m,'answer','11:05');assert.ok(inspect(t,m).correct);assert.equal(m.board.first.move,'106');});
test('clock input example does not reveal the current problem answer',()=>{const t=TASKS.practicalmeasure[2];assert.ok(!controls(t,initial(t)).includes('11:05'));});
test('tampering with saved board cannot masquerade as performed work',()=>{const t=TASKS.practicalmeasure[1],m=example(t);m.board.moves[0].amount++;assert.equal(valid(t,m),false);assert.equal(inspect(t,m).correct,false);});

test('#378 nine native measurement and temperature positions show only retained operations',()=>{
 const keys=['practicalmeasure:1','practicalmeasure:2','practicalmeasure:3','practicalmeasure:4','temperaturechange:0','temperaturechange:1','temperaturechange:2','temperaturechange:3','temperaturechange:4'];
 for(const key of keys){
  const [id,index]=key.split(':'),t=TASKS[id][Number(index)],m=initial(t),tag=/data-m29-operation-record/;
  assert.doesNotMatch(visual(t,m),tag,key);
  if(t.type==='x-m29-share'){put(t,m,'amount',t.total+1);go(t,m,'give',{index:0});}
  else if(['x-m29-clock','x-m29-interval'].includes(t.type)){put(t,m,'jump',0);go(t,m,'move');}
  else{go(t,m,'choose',{index:0});assert.match(visual(t,m),tag,key);go(t,m,'undo');}
  assert.doesNotMatch(visual(t,m),tag,key+' no retained operation');
  for(const step of solveSteps(t)){
   if(step.field)put(t,m,step.field,step.value);else act(t,m,step.action,step.data);
   const raw=JSON.stringify(m),html=visual(t,m);assert.equal(JSON.stringify(m),raw);
   const n=(m.board.moves||m.board.chosen).length;
   if(n){assert.match(html,tag,key);assert.ok(html.includes(n+' 次（不是检查结果）'),key);}
   else assert.doesNotMatch(html,tag,key);
   assert.ok(valid(t,m),key);
  }
  assert.ok(inspect(t,m).correct,key);
  assert.equal(visual(t,JSON.parse(JSON.stringify(m))),visual(t,m),key);
  go(t,m,'undo');assert.equal(inspect(t,m).correct,false,key);
  go(t,m,'clear');assert.doesNotMatch(visual(t,m),tag,key);assert.ok(valid(t,m),key);
 }
});
