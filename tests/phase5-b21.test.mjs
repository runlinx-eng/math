import test from'node:test';import assert from'node:assert/strict';import{TASKS,LESSONS,BRIDGES,ROUTES,PRACTICE}from'../dist/learning/phase5/b21.js';import*as M from'../dist/learning/phase5/b21-model.js';import*as V from'../dist/learning/phase5/b21-view.js';import{exampleExtra,initialExtra,inspectExtra,validExtra}from'../dist/learning/phase4/engine.js';
for(const[id,ts]of Object.entries(TASKS))test('B21 '+id+' bounded construction, empty rejection and replay',()=>{for(const t of ts){const m=exampleExtra(t);assert.ok(!inspectExtra(t,initialExtra(t)).correct);assert.ok(inspectExtra(t,m).correct);assert.ok(validExtra(t,JSON.parse(JSON.stringify(m))));if(M.TYPES.has(t.type)){assert.match(V.render(t,m),/extra-controls/);const corrupt=structuredClone(m);corrupt.board.cursor=999;assert.ok(!M.valid(t,corrupt));}}});
test('B21 recalculates inconsistent upstream arithmetic rather than copying answers',()=>{const s=M.stats([2,0,1,3,2,2,8]);assert.equal(s.sum,18);assert.equal(s.mean,18/7);assert.equal(s.range,8);assert.deepEqual(M.stats([1,2,3]).modes,[]);assert.deepEqual(M.stats([1,1,2,2,3]).modes,[1,2]);});
test('B21 mean equals conserved fair share and need not be an observed score',()=>{const t=TASKS.meanbalance[0],m=M.initial(t);m.from='0';m.to='1';m.amount='-2';M.act(t,m,'b21-transfer');assert.ok(m.issue);assert.equal(m.board.piles.reduce((a,b)=>a+b),410);m.amount='1000';M.act(t,m,'b21-transfer');assert.deepEqual(m.board.piles,t.values);const done=M.example(t);assert.deepEqual(done.board.piles,[82,82,82,82,82]);assert.ok(!t.values.includes(82));assert.equal(done.board.first['transfer-0'].amount,'3');});
test('B21 equal-card ordering accepts either identity order',()=>{const t=TASKS.statwords[0],m=M.example(t),alt=M.initial(t);[1,4,6,3,0,2,5].forEach(index=>M.act(t,alt,'b21-put',{index}));alt.metrics=m.metrics;assert.ok(M.inspect(t,alt).correct);M.act(t,alt,'b21-put',{index:1});assert.equal(alt.board.order.length,7);});
test('B21 mean zero appended changes denominator and accepts equivalent fractions',()=>{const t=TASKS.meanbalance[2],m=M.example(t);assert.equal(m.board.values.length,6);m.metrics[0]='205/3';assert.ok(M.inspect(t,m).correct);m.metrics[0]='82';assert.ok(!M.inspect(t,m).correct);});
test('B21 preserves wrong first prediction after correction and reset',()=>{const t=TASKS.statwords[1],m=M.initial(t);m.guess='down';M.act(t,m,'b21-start');M.act(t,m,'b21-change');assert.ok(m.issue);assert.equal(m.board.first['start-0'].guess,'down');M.act(t,m,'b21-reset');m.guess='up';M.act(t,m,'b21-start');M.act(t,m,'b21-change');assert.equal(m.board.first['start-0'].guess,'down');assert.ok(M.valid(t,JSON.parse(JSON.stringify(m))));});
test('B21 missing value cannot skip total or accept numerical coincidence',()=>{const t=TASKS.meanbalance[1],m=M.example(t);assert.equal(m.board.total,40);assert.equal(m.board.values.at(-1),8);m.total='32';M.act(t,m,'b21-whole');assert.ok(!M.inspect(t,m).correct);});
test('B21 MAD includes zero and uses absolute distances with original units',()=>{const t=TASKS.meandistance[0],m=M.example(t);assert.deepEqual(m.board.distances,[4,2,0,1,5]);assert.equal(M.stats(t.values).mad,2.4);m.value='3';assert.ok(!M.inspect(t,m).correct);m.value='2.4';M.act(t,m,'b21-row',{index:0});m.distance='-4';M.act(t,m,'b21-distance');assert.equal(m.board.distances[0],4);assert.ok(M.valid(t,m));M.act(t,m,'b21-row',{index:2});m.distance='1';M.act(t,m,'b21-distance');assert.ok(!M.inspect(t,m).correct);});
test('B21 quartile convention handles odd/even and outlier counterexample',()=>{const a=M.stats(TASKS.quartiles[0].values),b=M.stats(TASKS.quartiles[1].values);assert.deepEqual([a.median,a.q1,a.q3,a.iqr],[9,6,14,8]);assert.deepEqual([b.median,b.q1,b.q3,b.iqr],[7.5,4,10,6]);const t=TASKS.quartiles[2],m=M.example(t);assert.equal(M.stats(t.values).range,18);assert.equal(M.stats(m.board.values).range,37);assert.equal(M.stats(m.board.values).iqr,8);});
test('B21 same mean and MAD do not determine distribution overlap',()=>{const t=TASKS.comparegap[2];for(const[a,b]of[[t.a,t.b],t.alternate]){assert.equal(M.stats(a).mean,150);assert.equal(M.stats(b).mean,160);assert.equal(M.stats(a).mad,5);assert.equal(M.stats(b).mad,5);}assert.deepEqual([Math.max(...t.a),Math.min(...t.b)],[155,155]);assert.deepEqual([Math.max(...t.alternate[0]),Math.min(...t.alternate[1])],[160,150]);});
test('B21 reasonable cluster bounds and partial blank bounds round-trip',()=>{const t=TASKS.distributionlook[0],m=M.example(t);for(const[lo,hi]of[[.2,.5],[.21,.48],[.205,.49]]){m.lowA=String(lo);m.highA=String(hi);M.act(t,m,'b21-mark');assert.ok(M.inspect(t,m).correct);assert.ok(M.valid(t,JSON.parse(JSON.stringify(m))));}m.highA='4.2';assert.ok(!M.inspect(t,m).correct);M.act(t,m,'b21-mark');assert.ok(!M.inspect(t,m).correct);const blank=M.initial(t);M.act(t,blank,'b21-mark');assert.ok(M.valid(t,JSON.parse(JSON.stringify(blank))));assert.ok(!M.inspect(t,blank).correct);});
test('B21 summary accepts matched justified pairs and rejects stale edited values',()=>{const t=TASKS.datasummary[0],m=M.example(t),s=M.stats(t.values);m.pair='mean';m.reason='all';m.center=String(s.mean);m.spread=String(s.mad);M.act(t,m,'b21-report');assert.ok(M.inspect(t,m).correct);m.reason='middle';M.act(t,m,'b21-report');assert.ok(!M.inspect(t,m).correct);m.reason='all';M.act(t,m,'b21-report');m.center='14';assert.ok(!M.inspect(t,m).correct);});
test('B21 numeric data summary retains actual context and quartile width',()=>{const t=TASKS.datasummary[2],s=M.stats(t.values);assert.equal(s.n,30);assert.deepEqual([s.median,s.q1,s.q3,s.iqr],[14,9,22,13]);const m=M.example(t);assert.ok(M.inspect(t,m).correct);m.unit='秒';M.act(t,m,'b21-report');assert.ok(!M.inspect(t,m).correct);});
test('B21 unequal group sizes compare ordinal percentages, not raw counts',()=>{const t=TASKS.digitalsets[1],m=M.example(t);assert.deepEqual(m.board.heights,[10,30,40,20,30,40,20,10]);m.heights=[...t.a,...t.b].map(String);assert.ok(!M.inspect(t,m).correct);M.act(t,m,'b21-build');assert.ok(!M.inspect(t,m).correct);const blank=M.initial(t);M.act(t,blank,'b21-build');assert.ok(M.valid(t,JSON.parse(JSON.stringify(blank))));});
test('B21 media repair requires evidence, and denominator/scope stay explicit',()=>{const t=TASKS.distributionlook[2],m=M.initial(t);m.choice='keep';M.act(t,m,'b21-handle');assert.equal(m.board.cursor,0);assert.ok(m.issue);m.choice='correct';M.act(t,m,'b21-handle');assert.equal(m.board.cursor,1);assert.equal(m.board.first['handle-0'].choice,'keep');const t2=TASKS.medialens[1],n=M.example(t2);n.scope='all';M.act(t2,n,'b21-headline');assert.ok(!M.inspect(t2,n).correct);});
test('B21 one random draw cannot be rerolled before recording; no within-sample duplicates',()=>{const t=TASKS.samplevary[0],m=M.initial(t);M.act(t,m,'b21-draw');const r=structuredClone(m.board.pending);assert.equal(new Set(r.ids).size,20);assert.ok(r.ids.every(id=>id>=1&&id<=t.N));M.act(t,m,'b21-draw');assert.deepEqual(m.board.pending,r);m.estimate='0';M.act(t,m,'b21-record');assert.ok(m.issue);assert.deepEqual(m.board.pending,r);m.estimate=String(M.round1(M.sampleValue(t,r)));M.act(t,m,'b21-record');M.act(t,m,'b21-draw');assert.notDeepEqual(m.board.pending.ids,r.ids);assert.ok(m.board.pending.ids.some(id=>r.ids.includes(id)));assert.ok(M.valid(t,JSON.parse(JSON.stringify(m))));});
test('B21 saved sample and partial input reproduce the next draw exactly',()=>{const t=TASKS.samplevary[0],a=M.initial(t);M.act(t,a,'b21-draw');a.estimate='2';const b=JSON.parse(JSON.stringify(a));assert.ok(M.valid(t,b));assert.equal(b.estimate,'2');for(const m of[a,b]){m.estimate=String(M.round1(M.sampleValue(t,m.board.pending)));M.act(t,m,'b21-record');M.act(t,m,'b21-draw');}assert.deepEqual(a.board.pending,b.board.pending);});
test('B21 biased frame stays limited to the club, full frame includes both',()=>{const t=TASKS.fairdraw[1];const club=M.draw(t,t.seed,20,'club'),all=M.draw(t,t.seed,20,'all');assert.ok(club.ids.every(id=>id<=200));assert.ok(all.ids.some(id=>id>200));assert.ok(M.sampleValue(t,club)>M.sampleValue(t,all));});
test('B21 larger random samples vary less over many seeds, not every draw more accurate',()=>{const t=TASKS.samplevary[2];let es=0,el=0,largerWorse=0;for(let seed=1;seed<=500;seed++){const s=M.sampleValue(t,M.draw(t,seed,20,'all')),l=M.sampleValue(t,M.draw(t,seed,60,'all'));es+=(s-30)**2;el+=(l-30)**2;if(Math.abs(l-30)>Math.abs(s-30))largerWorse++;}assert.ok(el<es*.6);assert.ok(largerWorse>0);});
test('B21 sample-range answers use actual draws, not a curated fixed interval',()=>{const t=TASKS.samplevary[2],m=M.example(t);assert.equal(m.board.runs.length,10);m.lowA='-5';assert.ok(!M.inspect(t,m).correct);assert.ok(!V.visual(t,m).includes('保证'));});
test('B21 exact arithmetic is insufficient for a biased population estimate',()=>{const t=TASKS.estimatepeople[2],m=M.example(t);assert.equal(m.board.total,270);assert.ok(M.inspect(t,m).correct);m.scope='random';M.act(t,m,'b21-estimate');assert.ok(!M.inspect(t,m).correct);m.scope='invalid';m.precision='exact';M.act(t,m,'b21-estimate');assert.ok(!M.inspect(t,m).correct);assert.match(V.visual(t,m),/不能据此放心估计总体/);});
test('B21 open explanations stay unassessed and safely escaped',()=>{const t=TASKS.datasummary[0],m=M.example(t);m.prose='<img src=x onerror=alert(1)>';M.act(t,m,'b21-report');assert.ok(M.inspect(t,m).correct);assert.equal(M.inspect(t,m).evidence.freeTextMeaningAssessed,false);assert.equal(M.inspect(t,m).evidence.realSurveyAssessed,false);assert.ok(!V.render(t,m).includes('<img src=x'));});
test('B21 seven short routes and 40 separately performed source links',()=>{assert.equal(Object.keys(LESSONS).length,14);assert.equal(Object.values(TASKS).flat().length,43);assert.equal(ROUTES.length,7);assert.ok(ROUTES.every(r=>r.ids.length===2));assert.equal(BRIDGES.length,40);assert.ok(BRIDGES.every(b=>b.tasks.length===2));});

