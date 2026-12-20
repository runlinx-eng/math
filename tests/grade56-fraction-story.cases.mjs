import test from 'node:test';
import assert from 'node:assert/strict';
import {TASKS} from '../dist/learning/phase5/b18.js';
import {exampleModel,inspect} from '../dist/learning/tasks.js';
import {freshLesson,submitLesson,validateLesson,lessonSummary,currentSubmission} from '../dist/learning/state.js';
import {isStoryTask,storyReview,storyReminder,storyHistory} from '../dist/learning/fraction-story-review.js';

const cases=[
 ['countsmallgroups',1,'有6米布，每条用1/4米，能做几条？'],
 ['sharesmallpart',1,'把1/6升牛奶平均倒进3个杯子，每杯有多少升？'],
 ['fractiondividewords',2,'把1/4千克米平均分给两人，每人得到多少千克？'],
 ['fractionrecipe',2,'一壶水有2/3升，喝掉其中的3/4，喝掉多少升？'],
 ['fractionquotient',1,'3/4米彩带，每份1/2米，一共有几份？']
];

test('exactly five native fraction stories, no changes to ordinary checks',()=>{
 const found=[];
 for(const [id,tasks] of Object.entries(TASKS))tasks.forEach((t,i)=>{
  if(isStoryTask(t))found.push(id+':'+i);
  else assert.equal(storyReview(t,{}),null);
 });
 assert.deepEqual(found.sort(),cases.map(([id,i])=>id+':'+i).sort());
});

for(const [id,index,story] of cases){
 const t=TASKS[id][index];
 test(id+' separates calculation and story across four submission cases',()=>{
  for(const [text,wrong] of [['  \n ',false],['我不知道',false],[story,false],[story,true]]){
   const a=freshLesson(id);
   a.index=index;
   const m=a.models[index]=exampleModel(t);
   m.story=text;
   if(wrong)(m.work||m).answer='99';
   const result=submitLesson(a);
   const before=JSON.stringify(a);
   const review=storyReview(t,m,result);
   assert.equal(review.calculation,wrong?'计算或操作还需修改':'计算已通过');
   assert.equal(review.story,text.trim()?'故事已保存，待讲解':'故事还没写');
   assert.equal(result.correct,!wrong&&!!text.trim());
   assert.equal(result.evidence.storyMeaningAssessed,false);
   assert.equal(result.evidence.generalMasteryAssessed,false);
   assert.equal(lessonSummary(a).cases[index].complete,result.correct);
   assert.equal(JSON.stringify(a),before);
   const loaded=validateLesson(JSON.parse(before),id);
   const attempt=loaded.cases[index].attempts[0];
   assert.equal(attempt.value.story,text);
   assert.deepEqual(lessonSummary(loaded),lessonSummary(a));
   assert.deepEqual(storyReview(t,attempt.value),review);
   assert.equal(storyReminder(TASKS[id],loaded).includes('待讲解'),!!text.trim());
   assert.equal(loaded.cases[index].attempts.length,1);
  }
 });
}

test('history renders submitted text only and preserves order, safety and earlier credit',()=>{
 const [id,index]=cases[0],t=TASKS[id][index];
 const a=freshLesson(id);
 a.index=index;
 const m=a.models[index]=exampleModel(t);
 m.story='我不知道';
 submitLesson(a);
 m.story='<b>苹果</b> & 梨';
 m.work.answer='99';
 submitLesson(a);
 m.story='新的草稿';
 assert.equal(currentSubmission(a).status,'modified');
 const html=storyHistory(t,a.cases[index]);
 assert.ok(html.indexOf('我不知道')<html.indexOf('&lt;b&gt;苹果&lt;/b&gt; &amp; 梨'));
 assert.match(html,/计算已通过。故事已保存，待讲解/);
 assert.match(html,/计算或操作还需修改。故事已保存，待讲解/);
 assert.doesNotMatch(html,/<b>|新的草稿|故事正确/);
 assert.equal(lessonSummary(a).cases[index].complete,true);
 assert.equal(inspect(t,m).correct,false);
});
