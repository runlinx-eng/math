import test from'node:test';import assert from'node:assert/strict';import fs from'node:fs';
import{LESSONS,TASKS,ROUTES,BRIDGES}from'../dist/learning/phase5/b17.js';
import{TYPES,initial,act,field,valid,inspect,example,solveSteps,frac,cmp,gcd,operation}from'../dist/learning/phase5/b17-model.js';
import{visual,controls}from'../dist/learning/phase5/b17-view.js';
import{exampleModel,defaultModel,validModel,inspect as inspectTask}from'../dist/learning/tasks.js';
import{sourceBridge}from'../dist/learning/bridges.js';
import{ROUTES as ALL_ROUTES,ROUTE_SECTIONS}from'../dist/learning/catalog.js';
const replay=(t,m=initial(t),steps=solveSteps(t))=>{for(const s of steps)if(s.field){m[s.field]=s.value;field(t,m,s.field);}else act(t,m,s.action,s.data);return m;},a=(t,m,n,d={})=>act(t,m,'b17-'+n,d);
test('B17 exactly 22 planned source nodes, 98 tasks and 44 real links have runnable persisted constructions',()=>{assert.equal(Object.keys(LESSONS).length,22);assert.equal(Object.values(TASKS).flat().length,98);assert.equal(ROUTES.length,9);assert.equal(BRIDGES.length,44);const plan=JSON.parse(fs.readFileSync('docs/content-plan/catalog.json')),ids=plan.batches.find(b=>b.id==='B17').topicIds;assert.deepEqual(Object.values(LESSONS).map(x=>x.topicId).sort(),[...ids].sort());const atlas=JSON.parse(fs.readFileSync('dist/data/atlas.json'));for(const b of BRIDGES)assert.ok(sourceBridge('link-'+b.from+'-'+b.to,atlas));for(const t of[...Object.values(TASKS).flat(),...BRIDGES.flatMap(b=>b.tasks)]){assert.ok(validModel(t,defaultModel(t)));assert.equal(inspectTask(t,defaultModel(t)).correct,false,t.prompt);const m=exampleModel(t);assert.ok(validModel(t,m),t.prompt);assert.ok(inspectTask(t,m).correct,t.prompt);assert.ok(validModel(t,JSON.parse(JSON.stringify(m))));if(TYPES.has(t.type)){assert.ok(visual(t,m));assert.equal(typeof controls(t,m),'string');}}});
test('B17 exact fraction and percent values reject malformed and approximate values',()=>{assert.deepEqual(frac('30%'),[3,10]);assert.deepEqual(frac('0.35'),[7,20]);assert.equal(cmp('1/3','0.33333333'),1);assert.equal(cmp('2 1/2','5/2'),0);for(const s of['bad%','1/0','0/0','NaN','Infinity','1e3'])assert.equal(frac(s),null);});
test('B17 first ordering prediction persists through successful correction and reset',()=>{const t=TASKS.unitorder[0],m=initial(t);for(const index of[1,2,3,0])a(t,m,'card',{index});a(t,m,'predict');replay(t,m,solveSteps(t).filter(s=>!['b17-card','b17-predict'].includes(s.action)));assert.ok(inspect(t,m).correct);assert.deepEqual(m.board.first,[1,2,3,0]);a(t,m,'reset');assert.deepEqual(m.board.first,[1,2,3,0]);assert.ok(valid(t,m));});
test('B17 same-whole alignment and constructed quantities are required before ranking is sufficient',()=>{const t=TASKS.samepartcompare[2],m=example(t);a(t,m,'shade',{row:0,index:0});assert.equal(inspect(t,m).correct,false);assert.match(visual(t,initial(t)),/先猜/);const n=initial(t);replay(t,n,solveSteps(t).filter(s=>s.action!=='b17-align'));assert.equal(inspect(t,n).correct,false);});
test('B17 exact placement permits thirds but rejects replacing them with finite decimal approximations',()=>{const t=TASKS.fdpswitch[2],m=example(t);a(t,m,'select',{index:1});m.position='0.333333';a(t,m,'place');assert.equal(inspect(t,m).correct,false);m.position='1/3';a(t,m,'place');assert.ok(inspect(t,m).correct);});
test('B17 common denominator must repartition every original and alternative multiples remain valid',()=>{const t=TASKS.fractionbench[0],m=example(t);assert.equal(m.board.common,24);m.denom='7';a(t,m,'common');assert.match(m.issue,/整齐/);assert.equal(inspect(t,m).correct,false);m.denom='48';a(t,m,'common');for(const[i,s]of['18/48','20/48'].entries()){a(t,m,'select',{index:i});m.fraction=s;a(t,m,'rename');}assert.ok(inspect(t,m).correct);});
test('B17 complement and benchmark reasoning retain per-fraction values',()=>{const t=TASKS.beyondoneorder[0],m=example(t);assert.equal(m.board.gaps[3],'1/12');const u=TASKS.fractionbench[2],v=example(u);assert.deepEqual(v.board.benchmarks,{'0':'>','1':'<'});});
test('B17 equal cards may be ordered either way',()=>{const t={type:'x-fracorder',cards:['3/4','0.75'],max:1},m=example(t);a(t,m,'order',{index:0});a(t,m,'order',{index:1});a(t,m,'order',{index:1});a(t,m,'order',{index:0});assert.ok(inspect(t,m).correct);});
test('B17 repeated common-factor division is valid, stopping at 9/12 is unfinished',()=>{const t=TASKS.simplestparts[0],m=initial(t);m.factor='2';a(t,m,'merge');assert.equal(m.board.n,9);assert.equal(m.board.d,12);m.fraction='9/12';a(t,m,'remember');m.reason='recut';m.hcf='6';assert.equal(inspect(t,m).correct,false);m.factor='3';a(t,m,'merge');m.fraction='3/4';a(t,m,'remember');assert.ok(inspect(t,m).correct);assert.ok(valid(t,m));});
test('B17 invalid merge cannot change the quantity, and split then merge is reversible',()=>{const t=TASKS.recutnames[0],m=initial(t);m.factor='2';a(t,m,'merge');assert.deepEqual([m.board.n,m.board.d],[1,3]);assert.ok(m.issue);a(t,m,'split');assert.deepEqual([m.board.n,m.board.d],[2,6]);a(t,m,'merge');assert.deepEqual([m.board.n,m.board.d],[1,3]);});
test('B17 equivalent families need genuinely different names and original quantity stays fixed',()=>{const t=TASKS.samenames[1],m=example(t);assert.equal(m.board.saved.length,3);const n=m.board.saved.length;a(t,m,'remember');assert.equal(m.board.saved.length,n);for(const [a,b] of m.board.saved)assert.equal(a*5,b*3);});
test('B17 additive move is not equivalence but the whole-fraction exception stays true',()=>{const t={type:'x-fracrename',n:1,d:1,targets:[[2,2]],testAdd:true},m=example(t);assert.equal(m.relation,'same');assert.ok(inspect(t,m).correct);const u=TASKS.samenames[0],v=example(u);v.relation='same';assert.equal(inspect(u,v).correct,false);});
test('B17 decimal-to-fraction begins with the actual last place before simplification',()=>{const t=TASKS.decimalstops[0],m=initial(t);m.fraction='3/8';a(t,m,'open-decimal');assert.equal(m.board.opened,false);m.fraction='375/1000';a(t,m,'open-decimal');assert.equal(m.board.opened,true);replay(t,m);assert.ok(inspect(t,m).correct);});
test('B17 ragged decimals compare from the highest place and preserve wrong predictions',()=>{const t=TASKS.raggeddecimals[0],m=initial(t);m.prediction='<';a(t,m,'predict-compare');m.left='0.450';m.right='0.405';a(t,m,'pad');a(t,m,'scan',{index:2});assert.equal(m.board.scanned.length,0);replay(t,m);assert.equal(m.board.first[0],'<');assert.equal(m.board.records[0].relation,'>');assert.equal(m.board.records[1].relation,'<');assert.ok(inspect(t,m).correct);});
test('B17 trailing zeros preserve value and all tied columns must be examined',()=>{const t=TASKS.raggeddecimals[2],m=example(t);assert.deepEqual(m.board.records.map(r=>r.relation),['=','=']);assert.equal(m.board.records[1].scanned.length,4);});
test('B17 thousandths are two real subdivisions of the original unit',()=>{const t=TASKS.thousandparts[2],m=example(t);assert.deepEqual(m.board.levels,[3,4]);assert.equal(m.board.lo,340);assert.equal(m.board.span,10);assert.equal(m.board.mark,345);m.fraction='345/100';assert.equal(inspect(t,m).correct,false);m.fraction='345/1000';m.answer='1/100';assert.equal(inspect(t,m).correct,false);});
test('B17 hundredths retain separate source pieces and cannot reuse occupied cells',()=>{const t=TASKS.tenthtohundred[1],m=example(t);assert.equal(m.board.cells.filter(n=>n===0).length,30);assert.equal(m.board.cells.filter(n=>n===1).length,4);a(t,m,'cell',{index:0});assert.ok(m.issue);assert.equal(m.board.cells[0],0);m.answer='7/110';assert.equal(inspect(t,m).correct,false);});
test('B17 three-place recording accepts zeros without falsely changing value and accepts varied complements',()=>{const t=TASKS.decimalmeasure3[4];for(const[left,right]of[['0.400','0.600'],['0.001','0.999'],['0.237','0.763']]){const m=initial(t);m.left=left;m.right=right;a(t,m,'pair');assert.ok(inspect(t,m).correct);}const m=initial(t);m.left='0.4';m.right='0.6';a(t,m,'pair');assert.match(m.issue,/数量不变/);m.left='0.999';m.right='0.999';a(t,m,'pair');assert.equal(inspect(t,m).correct,false);});
test('B17 long division validates each quotient and remainder, not only final decimal',()=>{const t=TASKS.fdpswitch[0],m=example(t);assert.deepEqual(m.board.rows.map(x=>x.q),[0,3,7,5]);assert.equal(m.board.remainder,0);assert.equal(m.answer,'0.375');const n=initial(t);n.answer='0.375';assert.equal(inspect(t,n).correct,false);});
test('B17 repeated remainder records a genuine repeating block, not a finite approximation',()=>{const t=TASKS.decimalstops[3],m=example(t);assert.equal(m.answer,'6');assert.equal(m.board.cycle,1);assert.ok(inspect(t,m).correct);m.answer='0.16667';assert.equal(inspect(t,m).correct,false);});
test('B17 termination uses the denominator after reduction: 6/15 and 4/15 differ',()=>{const a0=example(TASKS.decimalstops[4]),b=example(TASKS.decimalstops[5]);assert.deepEqual(a0.board.simple,[2,5]);assert.deepEqual(a0.board.factors,[5]);assert.equal(a0.kind,'stop');assert.deepEqual(b.board.factors,[3,5]);assert.equal(b.kind,'repeat');const m=initial(TASKS.decimalstops[4]);m.fraction='6/15';a(TASKS.decimalstops[4],m,'reduce');assert.equal(m.board.simple,null);});
test('B17 denominator decomposition rejects composite factors and preserves failed attempts',()=>{const t=TASKS.fdpswitch[0],m=initial(t);m.fraction='3/8';a(t,m,'reduce');m.factor='4';a(t,m,'factor');assert.equal(m.board.factorLeft,8);assert.ok(m.issue);replay(t,m);assert.ok(inspect(t,m).correct);assert.ok(m.history.some(e=>e.f.factor==='4'));});
test('B17 percentage pieces scale with the same whole and can be assembled in alternative ways',()=>{const t=TASKS.percentpatterns[2],m=initial(t);m.amount='8';a(t,m,'tenth');m.amount='4';a(t,m,'fifth');for(const value of[5,10,5,10,5])a(t,m,'piece',{value});m.percent='35';m.answer='28';m.reason='same-total';assert.ok(inspect(t,m).correct);m.answer='35';assert.equal(inspect(t,m).correct,false);});
test('B17 affine rules require known and far cases and permit equivalent rule construction',()=>{const t=TASKS.percentpatterns[1],m=example(t);assert.deepEqual(m.board.records.map(r=>r.result),['5','13','81','401']);m.multiplier='8';m.offset='2';m.divisor='2';a(t,m,'rule');for(const n of t.inputs){m.n=String(n);m.answer=String(4*n+1);a(t,m,'run');}assert.ok(inspect(t,m).correct);m.offset='0';a(t,m,'rule');assert.equal(inspect(t,m).correct,false);});
test('B17 fraction four operations keep their different meanings and exact outputs',()=>{const ts=TASKS.fractionfour.slice(0,4);assert.deepEqual(ts.map(operation),[[17,12],[1,12],[1,2],[9,8]]);for(const t of ts){const m=example(t);m.answer='6/12';if(t.op!=='*')assert.equal(inspect(t,m).correct,false);}});
test('B17 multiplication after a valid common-denominator rename is allowed',()=>{const t=TASKS.fractionfour[2],m=initial(t);m.prediction='part';a(t,m,'predict-op');m.aform='9/12';m.bform='8/12';a(t,m,'forms');for(let i=0;i<9;i++)a(t,m,'column',{index:i});for(let i=0;i<8;i++)a(t,m,'row',{index:i});m.answer='72/144';m.reason='scale';assert.ok(inspect(t,m).correct);m.answer='72/12';assert.equal(inspect(t,m).correct,false);});
test('B17 mixed quantity division includes every whole and leftover piece',()=>{const t=TASKS.fractionfour[7],m=example(t);assert.equal(m.board.fits,5);assert.equal(m.answer,'5/1');assert.ok(inspect(t,m).correct);m.part='1/2';assert.equal(inspect(t,m).correct,false);});
test('B17 unlike whole counts in operand bars keep one shared visual scale',()=>{const t=TASKS.fractionfour[4],m=example(t),v=visual(t,m);assert.match(v,/--den:4;--wholes:4/);assert.match(v,/b17-staticpart/);});
test('B17 straight-line angle uses the actual gap and a relational equation',()=>{const t=TASKS.structurechoices[4],m=example(t);assert.equal(m.board.angle,70);m.equation='180+110=290';assert.equal(inspect(t,m).correct,false);m.equation='110+70=180';assert.ok(inspect(t,m).correct);m.angle='80';assert.equal(inspect(t,m).correct,false);});
test('B17 finite recall separates decimal from percent without inventing physical units',()=>{const t=TASKS.fdpswitch[1],m=example(t);assert.deepEqual(m.board.records[0].fraction,[1,5]);assert.equal(m.board.records[0].decimal,'0.2');assert.equal(m.board.records[0].percent,'20');assert.doesNotMatch(controls(t,initial(t)),/颗|元/);});
test('B17 seventh hundredths example uses an exact percentage field',()=>{const t=TASKS.decimalnames[2],m=exampleModel(t);assert.equal(m.percent,'7');assert.ok(inspectTask(t,m).correct);});
test('B17 replay rejects forged boards and preserves first attempts after restart',()=>{for(const t of Object.values(TASKS).flat().filter(t=>TYPES.has(t.type))){const m=example(t),v=structuredClone(m);v.board.fake=true;assert.equal(valid(t,v),false);const n=m.history.length;a(t,m,'reset');assert.ok(m.history.length>n);assert.ok(valid(t,m));assert.equal(inspect(t,m).correct,false);const e=inspect(t,m).evidence;assert.equal(e.generalMasteryAssessed,false);assert.equal(e.openExplanationAssessed,false);}});
test('B17 three entry directions retain original routes and all 21 fraction routes',()=>{assert.equal(ROUTE_SECTIONS.filter(s=>ALL_ROUTES.some(r=>r.packIds.includes('same-amount')&&r.section===s.id)).length,3);const ids=ALL_ROUTES.filter(r=>r.packIds.includes('same-amount')).map(r=>r.id);for(const id of['A','G','H',...ROUTES.map(r=>r.id)])assert.ok(ids.includes(id));assert.equal(ids.length,21);});

 test('B17 reused written arithmetic retains exact thousandths and rejects discarded precision',async()=>{const b=await import('../dist/learning/phase5/b11-model.js');assert.equal(b.number('1.234',1000),1234);assert.equal(b.number('1.5',1000),1500);assert.equal(b.number('-0.375',1000),-375);assert.equal(b.number('1.2345',1000),null);assert.equal(b.number('1.234',100),null);assert.equal(b.number('1.234',3),null);assert.equal(b.number('1.000',1),1);assert.equal(b.fmt(1125,1000),'1.125');assert.equal(b.fmt(4000,1000),'4.000');});
 test('B17 three decimal columns align by written precision and require every result digit',async()=>{const b=await import('../dist/learning/phase5/b11-model.js'),v=await import('../dist/learning/phase5/b11-view.js'),t=TASKS.decimalmeasure3[2],m=exampleModel(t);assert.deepEqual(t.values,[1500,375]);assert.deepEqual([b.rowOffset(t,0),b.rowOffset(t,1)],[2,0]);assert.equal(m.answer,'1.125');assert.deepEqual(m.counts.slice(0,4),[5,2,1,1]);assert.deepEqual([0,1,2,3].map(i=>b.placeLabel(t,i)),['千分之一','百分之一','十分之一','一']);assert.match(v.visual(t,m),/decimal-edge[^>]*>一/);m.answer='1125';assert.equal(inspectTask(t,m).correct,false);});
 test('B17 exact independent three decimal examples produce expected results',()=>{for(const[t,expected]of[[TASKS.decimalmeasure3[1],'4.000'],[TASKS.fractionfour[13],'1.623'],[TASKS.fractionfour[14],'1.125']]){const m=exampleModel(t);assert.equal(m.answer,expected);assert.ok(inspectTask(t,m).correct);}});