test('B21 all configured sample activities use mode-specific hints and preserve wrong draws and legacy feedback',()=>{
 const cases=[...Object.values(TASKS).flat(),...Object.values(PRACTICE),...BRIDGES.flatMap(b=>b.tasks)].filter(t=>t.type==='x-samplelab');
 assert.ok(cases.some(t=>t.mode==='mean')&&cases.some(t=>t.mode==='proportion'));
 const legacy='使用这一次抽到的记录：总量÷份数。比例再乘100%，按一位小数记录；不要沿用上一次的结果。';
 for(const t of cases){
  const m=M.initial(t);M.act(t,m,'b21-draw');const pending=structuredClone(m.board.pending),seed=m.board.seed;
  const value=M.round1(M.sampleValue(t,pending));
  m.estimate=String(value+1);M.act(t,m,'b21-record');
  const formula=t.mode==='proportion'?/步行人数÷本次抽到的总人数×100/:/本次记录的总量÷本次抽到的人数/;
  assert.match(m.issue,formula);
  assert.doesNotMatch(m.issue,t.mode==='proportion'?/总量÷份数|平均值/:/×100|百分比/);
  assert.match(V.visual(t,m),formula);
  assert.match(V.controls(t,m),formula);
  assert.deepEqual(m.board.pending,pending);assert.equal(m.board.seed,seed);assert.equal(m.board.runs.length,0);assert.ok(!M.inspect(t,m).correct);
  const old=JSON.parse(JSON.stringify(m));old.issue=legacy;const before=structuredClone(old);
  assert.ok(M.valid(t,old));assert.match(V.controls(t,old),formula);assert.deepEqual(old,before,'display does not rewrite old stored issue or history');
  M.act(t,m,'b21-draw');assert.deepEqual(m.board.pending,pending);
  const beforeCorrect=structuredClone(m.history);
  m.estimate=String(value);M.act(t,m,'b21-record');
  assert.deepEqual(m.history.slice(0,-1),beforeCorrect);assert.equal(m.issue,'');assert.equal(m.board.pending,null);assert.deepEqual(m.board.runs[0],{...pending,estimate:value});
  assert.ok(M.valid(t,JSON.parse(JSON.stringify(m))));
 }
});
test('B21 group totals stay primary only for actual imbalance activity, raw evidence stays available',()=>{
 const cases=[...Object.values(TASKS).flat(),...Object.values(PRACTICE),...BRIDGES.flatMap(b=>b.tasks)].filter(t=>t.type==='x-samplelab');
 for(const t of cases){
  const show=t.questions?.some(q=>(Array.isArray(q.value)?q.value.includes('frame'):q.value==='frame'))&&t.mode==='proportion';
  const m=M.initial(t);assert.equal(V.visual(t,m).includes('data-b21-group-summary'),!!show);
  M.act(t,m,'b21-draw');const html=V.visual(t,m);
  assert.equal(html.includes('data-b21-group-summary'),!!show);
  assert.match(html,/data-b21-raw-sample/);
  assert.match(html,/甲组 \d+份 · 乙组 \d+份/);
  assert.equal(html.includes('data-b21-club-summary'),t.profile==='exercise'&&t.methods.includes('club'));
 }
});

