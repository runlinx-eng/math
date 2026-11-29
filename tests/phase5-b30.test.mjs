import test from 'node:test';
import assert from 'node:assert/strict';
import {TASKS,LESSONS,BRIDGES} from '../dist/learning/phase5/b30.js';
import {initial,act,field,inspect,valid,example,solveSteps} from '../dist/learning/phase5/b30-model.js';
import {rectangle,perimeter,perimeterEdges,boundaryRuns,connected,hasHoles,isRectangle,polygonArea} from '../dist/learning/phase5/b30-geometry.js';
import {visual,controls} from '../dist/learning/phase5/b30-view.js';
import {sourceBridge} from '../dist/learning/bridges.js';
import atlas from '../dist/data/atlas.json' with {type:'json'};
const put=(t,m,k,v)=>{const p=k.split('.');if(p.length===2)m[p[0]][+p[1]]=String(v);else m[k]=String(v);field(t,m,k);};
const go=(t,m,a,i)=>act(t,m,'a30-'+a,i===undefined?{}:{index:i});
test('all B30 constructions have valid replayable examples',()=>{let count=0;for(const [id,tasks]of Object.entries(TASKS))for(const [i,t]of tasks.entries()){const m=example(t);assert.ok(valid(t,m),id+':'+i);assert.ok(inspect(t,m).correct,id+':'+i);assert.ok(solveSteps(t).length);count++;}assert.equal(count,40);});
test('all new links are real directed source edges',()=>{assert.equal(Object.keys(LESSONS).length,13);assert.equal(BRIDGES.length,31);for(const b of BRIDGES)assert.ok(sourceBridge(`link-${b.from}-${b.to}`,atlas),b.from+'>'+b.to);});
test('external boundary counts edges, not internal partition lines',()=>{const cells=[...rectangle(0,0,4,4),...rectangle(4,2,2,2)];assert.equal(cells.length,20);assert.equal(perimeter(cells),20);assert.equal(perimeterEdges(cells).length,20);assert.equal(boundaryRuns(cells).length,6);});
test('unit square area is different from perimeter and cannot finish partly tiled',()=>{const t=TASKS.gridarea[1],m=initial(t);for(let i=0;i<11;i++)go(t,m,'tile',i);put(t,m,'area',12);put(t,m,'unit','cm²');assert.equal(inspect(t,m).correct,false);go(t,m,'tile',11);assert.ok(inspect(t,m).correct);put(t,m,'unit','cm');assert.equal(inspect(t,m).correct,false);});
test('rectangle partition catches overlap and preserves the first failed construction',()=>{const t=TASKS.rectsplit[0],m=initial(t);for(const n of [0,21])go(t,m,'corner',n);go(t,m,'rect');for(const n of [0,23])go(t,m,'corner',n);go(t,m,'rect');assert.equal(m.board.rects.length,1);assert.ok(m.board.bad);assert.deepEqual(m.board.first.rect,[0,21]);for(const n of [16,23])go(t,m,'corner',n);go(t,m,'rect');put(t,m,'area',20);put(t,m,'unit','cm²');assert.ok(inspect(t,m).correct);assert.ok(valid(t,m));});
test('an alternative correct L partition is accepted',()=>{const t=TASKS.rectsplit[0],m=initial(t);for(const [a,b]of [[0,9],[12,23]]){go(t,m,'corner',a);go(t,m,'corner',b);go(t,m,'rect');}put(t,m,'area',20);put(t,m,'unit','cm²');assert.ok(inspect(t,m).correct);});
test('distributive model enforces both specific parts and the shared factor',()=>{const t=TASKS.areadistrib[0],m=initial(t);for(const [a,b]of [[0,14],[3,17]]){go(t,m,'corner',a);go(t,m,'corner',b);go(t,m,'rect');}put(t,m,'area',18);put(t,m,'unit','cm²');put(t,m,'answers.0',12);put(t,m,'answers.1',6);assert.equal(inspect(t,m).correct,false);});
test('40 cm design must be connected, nonrectangular and without holes',()=>{const t=TASKS.lperim[2],m=example(t),cells=m.board.rects.flatMap(r=>r.cells);assert.equal(perimeter(cells),40);assert.ok(connected(cells));assert.equal(isRectangle(cells),false);assert.equal(hasHoles(cells),false);assert.ok(inspect(t,m).correct);const ring=rectangle(0,0,3,3).filter(([x,y])=>!(x===1&&y===1));assert.equal(hasHoles(ring),true);});
test('a pentagon with 30 cm total has the correctly drawn unknown side 5 cm',()=>{const t=TASKS.polyperim[1],sides=t.points.map((p,i)=>Math.hypot(p[0]-t.points[(i+1)%t.points.length][0],p[1]-t.points[(i+1)%t.points.length][1]));assert.deepEqual(sides,[10,3,5,6,6]);assert.equal(sides.reduce((a,b)=>a+b,0),30);assert.equal(sides[t.unknown],t.answer);});
test('same area and same perimeter require a real counterexample',()=>{const t=TASKS.areaPerim[0],m=example(t);assert.ok(inspect(t,m).correct);put(t,m,'w2',3);put(t,m,'h2',8);go(t,m,'build');assert.equal(inspect(t,m).correct,false);put(t,m,'w2',4);assert.equal(inspect(t,m).correct,false);put(t,m,'h2',6);go(t,m,'build');assert.ok(inspect(t,m).correct);});
test('moving a triangle preserves the total area; paired copies double it',()=>{for(const t of TASKS.triArea.slice(0,3)){const a=t.before.reduce((s,p)=>s+polygonArea(p.points),0),b=t.after.reduce((s,p)=>s+polygonArea(p.points),0),original=polygonArea(t.pieces[0].points);assert.equal(a,original);assert.equal(b,t===TASKS.triArea[0]?original:2*original);}});
test('trapezoid, kite subtraction and garden use correct nonoverlapping areas',()=>{const [trap,kite,garden]=TASKS.polyArea;assert.equal(trap.pieces.reduce((s,p)=>s+polygonArea(p.points),0),32);assert.equal(kite.enclosingArea-kite.pieces.reduce((s,p)=>s+polygonArea(p.points),0),24);assert.equal(garden.pieces.reduce((s,p)=>s+polygonArea(p.points),0),108);});
test('wrong piece is retained as first error and cannot be submitted',()=>{const t=TASKS.polyArea[0],m=initial(t);go(t,m,'active',0);put(t,m,'part',20);go(t,m,'part');assert.equal(m.board.values[0],null);assert.equal(m.board.first.part0,'20');assert.ok(m.board.bad);put(t,m,'part',24);go(t,m,'part');assert.equal(m.board.values[0],24);assert.ok(valid(t,m));});
test('the diameter exercise does not print its sought radius',()=>{const t=TASKS.circleArea[1],html=visual(t,initial(t));assert.ok(html.includes('直径 8'));assert.ok(!html.includes('半径 4'));});
test('circle uses radius squared and distinguishes units',()=>{const t=TASKS.circleArea[0],m=example(t);assert.ok(inspect(t,m).correct);put(t,m,'area',3.14*6*6);assert.equal(inspect(t,m).correct,false);put(t,m,'area',3.14*3*3);put(t,m,'areaUnit','cm');assert.equal(inspect(t,m).correct,false);});
test('stadium counts two arcs and straight outer edges, excluding joins',()=>{const t=TASKS.circleArea[2],m=example(t);assert.ok(inspect(t,m).correct);assert.equal(Number(m.perimeter),28.56);assert.equal(Number(m.area),44.56);go(t,m,'edge',3);assert.equal(inspect(t,m).correct,false);assert.ok(m.board.bad);});
test('all displayed nets have face areas matching their actual polygons',()=>{for(const t of [...TASKS.netSurface,TASKS.solidSurface[0]])for(const p of t.net)assert.ok(Math.abs(polygonArea(p.points)-t.faces[p.index].area)<1e-8,`${t.kind}:${p.index}`);});
test('open box omits its top and cannot accept six closed faces',()=>{const t=TASKS.netSurface[2],m=example(t);assert.equal(t.surface,1600);assert.ok(inspect(t,m).correct);go(t,m,'face',4);put(t,m,'faceValues.4',600);put(t,m,'area',2200);assert.equal(inspect(t,m).correct,false);});
test('pyramid slant height and vertical height are different but geometrically consistent',()=>{const t=TASKS.netSurface[1],s=t.size[0],slant=t.size[1],height=Math.sqrt(slant**2-(s/2)**2);assert.equal(height,4);assert.equal(t.faces.reduce((n,f)=>n+f.area,0),96);});
test('contact surfaces are subtracted and composite volume is additive',()=>{const t=TASKS.solidSurface[1],m=example(t);assert.ok(inspect(t,m).correct);assert.equal(t.surface,80);assert.equal(t.volume,40);put(t,m,'area',88);assert.equal(inspect(t,m).correct,false);put(t,m,'area',80);go(t,m,'split');assert.equal(inspect(t,m).correct,false);});
test('triangle prism and cylinder have correct base areas and volumes',()=>{const p=TASKS.solidSurface[0],c=TASKS.prismFormulas[2];assert.equal(p.faces.reduce((s,f)=>s+f.area,0),132);assert.equal(p.baseArea*10,p.volume);assert.ok(Math.abs(c.baseArea-3.14*2*2)<1e-8);assert.ok(Math.abs(c.volume-c.baseArea*4)<1e-8);});
test('fabricated board edits fail replay validation',()=>{const t=TASKS.rectsplit[0],m=example(t);m.board.rects[0].cells.pop();assert.equal(valid(t,m),false);});

