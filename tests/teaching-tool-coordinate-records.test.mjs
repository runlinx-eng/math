import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../dist/learning/phase5/b24-model.js';
import * as V from '../dist/learning/phase5/b24-view.js';
import {TASKS} from '../dist/learning/tasks.js';

const grids=['pointbuild:0','pointbuild:1','pointbuild:2','pointaxes:0','pointaxes:1','pointaxes:2','pointstory:0','pointstory:1'];
const reads=['pointread:0','pointread:1','pointread:2','pointstory:2'];
const get=k=>{const [id,i]=k.split(':');return TASKS[id][Number(i)];};
function apply(t,m,a){
 if(a.field){const [k,i]=a.field.split('.');if(i===undefined)m[k]=a.value;else m[k][Number(i)]=a.value;R.field(t,m,a.field);}
 else R.act(t,m,a.action,a.data);
}
function render(t,m){
 const before=structuredClone(m),html=V.render(t,m);
 assert.deepEqual(m,before,'render must not write to the model');
 assert.ok(R.valid(t,JSON.parse(JSON.stringify(m))));
 return html;
}
const point=(t,m,x,y)=>apply(t,m,{action:'p24-dot',data:{index:R.gridIndex(t,x,y)}});
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];

test('eight core coordinate construction boards list actual placements separately from given points',()=>{
 assert.equal(new Set(grids).size,8);
 for(const key of grids){
  const t=get(key),source=structuredClone(t),m=R.initial(t);
  assert.equal(t.type,'x-p24-grid',key);
  const given=t.given||[],read=()=>{
   const h=render(t,m);
   assert.equal((h.match(/data-p24-point-source="given"/g)||[]).length,given.length,key);
   assert.equal((h.match(/data-p24-point-source="placed"/g)||[]).length,m.board.placed.length,key);
   for(const [i,p] of m.board.placed.entries()){
    const name=String.fromCharCode(65+given.length+i);
    assert.ok(h.includes('data-p24-point-name="'+name+'">'+name+'点 ('+p[0]+', '+p[1]+')'),key);
   }
   if(t.close)assert.ok(h.includes('data-p24-closed="'+m.board.closed+'"'),key);
   return h;
  };
  read();const [xmin,xmax,ymin,ymax]=t.domain;
  let wrong;for(let y=ymin;y<=ymax&&!wrong;y++)for(let x=xmin;x<=xmax&&!wrong;x++)if(![...given,...t.target].some(p=>same(p,[x,y])))wrong=[x,y];
  assert.ok(wrong,key);point(t,m,...wrong);read();assert.equal(m.board.placed.length,1);assert.equal(R.inspect(t,m).correct,false);
  point(t,m,...wrong);read();assert.equal(m.board.placed.length,1,'duplicate does not make a new record');
  apply(t,m,{action:'p24-undo'});read();assert.equal(m.board.placed.length,0);
  for(const a of R.solveSteps(t)){apply(t,m,a);read();}
  assert.ok(R.inspect(t,m).correct,key);assert.deepEqual(t,source,key);
  if(t.close){assert.equal(m.board.closed,true);apply(t,m,{action:'p24-undo'});read();assert.equal(m.board.closed,false);assert.equal(R.inspect(t,m).correct,false);}
 }
});

test('four core coordinate reading boards show saved learner entries, not the expected coordinates or unsaved edits',()=>{
 assert.equal(new Set(reads).size,4);
 for(const key of reads){
  const t=get(key),source=structuredClone(t),m=R.initial(t);assert.equal(t.type,'x-p24-read',key);
  const read=()=>{
   const h=render(t,m);
   assert.equal((h.match(/data-p24-read-record=/g)||[]).length,m.board.readings.filter(Boolean).length,key);
   for(const [i,r] of m.board.readings.entries())if(r)assert.ok(h.includes('data-p24-read-record="'+i+'">'+String.fromCharCode(65+i)+'点 ('+r.x+', '+r.y+')'),key);
   return h;
  };
  read();for(const [field,value] of [['item','0'],['x','99'],['y','-99']])apply(t,m,{field,value});
  assert.doesNotMatch(read(),/data-p24-read-record=/);
  apply(t,m,{action:'p24-record'});assert.match(read(),/A点 \(99, -99\)/);assert.equal(R.inspect(t,m).correct,false);
  apply(t,m,{field:'x',value:'88'});assert.match(read(),/A点 \(99, -99\)/);
  for(const a of R.solveSteps(t)){apply(t,m,a);read();}
  assert.ok(R.inspect(t,m).correct,key);assert.deepEqual(t,source,key);
 }
});

test('mirrorfold summary, retry and all three constructions agree about fixed points',async()=>{
 const {LESSONS}=await import('../dist/learning/catalog.js');
 const light=await import('../dist/learning/phase4/metadata-b21-b29.js');
 const summary=LESSONS.mirrorfold.summary;
 assert.equal(light.LESSONS.mirrorfold.summary,summary);
 assert.match(summary,/镜线上的点.*不动.*镜线外.*垂直.*相等/);
 assert.equal(TASKS.mirrorfold.length,3);
 for(const t of TASKS.mirrorfold){
  const fixed=t.half.filter(([x])=>x===0);
  const reflected=t.half.filter(([x])=>x!==0).map(([x,y])=>[-x,y]);
  assert.equal(fixed.length,2);
  assert.deepEqual(R.mirrorTargets(t),reflected);
  const blank=R.inspect(t,R.initial(t,1));
  assert.equal(blank.correct,false);
  assert.match(blank.feedback,/镜线上的点.*不用再放.*镜线外.*垂直/);
  const m=R.example(t);
  assert.deepEqual(m.board.placed,reflected);
  assert.equal(R.inspect(t,m).correct,true);
 }
});