test('B17 common-denominator action visibly redraws the same selected amount into common pieces',()=>{const t=TASKS.fractionbench[0],m=example(t),v=visual(t,m);assert.match(v,/b17-renamed-parts/);assert.equal((v.match(/--den:24/g)||[]).length,2);assert.equal((v.match(/b17-staticpart filled/g)||[]).length,19);});

import {TASKS as B37_TASKS} from '../dist/learning/phase5/b37.js';
test('#378 eight core fraction, decimal and percentage positions retain actual representation states',()=>{
 const cases=[TASKS.tenthtohundred[1],TASKS.tenthtohundred[3],TASKS.fdpswitch[0],TASKS.fdpswitch[1],TASKS.fdpswitch[3],TASKS.mixedrename[2],B37_TASKS.pctCalculate37[0],B37_TASKS.pctCalculate37[2]];assert.equal(cases.length,8);
 for(const t of cases){
  const m=initial(t),check=()=>{const raw=JSON.stringify(m),h=visual(t,m);assert.equal(JSON.stringify(m),raw);assert.match(h,/data-b17-representation-record/);assert.match(h,/不是整题检查结果/);return h;};check();
  if(t.type==='x-decimalengine'){a(t,m,'digit');assert.equal(m.board.rows.length,0);assert.match(check(),/实际记录 0 行/);}
  if(t.type==='x-fdprecall'){a(t,m,'recall');assert.equal(m.board.records.length,0);}
  for(const step of solveSteps(t)){if(step.field){m[step.field]=step.value;field(t,m,step.field);}else act(t,m,step.action,step.data);const h=check(),b=m.board;
   if(t.type==='x-hundredcombine')assert.ok(h.includes('共占 '+b.cells.filter(x=>x>=0).length+' 个小格'));
   if(t.type==='x-percentkit')assert.ok(h.includes('合计 '+b.pieces.reduce((n,x)=>n+x,0)+'%'));
   if(t.type==='x-decimalengine')assert.ok(h.includes('实际记录 '+b.rows.length+' 行'));
   if(t.type==='x-fdprecall')assert.ok(h.includes('已留下 '+b.records.length+' / '+t.cases.length));
  }
  assert.ok(valid(t,JSON.parse(JSON.stringify(m)))&&inspect(t,m).correct,t.prompt);
  if(t.type==='x-hundredcombine'){const i=m.board.cells.findIndex(x=>x===0);a(t,m,'layer',{index:1});a(t,m,'cell',{index:i});assert.equal(m.board.cells[i],0);a(t,m,'layer',{index:0});a(t,m,'cell',{index:i});check();assert.equal(inspect(t,m).correct,false);}
  if(t.type==='x-fracoperations'){a(t,m,'shade',{row:'left',index:m.board.left[0]});assert.match(check(),/尚未完成合并/);assert.equal(inspect(t,m).correct,false);}
  if(t.type==='x-percentkit'){a(t,m,'piece',{value:5});check();assert.equal(inspect(t,m).correct,false);}
  if(t.type==='x-decimalengine'){assert.match(check(),/最近余数/);m.answer='999';assert.equal(inspect(t,m).correct,false);}
  a(t,m,'reset');check();assert.ok(valid(t,m));assert.equal(inspect(t,m).correct,false);
 }
});