test('teaching tool: eight core area-piece positions show only accepted part records and current transformation',()=>{
 const keys=['triArea:0','triArea:1','triArea:2','triArea:3','polyArea:0','polyArea:1','polyArea:2','prismFormulas:0'];
 const actual=Object.entries(TASKS).flatMap(([id,ts])=>ts.flatMap((t,i)=>t.type==='x-a30-pieces'?[id+':'+i]:[]));
 assert.deepEqual([...actual].sort(),[...keys].sort());
 for(const id of keys){
  const [session,index]=id.split(':'),t=TASKS[session][Number(index)],m=initial(t);
  const record=(i)=>controls(t,m).match(new RegExp('data-a30-part-record="'+i+'">([^<]*)</li>'))?.[1];
  for(let i=0;i<t.pieces.length;i++)assert.ok(record(i)?.endsWith('未记录'),id);
  if(t.transform){
   assert.ok(visual(t,m).includes('原图：还未移拼'),id);
   go(t,m,'transform');
   assert.ok(visual(t,m).includes(t.after.length>t.before.length?'已复制拼合：仍计算原来的一块':'已移拼：仍计算原来的整块'),id);
   go(t,m,'transform');
   assert.ok(visual(t,m).includes('原图：还未移拼'),id);
  }else assert.ok(visual(t,m).includes(t.mode==='subtract'?'外框减去选出的外部部分':'分块相加：每块只算一次'),id);
  for(const [i,p] of t.pieces.entries()){
   go(t,m,'active',i);
   assert.ok(controls(t,m).includes('当前计算：'+p.name),id);
   if(!t.transform)assert.match(visual(t,m),new RegExp('data-index="'+i+'" aria-label="[^"]+" aria-pressed="true"'));
   put(t,m,'part',-1);go(t,m,'part');
   assert.equal(m.board.values[i],null,id);assert.ok(record(i)?.endsWith('未记录'),id);
   const correct=p.area??polygonArea(p.points);
   put(t,m,'part',correct);
   assert.ok(record(i)?.endsWith('未记录'),id+' unsubmitted input');
   go(t,m,'part');
   assert.equal(m.board.values[i],correct,id);assert.ok(record(i)?.endsWith(correct+' '+t.unit+'²'),id);
   put(t,m,'part',-2);go(t,m,'part');
   assert.ok(record(i)?.endsWith(correct+' '+t.unit+'²'),id+' preserve accepted record');
  }
  assert.ok(valid(t,m),id);
  const stored=JSON.parse(JSON.stringify(m)),before=JSON.stringify(stored);
  assert.equal(controls(t,stored),controls(t,m));visual(t,stored);
  assert.equal(JSON.stringify(stored),before,id+' read-only view');
  const reset=initial(t);assert.ok(controls(t,reset).includes('（0/'+t.pieces.length+'）'),id);
  assert.ok(inspect(t,example(t)).correct,id+' original grading');
 }
});

