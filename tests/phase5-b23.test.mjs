import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {TASKS,LESSONS,BRIDGES,ROUTES} from '../dist/learning/phase5/b23.js';
import * as G from '../dist/learning/phase5/b23-geometry.js';import * as M from '../dist/learning/phase5/b23-model.js';import * as V from '../dist/learning/phase5/b23-view.js';
import {solid} from '../dist/learning/phase4/geometry.js';import {initialExtra,exampleExtra,validExtra,inspectExtra} from '../dist/learning/phase4/engine.js';import {sourceBridge} from '../dist/learning/bridges.js';
for(const[id,ts]of Object.entries(TASKS))test('B23 '+id+' accepts constructed case, rejects untouched and replays',()=>{for(const t of ts){const initial=initialExtra(t),m=exampleExtra(t);assert.equal(inspectExtra(t,initial).correct,false);assert.equal(inspectExtra(t,m).correct,true);assert.ok(validExtra(t,JSON.parse(JSON.stringify(m))));assert.match(V.render(t,m),/extra-controls/);const bad=structuredClone(m);bad.board.first.forged={};assert.equal(M.valid(t,bad),false);}});
test('B23 19 nodes, 68 tasks, 9 routes and 24 actual source relations',()=>{const a=JSON.parse(fs.readFileSync('dist/data/atlas.json'));assert.equal(Object.keys(LESSONS).length,19);assert.equal(Object.values(TASKS).flat().length,68);assert.equal(ROUTES.length,9);assert.equal(BRIDGES.length,24);for(const b of BRIDGES){assert.ok(sourceBridge('link-'+b.from+'-'+b.to,a));assert.equal(b.tasks.length,2);}});
test('closed polygons reject crossings, coincident and collinear pseudo-corners',()=>{assert.ok(G.simple([[0,0],[3,0],[1,2]]));assert.ok(!G.simple([[0,0],[3,3],[0,3],[3,0]]));assert.ok(!G.simple([[0,0],[2,0],[4,0],[4,3],[0,3]]));assert.ok(!G.simple([[0,0],[2,0],[2,0],[0,1]]));});
test('rotating or resizing preserves triangle and all properties',()=>{const p=G.shapes.triangle;for(const r of[13,47,113,195]){const q=p.map(v=>G.rotate(v,r).map(x=>x*1.5));assert.ok(G.simple(q));assert.equal(G.properties(q).n,3);}});
test('square is rectangle and rhombus; regular requires equal sides AND angles',()=>{for(const r of[0,22,81]){const p=G.properties(G.scenario('square',r));assert.ok(p.square&&p.rectangle&&p.rhombus&&p.regular);}const a=G.properties(G.shapes.rectangle),b=G.properties(G.shapes.rhombus),c=G.properties(G.shapes.pentagon);assert.ok(a.rectangle&&!a.equalSides&&!a.regular);assert.ok(b.rhombus&&b.equalSides&&!b.equalAngles&&!b.regular);assert.ok(c.regular&&c.angles.every(x=>Math.abs(x-108)<1e-7));});
test('reflection checks full vertex geometry, not only equal area',()=>{assert.ok(G.symmetric(G.shapes.rectangle,0));assert.ok(G.symmetric(G.shapes.rectangle,90));assert.ok(!G.symmetric(G.shapes.rectangle,45));assert.deepEqual([0,30,60,90,120,150].filter(x=>G.symmetric(G.shapes.hexagon,x)),[0,30,60,90,120,150]);assert.deepEqual([0,30,60,90,120,150].filter(x=>G.symmetric(G.scenario('rectangle',30),x)),[30,120]);assert.deepEqual(M.axes(TASKS.shapeaxes[5]).map(i=>TASKS.shapeaxes[5].candidates[i]),[90]);});
test('nested classification preserves containment of square and rectangle',()=>{const t=TASKS.quadsort[3],m=M.example(t);assert.deepEqual(m.board.assigned,[2,1,0,0]);assert.ok(M.inspect(t,m).correct);m.item='0';m.slot='0';M.act(t,m,'g23-sort');assert.ok(!M.inspect(t,m).correct);assert.ok(M.valid(t,JSON.parse(JSON.stringify(m))));});
test('triangle pieces actually cover rectangle at 0 and 180 degrees, independent of piece order',()=>{const t=TASKS.shapepieces[0],m=M.example(t);assert.deepEqual(m.board.rotations,[0,180]);assert.ok(M.tileCorrect(t,m.board));m.piece='1';M.act(t,m,'g23-rotate');assert.ok(!M.tileCorrect(t,m.board));M.act(t,m,'g23-rotate');M.act(t,m,'g23-rotate');M.act(t,m,'g23-rotate');assert.ok(M.tileCorrect(t,m.board));const b=structuredClone(m.board);b.rotations=[180,0];assert.ok(M.tileCorrect(t,b));});
test('decomposition only accepted after a real complete assembly and removal',()=>{const t=TASKS.shapemerge[3],m=M.initial(t,1);m.piece='0';M.act(t,m,'g23-unplace');assert.ok(m.issue);assert.equal(m.board.separated,false);const done=M.example(t);assert.ok(done.board.assembledOnce&&done.board.separated);assert.equal(done.board.slots.filter(x=>x===null).length,1);assert.ok(M.valid(t,JSON.parse(JSON.stringify(done))));});
test('different shape members get full inclusive property sets',()=>{assert.deepEqual(M.classes({shape:'square',rotation:30}),[0,1,2,3,4,5]);assert.deepEqual(M.classes({shape:'rectangle',rotation:0}),[0,1,2]);assert.deepEqual(M.classes({shape:'rhombus',rotation:0}),[0,1,3]);assert.deepEqual(M.classes({shape:'pentagon',rotation:0}),[5]);});
test('parallel and perpendicular computed on actual rotated vectors',()=>{for(const r of[0,25,90]){const p=G.scenario('rectangle',r);assert.ok(G.lineRelation(p,0,2).parallel);assert.ok(G.lineRelation(p,0,1).perpendicular);}const t=G.scenario('righttriangle',43);assert.ok(G.lineRelation(t,0,2).perpendicular);});
test('measure drawings accept swapped side lengths, reject stale input',()=>{const t=TASKS.shapemeasures[0],m=M.example(t);m.first='7';m.second='5';assert.ok(!M.inspect(t,m).correct);M.act(t,m,'g23-draw');assert.ok(M.inspect(t,m).correct);m.angle='70';assert.ok(!M.inspect(t,m).correct);M.act(t,m,'g23-draw');assert.ok(!M.inspect(t,m).correct);});
test('circle labels require rim and diameter through center, changing radius invalidates',()=>{const t=TASKS.circleparts[0],m=M.example(t);assert.ok(m.board.radial&&m.board.diameter&&m.board.rim);assert.ok(M.inspect(t,m).correct);m.radius='5';assert.ok(!M.inspect(t,m).correct);assert.equal(M.inspect(t,m).evidence.freeTextMeaningAssessed,false);});
test('standard notation accepts reversed endpoints and correct vertex, rejects wrong vertex',()=>{const t=TASKS.geometrynotation[0],m=M.example(t);m.segment='BA';m.angleName='CBA';m.parallelName='DC//BA';m.perpName='CB⊥BA';M.act(t,m,'g23-label');assert.ok(M.inspect(t,m).correct);m.angleName='BAC';M.act(t,m,'g23-label');assert.ok(!M.inspect(t,m).correct);});
test('compass intersections depend on real radii; short and unequal arcs cannot finish',()=>{const t=TASKS.compasswork[0],m=M.initial(t,1);for(const [c,r]of[['A','2'],['B','2']]){m.center=c;m.radius=r;M.act(t,m,'g23-arc');}assert.deepEqual(M.compassPoints(t,m.board),[]);assert.ok(!M.inspect(t,m).correct);m.center='A';m.radius='5';M.act(t,m,'g23-arc');m.center='B';m.radius='4';M.act(t,m,'g23-arc');M.requiredMeet(t,m.board).forEach(index=>M.act(t,m,'g23-meet',{index}));M.act(t,m,'g23-line');assert.ok(m.issue);assert.equal(m.board.finished,false);m.radius='5';M.act(t,m,'g23-arc');M.requiredMeet(t,m.board).forEach(index=>M.act(t,m,'g23-meet',{index}));M.act(t,m,'g23-line');assert.ok(m.board.finished);assert.ok(M.valid(t,JSON.parse(JSON.stringify(m))));});
test('actual bisector points are equidistant, angle and perpendicular constructions are measured',()=>{const t=TASKS.compasswork[0],m=M.example(t);for(const p of M.compassPoints(t,m.board))assert.ok(Math.abs(G.dist(p,[2,5])-G.dist(p,[8,5]))<1e-8);const a=M.example(TASKS.compasswork[1]);assert.ok(a.board.measured);const p=M.compassPoints(TASKS.compasswork[2],M.example(TASKS.compasswork[2]).board);assert.ok(p.some(x=>Math.abs(x[0]-5)<1e-8&&Math.abs(x[1]-2)<1e-8));});
test('real frame uses eight vertices and 12 rods; pyramid has square base and four triangular faces',()=>{const c=solid('cube'),p=solid('pyramid');assert.deepEqual([c.vertices.length,c.edges.length,c.faces.length],[8,12,6]);assert.deepEqual([p.vertices.length,p.edges.length,p.faces.length],[5,8,5]);assert.deepEqual(p.faces.map(f=>f.length).sort(),[3,3,3,3,4]);assert.match(TASKS.shapedraw[5].prompt,/四棱锥/);});
test('first failed arc and inputs survive correction, reset and replay',()=>{const t=TASKS.compasswork[0],m=M.initial(t,123);m.center='A';m.radius='0';M.act(t,m,'g23-arc');assert.ok(m.issue);m.radius='5';M.act(t,m,'g23-arc');M.act(t,m,'g23-reset');assert.equal(m.board.first.arc.radius,'0');assert.equal(m.history[0].f.radius,'0');assert.ok(M.valid(t,JSON.parse(JSON.stringify(m))));});
test('free text remains escaped and is not inferred to mean understanding',()=>{const t=TASKS.shapehello[0],m=M.example(t);m.prose='<img src=x onerror=alert(1)>';assert.ok(!V.render(t,m).includes('<img src=x'));assert.equal(M.inspect(t,m).evidence.freeTextMeaningAssessed,false);assert.equal(M.inspect(t,m).evidence.generalMasteryAssessed,false);});

