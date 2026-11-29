
import {ISSUE341_FORMAL_MANIFEST} from '../dist/learning/issue341-formal-admissions.js';
import {createIssue341ManifestGatedRouting} from '../dist/learning/issue341-formal-source-routing.js';
const feedbackRoute=createIssue341ManifestGatedRouting(ISSUE341_FORMAL_MANIFEST);
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {sessionTaskFor} from '../dist/learning/bridges.js';
import {example, inspect} from '../dist/learning/phase5/b20-model.js';
import {P116T_SOURCES, replayP116TTimeCategoryGraphsEvidence, submittedP116TTimeCategoryGraphsEvidence} from '../dist/learning/p116t-time-category-graphs-evidence.js';

const ordered = value => Array.isArray(value) ? value.map(ordered) :
  value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort((a,b)=>a.localeCompare(b,'en')).map(key=>[key,ordered(value[key])])) : value;

for (const {sessionId, index, taskHash} of P116T_SOURCES) {
  test(`${sessionId}:${index} replays graph construction or the changed scale`, () => {
    const context = {sessionId, index};
    const task = sessionTaskFor(sessionId, index);
    const replay = model => replayP116TTimeCategoryGraphsEvidence(task, model, context);
    assert.equal(createHash('sha256').update(JSON.stringify(ordered(task))).digest('hex'), taskHash);
    const correct = example(task);
    assert.ok(inspect(task, correct).correct);
    assert.deepEqual(replay(correct)?.points, task.points);
    if(sessionId==='timebuilder'){
      const record={attempts:[{value:structuredClone(correct)}]},before=JSON.stringify(record);
      const note=feedbackRoute.feedback(task,correct,record,context);
      assert.ok(note);assert.equal(note.method,null);
      assert.match(note.observation,[/5 个点.*13 时 19℃/,/每小时升温 2℃.*只能按直线估计/,/改变了纵轴刻度.*实际|改变了纵轴刻度.*增加 4℃/][index]);
      assert.doesNotMatch(note.observation,/保存记录符合本题/);
      assert.equal(feedbackRoute.feedback(task,correct,{attempts:[]},context),null);
      assert.equal(JSON.stringify(record),before);
    }
    assert.equal(replayP116TTimeCategoryGraphsEvidence(task, correct, {sessionId, index:-1}), null);
    const wrong = structuredClone(correct);
    wrong.history=[];
    assert.equal(replay(wrong), null);
    assert.equal(submittedP116TTimeCategoryGraphsEvidence(task, correct, {attempts:[{value:wrong}]}, context), null);
    assert.deepEqual(submittedP116TTimeCategoryGraphsEvidence(task, correct, {attempts:[{value:structuredClone(correct)}]}, context), replay(correct));
    const forged = structuredClone(correct);
    forged.history[0].a='bin';
    assert.equal(replay(forged), null);
    const altered=structuredClone(correct);
    altered.board.points[0][1]++;
    assert.equal(replay(altered),null);
  });
}
