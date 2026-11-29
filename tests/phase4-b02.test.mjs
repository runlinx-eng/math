import test from 'node:test';import assert from 'node:assert/strict';
import{TASKS}from'../dist/learning/phase4/b02.js';import{initial,valid,inspect,example,act}from'../dist/learning/phase4/b02-model.js';import{solid,foldedNet,NETS,pondCells}from'../dist/learning/phase4/geometry.js';
test('B02 has ten distinct lessons with 27 reachable tasks; opening does not complete them',()=>{assert.equal(Object.keys(TASKS).length,10);assert.equal(Object.values(TASKS).flat().length,27);for(const[id,ts]of Object.entries(TASKS))for(const t of ts){assert.ok(valid(t,initial(t)),id);assert.ok(!inspect(t,initial(t)).correct,id);assert.ok(valid(t,example(t)),id);assert.ok(inspect(t,example(t)).correct,id);}});
test('tiling requires equal unit squares and the full interior without exterior squares',()=>{const t=TASKS.rows[0],m=example(t);m.cols=2;m.tiles=[0,1,2,3,4,5];m.total=6;assert.ok(!inspect(t,m).correct);const l=TASKS.area[0],a=example(l);a.tiles[0]=2;assert.ok(!inspect(l,a).correct);const s=example(l);s.unit='cm';assert.ok(!inspect(l,s).correct);});
test('rectangles accept alternative factor pairs and separate area from perimeter',()=>{const t=TASKS.rectangle[1];for(const[w,h]of [[3,12],[4,9],[6,6],[9,4]]){const m=example(t);Object.assign(m,{w,h,total:36});assert.ok(inspect(t,m).correct);}const p=TASKS.boundary[0],m=example(p);m.total=m.perimeter;assert.ok(!inspect(p,m).correct);assert.equal(example(TASKS.boundary[1]).total,56.25);});
test('pond estimation uses polygon intersection and the stated half-square rule',()=>{const t=TASKS.boundary[2],areas=pondCells(t);assert.ok(areas.some(a=>a>0&&a<.5));assert.ok(areas.some(a=>a>=.5&&a<1));const m=example(t);m.tiles=areas.flatMap((a,i)=>a>0?[i]:[]);m.total=m.tiles.length;assert.ok(!inspect(t,m).correct);});
test('solids count unique mathematical features including hidden ones',()=>{for(const shape of ['cube','cuboid','prism']){const s=solid(shape);assert.equal(s.vertices.length-s.edges.length+s.faces.length,2);}const t=TASKS.solids[0],m=example(t);m.marks.faces.pop();assert.ok(!inspect(t,m).correct);m.marks.faces=[0,0,1,2,3,4];assert.ok(!valid(t,m));});
test('fold model distinguishes known nets and finds all eleven free cube nets',()=>{assert.ok(foldedNet(NETS.cross).valid);assert.ok(foldedNet(NETS.stair).valid);assert.ok(!foldedNet(NETS.block).valid);const canon=p=>{const forms=[];for(let a=0;a<8;a++){let c=p.map(([x,y])=>{let q=a<4?[x,y]:[-x,y];for(let j=0;j<a%4;j++)q=[-q[1],q[0]];return q;});const minx=Math.min(...c.map(p=>p[0])),miny=Math.min(...c.map(p=>p[1]));forms.push(c.map(([x,y])=>[x-minx,y-miny]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(p=>p.join(',')).join(';'));}return forms.sort()[0];};let shapes=new Map([['0,0',[[0,0]]]]);for(let n=1;n<6;n++){const next=new Map();for(const p of shapes.values())for(const[x,y]of p)for(const[dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const q=[x+dx,y+dy];if(p.some(v=>v[0]===q[0]&&v[1]===q[1]))continue;const k=canon([...p,q]);next.set(k,k.split(';').map(s=>s.split(',').map(Number)));}shapes=next;}assert.equal(shapes.size,35);assert.equal([...shapes.values()].filter(p=>foldedNet(p).valid).length,11);});
test('net checks use committed predictions and opposite faces, not an answer edited after reveal',()=>{const t=TASKS.nets[0],m=example(t);m.runs[0].guess=false;m.guess=true;assert.ok(!inspect(t,m).correct);const n=example(t);n.runs[0].pair=[0,1];assert.ok(!inspect(t,n).correct);const b=example(TASKS.nets[2]);b.reason='six';assert.ok(!inspect(TASKS.nets[2],b).correct);});
test('measurements require the correct instrument, unit and actual model operation',()=>{for(const t of TASKS.measure){const m=example(t);m.tool='';assert.ok(!inspect(t,m).correct);}const t=TASKS.measure[0],m=example(t);m.zero=0;assert.ok(!inspect(t,m).correct);m.zero=t.start;m.unit='g';assert.ok(!inspect(t,m).correct);});
test('capacity separates estimate, full capacity and contents; no forced perfect estimate',()=>{const t=TASKS.capacity[0],m=example(t);m.prediction=200;assert.ok(inspect(t,m).correct);const h=TASKS.capacity[2],a=example(h);assert.equal(a.total,1000);assert.equal(a.contents,500);a.total=500;assert.ok(!inspect(h,a).correct);const start=initial(t);act(t,start,'pour',{delta:1});assert.equal(start.poured,0);start.guess=300;act(t,start,'estimate',{});act(t,start,'pour',{delta:1});assert.equal(start.poured,50);});

test('net views share stable face identity and follow prediction, not the known answer',async()=>{
 const {render,NET_FACE_COLORS}=await import('../dist/learning/phase4/b02-view.js');
 const t=TASKS.nets[2],m=initial(t),before=structuredClone(m);
 const a=render(t,m);assert.match(a,/平面纸片/);assert.match(a,/折合预览 · 同一张纸/);assert.equal((a.match(/id="extra-world"/g)||[]).length,1);
 for(let i=0;i<6;i++)assert.ok(a.includes('data-net-face="'+String.fromCharCode(65+i)+'" style="--net-face:#'+NET_FACE_COLORS[i].toString(16).padStart(6,'0')+'"'));
 assert.deepEqual(m,before);
 // A false-positive guess on an invalid net must still show the same pair form.
 act(t,m,'guess',{value:'true'});assert.match(render(t,m),/data-net-pair-primary/);
 m.pair=[0,2];act(t,m,'guess',{value:'false'});assert.match(render(t,m),/<details class="x-net-pair-optional" data-net-pair-optional>/);assert.deepEqual(m.pair,[0,2]);
 act(t,m,'fold',{});m.reason='overlap';assert.ok(inspect(t,m).correct);
 assert.match(render(t,m),/<select disabled data-xfield="pair\.0"/);assert.deepEqual(m.runs[0].pair,[0,2]);
 const good=TASKS.nets[1],n=initial(good);
 act(good,n,'guess',{value:'false'});assert.match(render(good,n),/data-net-pair-optional/);
 act(good,n,'guess',{value:'true'});assert.match(render(good,n),/data-net-pair-primary/);
 n.pair=foldedNet(n.cells).opposite[0];act(good,n,'fold',{});n.counts={faces:6,edges:12,vertices:8};
 assert.ok(inspect(good,n).correct);assert.ok(valid(good,JSON.parse(JSON.stringify(n))));
});

import {TASKS as B27_TASKS} from '../dist/learning/phase5/b27.js';
import {render as recordRender} from '../dist/learning/phase4/b02-view.js';
test('#378 eight core net, solid and capacity positions distinguish current construction from prior attempts',()=>{
 const cases=[...TASKS.nets,B27_TASKS.foldprism[0],B27_TASKS.foldprism[2],...TASKS.capacity];assert.equal(cases.length,8);
 for(const t of cases){
  const m=initial(t),done=example(t),check=()=>{const raw=JSON.stringify(m),h=recordRender(t,m);assert.equal(JSON.stringify(m),raw);assert.match(h,/data-b02-geometry-record/);assert.match(h,/不是整题检查结果/);return h;};
  const a=(name,data={})=>{act(t,m,name,data);check();assert.ok(valid(t,m),t.prompt);};check();
  if(t.type==='x-net'){
   if(!t.preset)for(const [col,row]of done.cells)a('net-cell',{col,row});
   a('fold');assert.equal(m.runs.length,0);
   a('guess',{value:String(!done.guess)});m.pair=[...done.pair];a('fold');assert.equal(m.fold,100);assert.match(check(),/已提交 1 次试折/);assert.equal(inspect(t,m).correct,false);
   a('unfold');assert.match(check(),/当前摊开/);a('guess',{value:String(done.guess)});m.pair=[...done.pair];a('fold');m.counts={...done.counts};m.reason=done.reason;assert.ok(inspect(t,m).correct);
   a('unfold');assert.equal(inspect(t,m).correct,false);
   if(!t.preset){const [col,row]=m.cells[0];a('net-cell',{col,row});assert.match(check(),/上次试折不代表当前纸片/);}
  }else if(t.type==='x-solid'){
   for(const value of ['faces','edges','vertices']){a('solid-mode',{value});for(const index of done.marks[value])a('solid-mark',{index});m.counts[value]=done.counts[value];}
   assert.ok(inspect(t,m).correct);a('solid-mark',{index:0});assert.equal(inspect(t,m).correct,false);
  }else{
   assert.match(check(),/还没有留下估计/);a('pour',{delta:1});assert.equal(m.poured,0);m.guess=1;a('estimate');while(m.poured<done.poured)a('pour',{delta:1});assert.ok(check().includes('当前水量 '+m.poured+' mL'));m.total=done.total;m.contents=done.contents;assert.ok(inspect(t,m).correct);
   a('pour',{delta:-1});assert.match(check(),/当前没有装满/);assert.equal(inspect(t,m).correct,false);
  }
  assert.ok(valid(t,JSON.parse(JSON.stringify(m))));assert.equal(recordRender(t,JSON.parse(JSON.stringify(m))),recordRender(t,m));
 }
});