test('learning pilot: equivalent fraction task states every mandatory comparison and distinguishes incomplete work',()=>{
 const t=TASKS.samenames[0];
 assert.match(t.prompt,/4\/6和6\/9/);
 assert.match(t.prompt,/什么保持不变/);
 assert.match(t.prompt,/试试上下各加1/);
 const m=initial(t);
 assert.match(inspect(t,m).feedback,/先把每一份/);
 const steps=solveSteps(t);
 replay(t,m,steps.filter(s=>s.action!=='b17-test-add'&&s.field!=='relation'));
 assert.deepEqual(m.board.saved,[[4,6],[6,9]]);
 assert.equal(m.reason,'recut');
 assert.ok(valid(t,m));
 const incomplete=inspect(t,m);
 assert.equal(incomplete.correct,false);
 assert.match(incomplete.feedback,/已留下 4\/6、6\/9/);
 assert.match(incomplete.feedback,/点「试试上下各加1」/);
 a(t,m,'test-add');
 assert.equal(inspect(t,m).correct,false);
 assert.match(inspect(t,m).feedback,/2\/3 和加1后的 3\/4/);
 m.relation='same';
 assert.equal(inspect(t,m).correct,false);
 assert.notEqual(inspect(t,m).feedback,incomplete.feedback);
 assert.match(inspect(t,m).feedback,/末端是否对齐/);
 assert.doesNotMatch(inspect(t,m).feedback,/正确答案|请选择变了/);
 m.relation='changed';
 assert.ok(inspect(t,m).correct);
 m.reason='top';
 assert.equal(inspect(t,m).correct,false);
 assert.match(inspect(t,m).feedback,/整体|整个长度/);
 m.reason='recut';
 const restored=JSON.parse(JSON.stringify(m));
 assert.ok(valid(t,restored));
 assert.ok(inspect(t,restored).correct);
 assert.deepEqual(restored.board.saved,[[4,6],[6,9]]);
 assert.equal(inspect(t,restored).evidence.generalMasteryAssessed,false);
});
test('learning pilot: other fraction rename tasks keep their original mathematical requirements',()=>{
 const cases=[TASKS.recutnames[0],TASKS.recutnames[1],TASKS.samenames[1],TASKS.samenames[2],TASKS.simplestparts[0],TASKS.simplestparts[2]];
 for(const t of cases){
  const m=example(t);
  assert.ok(inspect(t,m).correct,t.prompt);
  assert.ok(valid(t,JSON.parse(JSON.stringify(m))),t.prompt);
  m.reason='';
  assert.equal(inspect(t,m).correct,false,t.prompt);
  assert.match(inspect(t,m).feedback,/哪些没有变/);
 }
 const whole={type:'x-fracrename',n:1,d:1,targets:[[2,2]],testAdd:true};
 const m=example(whole);
 assert.ok(inspect(whole,m).correct);
 m.relation='changed';
 assert.equal(inspect(whole,m).correct,false);
 assert.match(inspect(whole,m).feedback,/1\/1 和加1后的 2\/2/);
});
