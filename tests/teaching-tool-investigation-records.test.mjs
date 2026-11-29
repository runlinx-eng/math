import test from 'node:test';
import assert from 'node:assert/strict';
import {TASKS} from '../dist/learning/phase5/b19.js';
import * as M from '../dist/learning/phase5/b19-model.js';
import * as V from '../dist/learning/phase5/b19-view.js';

function step(t,m,s){
 if(s.field){const [k,i]=s.field.split('.');if(i===undefined)m[k]=s.value;else m[k][Number(i)]=s.value;M.field(t,m,s.field);}
 else M.act(t,m,s.action,s.data||{});
}
const recorded=(html)=>[...html.matchAll(/data-b19-record-id="([^"]*)" data-b19-record-value="([^"]*)"/g)].map(x=>x.slice(1));

test('B19 investigation shows saved records before counting and saved table before plotting without changing evidence',()=>{
 for(const t of Object.values(TASKS).flat().filter(t=>t.type==='x-datastudio')){
  const original=structuredClone(t),m=M.initial(t);
  const check=()=>{
   const before=structuredClone(m),h=V.visual(t,m),b=m.board;
   if(b.stage===2){
    assert.deepEqual(recorded(h),b.rows.flatMap((r,i)=>r?[[t.rows[i].id,String(r[t.analysis])]]:[]));
    assert.doesNotMatch(h,/data-b19-verified-table/);
   }else if(b.stage===3){
    assert.match(h,/data-b19-verified-table/);
    assert.ok(h.indexOf('data-b19-verified-table')<h.indexOf('class="b19-chart"')||m.chart==='table');
    const section=h.slice(h.indexOf('data-b19-verified-table'),h.indexOf('</table>',h.indexOf('data-b19-verified-table')));
    for(const [i,l] of M.labels(t).entries())assert.ok(section.includes('<tr><td>'+l+'</td><td>'+b.table.counts[i]+'</td></tr>'));
    assert.equal(recorded(h).length,0);
   }else assert.doesNotMatch(h,/data-b19-analysis-records|data-b19-verified-table/);
   assert.deepEqual(m,before);assert.deepEqual(t,original);
  };
  check();for(const s of M.solveSteps(t)){step(t,m,s);check();}
  assert.deepEqual(m,M.example(t));assert.ok(M.valid(t,JSON.parse(JSON.stringify(m)))&&M.inspect(t,m).correct);
 }
});

test('B19 analysis column keeps a wrongly recorded value until the student corrects the actual record',()=>{
 const t=TASKS.ownstudy[0],m=M.initial(t),ss=M.solveSteps(t),first=ss.findIndex(s=>s.field==='entry.0'),wrong=t.cols[t.analysis].values.find(v=>v!==ss[first].value);
 for(let i=0;i<ss.length&&m.board.stage<2;i++)step(t,m,i===first?{...ss[i],value:wrong}:ss[i]);
 assert.equal(m.board.stage,2);assert.equal(recorded(V.visual(t,m))[0][1],wrong);
 step(t,m,{field:'editIndex',value:'0'});step(t,m,{action:'b19-edit'});assert.equal(m.board.stage,1);
 for(const [i,v] of t.rows[0].values.entries())step(t,m,{field:'entry.'+i,value:v});
 step(t,m,{action:'b19-record'});assert.equal(m.board.stage,2);
 assert.equal(recorded(V.visual(t,m))[0][1],String(t.rows[0].values[t.analysis]));
 assert.ok(M.valid(t,m));
});