test('#378 seventeen core geometry positions report actual selections and retain the original mathematical checks',()=>{
 const groups=[['lperim',[0,1,2]],['rectsplit',[0,1,2]],['areaPerim',[0,1,2]],['circleArea',[0,1,2]],['prismFormulas',[1,2]],['netSurface',[0,1,2]]];
 let count=0;
 for(const [id,indices] of groups)for(const index of indices){
  const t=TASKS[id][index],m=initial(t),key=id+':'+index;
  const check=()=>{const raw=JSON.stringify(m),b=m.board,h=controls(t,m),v=visual(t,m);assert.equal(JSON.stringify(m),raw,key);
   assert.match(h,/data-a30-construction-record/);assert.match(h,/不是检查结果/);
   if(t.type==='x-a30-grid'&&t.mode==='edge')assert.ok(h.includes('当前已选 '+b.edges.length+' 段外边'),key);
   if(t.type==='x-a30-grid'&&['partition','design'].includes(t.mode))assert.ok(h.includes('当前放下 '+b.rects.length+' 块长方形'),key);
   if(t.type==='x-a30-compare')assert.ok(h.includes(b.rectangles?'当前图上：第一块 '+b.rectangles[0]+' × '+b.rectangles[1]:'还没有摆出两块'),key);
   if(t.type==='x-a30-circle'){
    assert.ok(h.includes(b.unrolled?'已展开圆周':'还没有展开圆周'),key);
    if(t.kind==='stadium')for(let i=0;i<4;i++)assert.equal(v.includes('data-a30-marked-edge="'+i+'"'),b.edges.includes(i),key);
   }
   if(t.type==='x-a30-solid'){assert.ok(h.includes(b.turned?'已记录转动观察操作':'尚未记录转动观察操作'),key);if(t.requiredFaces?.length)assert.ok(h.includes('当前选择 '+b.selected.length+' 个面'),key);}
   return h;
  };
  check();
  for(const step of solveSteps(t)){if(step.field)put(t,m,step.field,step.value);else act(t,m,step.action==='turn-extra'?'a30-turn':step.action,step.data);check();}
  assert.ok(valid(t,JSON.parse(JSON.stringify(m)))&&inspect(t,m).correct,key);
  if(t.type==='x-a30-grid'){
   const mode=t.mode;if(mode==='edge'){go(t,m,'edge',m.board.edges[0]);check();assert.equal(inspect(t,m).correct,false,key);}
   else{const n=m.board.rects.length;go(t,m,'undo');assert.equal(m.board.rects.length,n-1);check();assert.equal(inspect(t,m).correct,false,key);}
  }
  if(t.type==='x-a30-compare'){put(t,m,'w1',0);assert.match(check(),/尺寸输入已改变/);go(t,m,'build');assert.match(check(),/尺寸输入已改变/);assert.equal(inspect(t,m).correct,false,key);}
  if(t.type==='x-a30-circle'){
   if(t.kind==='stadium'){go(t,m,'edge',3);assert.match(check(),/内部接缝/);assert.equal(inspect(t,m).correct,false,key);go(t,m,'edge',3);check();}
   go(t,m,'unroll');check();assert.equal(inspect(t,m).correct,false,key);
  }
  if(t.type==='x-a30-solid'&&t.requiredFaces?.length){const i=m.board.selected[0];go(t,m,'face',i);check();assert.equal(inspect(t,m).correct,false,key);}
  assert.ok(valid(t,m),key);count++;
 }
 assert.equal(count,17);
});
