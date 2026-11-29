import test from 'node:test';
import assert from 'node:assert/strict';
import {TASKS} from '../dist/learning/phase5/b20.js';
import * as M from '../dist/learning/phase5/b20-model.js';
import * as V from '../dist/learning/phase5/b20-view.js';
const tags=(h,pattern)=>[...h.matchAll(pattern)];
test('B20 paired distributions retain every integer tick on both matching rulers and one dot per record',()=>{
 const t=TASKS.displaychoices[2],m=M.initial(t),before=structuredClone(m),html=V.visual(t,m);
 for(const [group,values] of [['a',t.a],['b',t.b]]){
  const ticks=tags(html,new RegExp('<line[^>]*data-dot-tick="(\\d+)" data-dot-group="'+group+'"','g'));
  assert.deepEqual(ticks.map(x=>+x[1]),Array.from({length:26},(_,i)=>140+i));
  const dots=tags(html,new RegExp('data-dot-record="(\\d+)" data-dot-group="'+group+'" data-dot-value="(\\d+)" data-dot-stack="(\\d+)"','g'));
  assert.deepEqual(dots.map(x=>+x[2]),values);
 }
 const a=tags(html,/<line x1="([^"]+)"[^>]*data-dot-tick="(\d+)" data-dot-group="a"/g).map(x=>[x[1],x[2]]);
 const b=tags(html,/<line x1="([^"]+)"[^>]*data-dot-tick="(\d+)" data-dot-group="b"/g).map(x=>[x[1],x[2]]);
 assert.equal(a.length,26);assert.deepEqual(a,b);assert.deepEqual(m,before);
 assert.ok(M.inspect(t,M.example(t)).correct);
 M.act(t,m,'b20-view',{kind:'table'});assert.doesNotMatch(V.visual(t,m),/data-dot-record=/);
 M.act(t,m,'b20-view',{kind:'dot'});assert.match(V.visual(t,m),/data-dot-group="b"/);
});
test('B20 dot tasks render original point positions and repeated stacks throughout actual model replay',()=>{
 for(const t of Object.values(TASKS).flat().filter(t=>t.type==='x-dotdraw')){
  const m=M.initial(t),source=structuredClone(t);
  const check=()=>{const before=structuredClone(m),h=V.visual(t,m),stacks=new Map();
   const actual=tags(h,/data-dot-record="(\d+)" data-dot-group="a" data-dot-value="(\d+)" data-dot-stack="(\d+)"/g).map(x=>x.slice(1).map(Number));
   const expected=m.board.placed.flatMap((v,i)=>{if(v===null)return [];stacks.set(v,(stacks.get(v)||0)+1);return [[i,v,stacks.get(v)]];});
   assert.deepEqual(actual,expected);assert.equal(tags(h,/data-dot-tick="/g).length,t.max-t.min+1);
   if(!t.given)assert.ok(h.includes('已放 '+expected.length+'/'+t.values.length+' 条记录'));
   assert.deepEqual(m,before);assert.deepEqual(t,source);
  };
  check();for(const s of M.solveSteps(t)){if(s.field){const [k,i]=s.field.split('.');if(i===undefined)m[k]=s.value;else m[k][+i]=s.value;M.field(t,m,s.field);}else M.act(t,m,s.action,s.data||{});check();}
  assert.deepEqual(m,M.example(t));assert.ok(M.valid(t,JSON.parse(JSON.stringify(m)))&&M.inspect(t,m).correct);
 }
});