test('B23 shapeaxes seven native tasks show only tested angles and learner marks, including none and reset',()=>{
 assert.equal(TASKS.shapeaxes.length,7);
 for(const t of TASKS.shapeaxes){
  const m=M.initial(t,1),html=()=>V.visual(t,m);
  assert.match(html(),/data-g23-tested>实际试过：还没有/);
  assert.match(html(),/data-g23-marked>自己留下：还没有选择/);
  M.act(t,m,'g23-test',{index:1});M.act(t,m,'g23-test',{index:1});
  assert.deepEqual(m.board.tested,[1]);
  assert.ok(html().includes('data-g23-tested>实际试过：'+t.candidates[1]+'°</p>'));
  assert.match(html(),/data-g23-marked>自己留下：还没有选择/);
  M.act(t,m,'g23-mark',{index:0});
  assert.ok(html().includes('data-g23-marked>自己留下：'+t.candidates[0]+'°</p>'));
  assert.match(V.controls(t,m),/data-index="0" aria-pressed="true"/);
  M.act(t,m,'g23-mark',{index:0});
  assert.match(html(),/data-g23-marked>自己留下：还没有选择/);
  M.act(t,m,'g23-none');
  assert.match(html(),/data-g23-marked>自己留下：一条也没有/);
  M.act(t,m,'g23-mark',{index:1});
  assert.equal(m.board.none,false);
  assert.ok(html().includes('data-g23-marked>自己留下：'+t.candidates[1]+'°</p>'));
  assert.ok(M.valid(t,JSON.parse(JSON.stringify(m))));
  assert.equal(V.visual(t,JSON.parse(JSON.stringify(m))),html());
  M.act(t,m,'g23-reset');
  assert.match(html(),/data-g23-tested>实际试过：还没有/);
  assert.match(html(),/data-g23-marked>自己留下：还没有选择/);
  assert.ok(M.inspect(t,M.example(t)).correct);
 }
});
test('B23 circleparts three native tasks show actual constructed lines, invalid draw and redraw do not invent records',()=>{
 assert.equal(TASKS.circleparts.length,3);
 for(const t of TASKS.circleparts){
  const m=M.initial(t,1),html=()=>V.visual(t,m);
  assert.doesNotMatch(html(),/data-g23-circle-record|data-g23-radius|data-g23-diameter/);
  m.radius='0';M.act(t,m,'g23-circle');assert.ok(m.issue);
  assert.doesNotMatch(html(),/data-g23-circle-record/);
  m.radius=String(t.radius);M.act(t,m,'g23-circle');
  assert.match(html(),/还没有画辅助线或描圆周/);
  assert.doesNotMatch(html(),/data-g23-radius|data-g23-diameter/);
  M.act(t,m,'g23-radial');assert.match(html(),/data-g23-radius="drawn"/);
  assert.doesNotMatch(html(),/data-g23-diameter/);
  M.act(t,m,'g23-diameter');assert.match(html(),/data-g23-diameter="drawn"/);
  M.act(t,m,'g23-rim');assert.match(html(),/已描圆周/);
  if(t.turn){M.act(t,m,'g23-turn');assert.match(html(),/data-g23-circle-turn>直径已转动 1 次/);}
  assert.ok(M.valid(t,JSON.parse(JSON.stringify(m))));
  assert.equal(V.visual(t,JSON.parse(JSON.stringify(m))),html());
  m.radius='0';M.act(t,m,'g23-circle');assert.ok(m.issue);assert.match(html(),/data-g23-diameter="drawn"/);
  m.radius=String(t.radius);M.act(t,m,'g23-circle');
  assert.doesNotMatch(html(),/data-g23-radius|data-g23-diameter|data-g23-circle-turn/);
  assert.match(html(),/还没有画辅助线或描圆周/);
  M.act(t,m,'g23-reset');assert.doesNotMatch(html(),/data-g23-circle-record/);
  assert.ok(M.inspect(t,M.example(t)).correct);
 }
});
