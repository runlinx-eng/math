import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../dist/learning/phase5/b37-model.js';
import * as V from '../dist/learning/phase5/b37-view.js';
import {TASKS} from '../dist/learning/phase5/b37.js';
const steps=['pctFraction37:1','fractionOf37:0','fractionOf37:1','fractionOf37:2','rateWords37:2','rateWords37:3','ratioNotation37:1','ratioNotation37:2','proportion37:2','ratioLink37:2','scaleMap37:0','scaleMap37:1','scaleMap37:2','proportionGraph37:2','convertUnits37:0','convertUnits37:1','convertUnits37:2'];
const pairs=['pctIdeas37:0','ratioProblem37:0','ratioProblem37:1','ratioProblem37:2','rateWords37:0','rateWords37:1','ratioNotation37:0','proportion37:0','proportion37:1','ratioLink37:0','ratioLink37:1','recipeScale37:0','recipeScale37:1'];
const get=key=>{const [id,i]=key.split(':');return TASKS[id][Number(i)];};
const render=(t,m)=>{const before=structuredClone(m),html=V.render(t,m);assert.deepEqual(m,before,'render must be read-only');assert.ok(R.valid(t,JSON.parse(JSON.stringify(m))));return html;};
const action=(t,m,s)=>{if(s.field){const [key,i]=s.field.split('.');if(i===undefined)m[key]=s.value;else m[key][Number(i)]=s.value;R.field(t,m,s.field);}else R.act(t,m,s.action,s.data);return render(t,m);};
test('B37 steps: 17 core source tasks, current and saved states, incorrect attempt and recovery',()=>{
 assert.equal(new Set(steps).size,17);
 for(const key of steps){const t=get(key);assert.equal(t.type,'x-r37-steps',key);const m=R.initial(t),s=t.steps[0];let html=render(t,m);assert.match(html,/已完成 0 \/ /);assert.doesNotMatch(html,/data-r37-step-state="checked"/);
  const wrong=s.kind==='choice'?s.options.find(([v])=>v!==s.value)[0]:'错误记录';
  action(t,m,{field:s.kind==='choice'?'choice':'value',value:wrong});
  html=action(t,m,{action:'r37-step'});assert.match(html,/待订正/);assert.equal(m.board.index,0);assert.equal(R.inspect(t,m).correct,false);
  for(const a of R.solveSteps(t))html=action(t,m,a);
  assert.ok(R.inspect(t,m).correct,key);assert.equal((html.match(/data-r37-step-state="checked"/g)||[]).length,t.steps.length);
  for(const [i,st] of t.steps.entries())if(st.kind==='choice'){const label=st.options.find(([v])=>v===m.board.records.filter(r=>r.index===i&&r.correct).at(-1).answer)?.[1];assert.ok(label&&html.includes(label),key);}
 }
});
test('B37 pairs: 13 core source tasks, placed vs saved state, incorrect judgement and recovery',()=>{
 assert.equal(new Set(pairs).size,13);
 for(const key of pairs){const t=get(key);assert.equal(t.type,'x-r37-pair',key);const m=R.initial(t),ss=R.solveSteps(t);let html=render(t,m);assert.doesNotMatch(html,/data-r37-pair-record=/);
  for(const a of ss.slice(0,3))html=action(t,m,a);
  assert.match(html,/data-r37-pair-state="unsaved"/);assert.doesNotMatch(html,/data-r37-pair-record=/);
  action(t,m,{field:'choice',value:ss[3].value==='same'?'different':'same'});
  html=action(t,m,ss[4]);assert.match(html,/data-r37-pair-record="retry"/);assert.equal(R.inspect(t,m).correct,false);
  for(const a of ss)html=action(t,m,a);
  assert.ok(R.inspect(t,m).correct,key);assert.match(html,/data-r37-pair-state="saved"/);assert.match(html,/data-r37-pair-record="checked"/);
  html=action(t,m,{field:'value',value:'9999'});assert.match(html,/图中仍是上次摆出的量/);assert.match(html,/data-r37-pair-state="unsaved"/);assert.equal(R.inspect(t,m).correct,false);
 }
});