test('B21 fairness group evidence is explicitly retained for fairdraw task 3 but not repeat-proportion or sleep',()=>{
 for(const [t,expected] of [[TASKS.fairdraw[2],true],[PRACTICE.fairdraw,true],[TASKS.samplevary[0],false],[TASKS.samplevary[3],false]]){
  const m=M.initial(t);assert.equal(V.visual(t,m).includes('data-b21-group-summary'),expected);
  M.act(t,m,'b21-draw');assert.equal(V.visual(t,m).includes('data-b21-group-summary'),expected);
 }
});

test('B21 statbrief presentation and Check guidance follow the actual saved report',()=>{
 const positions=[...Object.entries(TASKS).flatMap(([id,ts])=>ts.map((t,index)=>({kind:'native',id,index,t}))),...Object.entries(PRACTICE).map(([id,t])=>({kind:'practice',id,index:-1,t})),...BRIDGES.flatMap(b=>b.tasks.map((t,index)=>({kind:'bridge',id:b.from+'-'+b.to,index,t})))].filter(x=>x.t.type==='x-statbrief');
 assert.deepEqual(positions.filter(x=>x.kind==='native').map(x=>x.id+':'+x.index),['datasummary:0','datasummary:1','datasummary:2']);
 for(const {t} of positions){
  const blank=M.initial(t);assert.equal(M.inspect(t,blank).correct,false);assert.match(M.inspect(t,blank).feedback,/把它们拼成一段摘要/);
  const m=M.example(t),positive=M.inspect(t,m);assert.equal(positive.correct,true);
  const initialHistory=structuredClone(m.history);
  m.unit='none';M.act(t,m,'b21-report');
  assert.equal(m.board.saved.unit,'none');assert.equal(m.history.at(-1).f.unit,'none');
  const old=JSON.parse(JSON.stringify(m)),before=structuredClone(old);
  assert.ok(M.valid(t,old));assert.equal(M.inspect(t,old).correct,false);
  assert.match(M.inspect(t,old).feedback,/先核对「使用的单位」/);
  assert.doesNotMatch(M.inspect(t,old).feedback,/平均14|平均是14/);
  const card=V.visual(t,old).split('你拼出的摘要')[1];
  assert.ok(card);assert.match(card,/没有单位/);assert.doesNotMatch(card,/\\bnone\\b/);
  assert.deepEqual(old,before,'render and Check inspection do not rewrite stored model/history');
  m.unit=t.unit;assert.equal(M.inspect(t,m).correct,false);assert.match(M.inspect(t,m).feedback,/重新点「把它们拼成一段摘要」/);
  M.act(t,m,'b21-report');assert.ok(M.inspect(t,m).correct);
  assert.equal(M.inspect(t,m).feedback,positive.feedback);
  assert.deepEqual(m.history.slice(0,initialHistory.length),initialHistory);
  assert.equal(m.history.at(-2).f.unit,'none');assert.equal(m.history.at(-1).f.unit,t.unit);
  assert.ok(M.valid(t,JSON.parse(JSON.stringify(m))));
  assert.doesNotMatch(V.visual(t,m).split('你拼出的摘要')[1],/没有单位|单位待核对/);
 }
 const t=TASKS.datasummary[1],m=M.example(t);
 m.answers[0]='always';assert.equal(M.inspect(t,m).correct,false);
 assert.doesNotMatch(M.inspect(t,m).feedback,/平均14|平均是14/);
});
