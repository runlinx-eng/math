// P10: preserve the real v2 learning record when two browser surfaces edit it.
import test from 'node:test';
import assert from 'node:assert/strict';
import {freshLesson,modelForLesson,submitLesson,assertNoConcurrentLessonOverwrite} from '../dist/learning/state.js';

test('P10: unchanged stored record is safe to continue editing',()=>{
 const local=freshLesson('equivalent');
 modelForLesson(local);
 assert.doesNotThrow(()=>assertNoConcurrentLessonOverwrite(local,structuredClone(local)));
});

test('P10: a different model from another tab blocks a silent overwrite',()=>{
 const local=freshLesson('equivalent');modelForLesson(local);
 const stored=structuredClone(local);
 stored.models[0].rows[0].n=stored.models[0].rows[0].n===1?2:1;
 const saved=JSON.stringify(stored);
 assert.throws(()=>assertNoConcurrentLessonOverwrite(local,stored),/已停止保存/);
 assert.equal(JSON.stringify(stored),saved,'checking never changes the saved record');
});

test('P10: another tab advancing the same session cannot be moved backwards',()=>{
 const local=freshLesson('equivalent'),stored=structuredClone(local);
 stored.index=1;
 assert.throws(()=>assertNoConcurrentLessonOverwrite(local,stored),/当前任务位置/);
 stored.index=0;stored.view='summary';
 assert.throws(()=>assertNoConcurrentLessonOverwrite(local,stored),/当前任务位置/);
});

test('P10: different authored drafts cannot silently replace each other',()=>{
 const local=freshLesson('share'),stored=structuredClone(local);
 local.draft='我的第一种解释';stored.draft='另一页面刚写的解释';
 assert.throws(()=>assertNoConcurrentLessonOverwrite(local,stored),/自由解释草稿/);
});

test('P10: a newly submitted active task requires reloading the stale tab',()=>{
 const local=freshLesson('equivalent');modelForLesson(local);
 submitLesson(local);
 const stored=structuredClone(local);
 submitLesson(stored);
 assert.throws(()=>assertNoConcurrentLessonOverwrite(local,stored),/新的提交/);
 assert.equal(stored.cases[0].attempts.length,2);
});

test('P10: same-ID submission mutation cannot overwrite historical evidence',()=>{
 const local=freshLesson('equivalent');modelForLesson(local);submitLesson(local);
 const stored=structuredClone(local);
 stored.cases[0].attempts[0].supported=true;
 assert.throws(()=>assertNoConcurrentLessonOverwrite(local,stored),/历史提交/);
});

test('P10: independent extra notes do not invalidate the existing workpiece',()=>{
 const local=freshLesson('share'),stored=structuredClone(local);
 stored.notes.push({id:'independent',at:'2026-11-11T00:00:00.000Z',text:'新的发现'});
 assert.doesNotThrow(()=>assertNoConcurrentLessonOverwrite(local,stored));
});

test('P10: a removed session with unsaved work is not recreated without warning',()=>{
 const local=freshLesson('equivalent');modelForLesson(local);
 assert.throws(()=>assertNoConcurrentLessonOverwrite(local,null),/已停止保存/);
 assert.doesNotThrow(()=>assertNoConcurrentLessonOverwrite(freshLesson('share'),null));
});


