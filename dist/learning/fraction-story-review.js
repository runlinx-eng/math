// Display only. Preserve the original submission, evidence and progression rules.
import {inspect} from './tasks.js';
import {esc} from './phase4/ui.js';

export const isStoryTask=t=>t?.story===true&&(t.type==='x-fracshare'||t.type==='x-fractioncase');

function explain(t){
 if(t.type==='x-fracshare')return '说一说，原来有多少，平均分给谁，求的是谁的那一份？';
 if(t.op==='*')return '说一说，原来有多少，要取其中的几分之几？';
 return '说一说，总量是多少，每份是多少，求的是什么？';
}

export function storyReview(t,m,checked){
 if(!isStoryTask(t)||!m)return null;
 const result=checked??inspect(t,m);
 if(result.code==='invalid')return null;
 const written=!!m.story.trim();
 // For a missing story, isolate the existing calculation and construction checks.
 // This read-only result is never used for Next, completion or independent credit.
 const math=written?result:inspect({...t,story:false},m);
 const calculation=math.correct?'计算已通过':'计算或操作还需修改';
 const story=written?'故事已保存，待讲解':'故事还没写';
 const guide=!math.correct?math.feedback:written?explain(t):'请补上自己的故事，再检查一次。';
 return {calculation,story,label:calculation+'。'+story+'。',guide};
}

// Only recorded attempts belong here. Keep the draft out of the history.
export function storyHistory(t,row){
 if(!isStoryTask(t)||!row?.attempts?.length)return '';
 return row.attempts.map((attempt,i)=>{
  const review=storyReview(t,attempt.value);
  if(!review)return '';
  const original=attempt.value.story;
  const text=original.trim()?'<span style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(original)+'</span>':'';
  return '<p data-story-attempt="'+(i+1)+'">第 '+(i+1)+' 次'+(attempt.exposed?'（看过本题反馈）':'')+
   ' · '+review.label+(text?'<br>我的故事　'+text:'')+'</p>';
 }).join('');
}

export function storyReminder(tasks,record){
 const i=tasks.findIndex(isStoryTask);
 if(i<0||!record.cases[i]?.attempts.some(e=>e.value.story.trim()))return '';
 return '<p data-story-reminder>第 '+(i+1)+' 题的故事已保存，待讲解。'+explain(tasks[i])+'</p>';
}
