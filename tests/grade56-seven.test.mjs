import {b06PresentationPrompt as promptFor,b21PresentationReflection as reflect} from '../dist/learning/phase5/b06-view.js';
import {controls} from '../dist/learning/phase5/b37-view.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {TASKS,LESSONS} from '../dist/learning/phase5/b37.js';
import {TASKS as charts} from '../dist/learning/phase5/b20.js';
import {initial,act,example,inspect} from '../dist/learning/phase5/b37-model.js';
import {freshLesson,submitLesson,lessonSummary,currentSubmission,validateLesson} from '../dist/learning/state.js';
import {conceptHelpFor} from '../dist/concept-explanations.js';

test('smallest multiplier acknowledges larger valid multiples without advancing',()=>{
 const t=TASKS.ratioNotation37[1],m=initial(t);
 assert.match(controls(t,m),/最小的正整数/);
 for(const v of ['3','4','6','2']){
  m.value=v;
  act(t,m,'r37-step');
  assert.equal(m.board.index,v==='2'?1:0);
  assert.equal(m.issue.includes('两项都变成了整数'),['4','6'].includes(v));
 }
});
test('simplification asks for both terms without supplying them',()=>{
 const t=TASKS.ratioDivide37[1];
 assert.doesNotMatch(promptFor(t)+reflect('ratioDivide37',LESSONS.ratioDivide37.reflection),/5[:∶]7/);
 assert.match(reflect('ratioDivide37',LESSONS.ratioDivide37.reflection),/12:18/);
 const m=example(t);
 assert.deepEqual(m.answers,['2','5','7']);
 assert.ok(inspect(t,m).correct);
 m.answers=['1','10','14'];
 assert.equal(inspect(t,m).correct,false);
});
test('equivalent fractions pass while decimal gets format feedback',()=>{
 const t=TASKS.ratioShare37[2],m=example(t);
 for(const v of ['2/5','4/10','4 / 10','0.4','0.40','4/0','3/5','']){
  m.answers[0]=v;
  const result=inspect(t,m);
  assert.equal(result.correct,['2/5','4/10','4 / 10'].includes(v));
  assert.equal(result.feedback.includes('数值对了'),v.startsWith('0.4'));
 }
});
test('historical credit survives import and a new decimal attempt cannot earn it',()=>{
 const a=freshLesson('ratioShare37');
 a.index=2;
 const m=a.models[2]=example(TASKS.ratioShare37[2]);
 m.answers[0]='0.4';
 assert.equal(submitLesson(a).correct,false);
 const restore=()=>validateLesson(JSON.parse(JSON.stringify(a)),a.id);
 assert.equal(lessonSummary(restore()).done,0);
 delete m.fractionFormat;
 delete a.cases[2].attempts[0].value.fractionFormat;
 const old=restore();
 assert.equal(currentSubmission(old).status,'correct');
 assert.equal(lessonSummary(old).cases[2].independent,true);
 assert.equal(submitLesson(old).correct,false);
 assert.equal(currentSubmission(old).status,'revise');
 assert.equal(lessonSummary(validateLesson(old,a.id)).done,1);
 assert.equal(old.cases[2].attempts[0].value.fractionFormat,undefined);
});
test('third temperature plot reuses all five points from task one',()=>{
 const [a,b,c]=charts.timebuilder;
 assert.match(promptFor(c),/第1题的五次测温/);
 assert.deepEqual(c.points,a.points);
 assert.notDeepEqual(c.points,b.points);
 assert.equal(c.changeScale,true);
});
test('rotation includes 45 degrees and both reflection paths specify their origins',()=>{
 const card=conceptHelpFor('mt_SH7QgFl8-v');
 assert.match(card.definition,/固定点.*方向.*角度/);
 assert.match(card.simpler,/45°/);
 for(const [id,points] of [['mt_efOeaGFyGM',['(2,1)','(－2,1)','(5,3)','(－5,3)']],['mt_lxaM6iVpdr',['(2,3)','(2,－3)','(5,1)','(5,－1)']]]){
  const example=conceptHelpFor(id).example;
  for(const point of points)assert.ok(example.includes(point));
 }
});