// #521: independent local feedback records and an explicit privacy whitelist.
import {FEEDBACK_PREFIX,FEEDBACK_ISSUE_URL,feedbackContext,createFeedback,storeFeedback,listFeedback,removeFeedback,feedbackIssueText} from '../dist/feedback.js';
const FEEDBACK_VERSION='math-explorer-local-feedback-20261213';
const feedbackStorage=()=>{
 const data=new Map([['math-explorer-v2','original learning data']]);
 return {get length(){return data.size;},key:i=>[...data.keys()][i]??null,getItem:k=>data.get(k)??null,
  setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
};
const feedbackId=n=>String(n).padStart(32,'0');
test('#521 feedback copies only explicit location fields and never learning records',()=>{
 const c=feedbackContext('learning',{id:'samenames',index:0,view:'task',summary:{secret:'learner notes'},extra:{answer:'secret'}},FEEDBACK_VERSION);
 assert.deepEqual(c,{version:FEEDBACK_VERSION,page:'learning',sessionId:'samenames',taskIndex:0,view:'task'});
 const map=feedbackContext('map',{selected:'node:mt_abc',networkVersion:55,positions:[1,2],questionMarkers:['private']},FEEDBACK_VERSION);
 assert.deepEqual(map,{version:FEEDBACK_VERSION,page:'map',selection:'node:mt_abc',mapVersion:55});
 const r=createFeedback({id:feedbackId(1),at:'2026-12-13T00:00:00Z',description:'  题意不清  ',context:{...c,answers:'private'}});
 assert.equal(r.description,'题意不清');assert.deepEqual(r.context,c);
 assert.equal(createFeedback({...r,context:null}).context,null);
 assert.throws(()=>createFeedback({...r,description:' '}),/写下/);
 assert.throws(()=>createFeedback({...r,description:'x'.repeat(2001)}),/2000/);
});
test('#521 isolated immutable entries preserve learning bytes, old release and corrupted records',()=>{
 const storage=feedbackStorage(),at='2026-12-13T00:00:00Z';
 const one=createFeedback({id:feedbackId(1),at,description:'第一个问题',context:feedbackContext('map',{},FEEDBACK_VERSION)});
 const two=createFeedback({id:feedbackId(2),at,description:'第二个问题',context:null});
 storeFeedback(storage,one);storeFeedback(storage,two);
 assert.throws(()=>storeFeedback(storage,{...one,description:'overwrite'}),/已存在/);
 const old={...one,id:feedbackId(3),context:{...one.context,version:'math-explorer-earlier-release'}};
 storage.setItem(FEEDBACK_PREFIX+old.id,JSON.stringify(old));
 storage.setItem(FEEDBACK_PREFIX+feedbackId(4),'broken');
 const result=listFeedback(storage);
 assert.equal(result.records.length,3);
 assert.equal(result.records.find(r=>r.id===old.id).context.version,'math-explorer-earlier-release');
 assert.equal(result.unreadable.length,1);
 removeFeedback(storage,one.id);
 assert.equal(listFeedback(storage).records.length,2);
 assert.equal(storage.getItem(FEEDBACK_PREFIX+feedbackId(4)),'broken');
 assert.equal(storage.getItem('math-explorer-v2'),'original learning data');
 assert.throws(()=>removeFeedback(storage,'math-explorer-v2'));
});
test('#521 save failure does not overwrite any existing feedback or learning data',()=>{
 const storage=feedbackStorage(),r=createFeedback({id:feedbackId(1),at:'2026-12-13T00:00:00Z',description:'保留',context:null});
 storeFeedback(storage,r);const original=storage.getItem(FEEDBACK_PREFIX+r.id);
 storage.setItem=()=>{throw Error('quota')};
 assert.throws(()=>storeFeedback(storage,{...r,id:feedbackId(2)}),/quota/);
 assert.equal(storage.getItem(FEEDBACK_PREFIX+r.id),original);
 assert.equal(storage.getItem('math-explorer-v2'),'original learning data');
});

test('#521 missing or invalid loaded-entry version is not fabricated',()=>{
 assert.equal(feedbackContext('learning',{}).version,null);
 assert.equal(feedbackContext('map',{},'file:///private/path').version,null);
 assert.equal(feedbackContext('map',{},FEEDBACK_VERSION).version,FEEDBACK_VERSION);
});

test('#521 handoff is a literal, traceable draft with only saved context, never private snapshot data',()=>{
 const id=feedbackId(123),at='2026-12-13T00:00:00Z',storage=feedbackStorage();
 const context=feedbackContext('learning',{id:'samenames',index:0,view:'task',summary:{secret:'private learner record'}},FEEDBACK_VERSION);
 const description='题目不清楚\r\n## 标题\n@someone\n    <img src=x>\n~~~\n'+String.fromCharCode(96).repeat(3);
 const report=storeFeedback(storage,createFeedback({id,at,description,context}));
 const original=storage.getItem(FEEDBACK_PREFIX+id);
 const text=feedbackIssueText({...report,privateSnapshot:'should not appear'});
 assert.match(text,/    ## 标题\n    @someone\n        <img src=x>\n    ~~~/);
 assert.match(text,/反馈编号：math-feedback-00000000000000000000000000000123/);
 assert.match(text,/课程 ID：samenames/);assert.match(text,/第 1 题（索引 0）/);
 assert.ok(text.includes(FEEDBACK_VERSION));assert.ok(!text.includes('private learner record'));assert.ok(!text.includes('should not appear'));
 assert.equal(storage.getItem(FEEDBACK_PREFIX+id),original);
 const noContext=feedbackIssueText({...report,context:null});
 assert.ok(noContext.includes('用户未附带定位信息。'));assert.ok(!noContext.includes('samenames'));assert.ok(!noContext.includes(FEEDBACK_VERSION));
 assert.equal(FEEDBACK_ISSUE_URL,'https://github.com/runlinx-eng/math/issues/new');
 assert.equal(storage.getItem('math-explorer-v2'),'original learning data');
});
