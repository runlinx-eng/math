import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fresh,validate,backup,parseBackup,merge,completionSummary} from '../dist/exploration-core.js';
import {freshLesson,modelForLesson,addLessonNote} from '../dist/learning/state.js';
import {addQuestion,captureSession,questionAction,rememberSession} from '../dist/learning/daily.js';
import {bridgeIds,sessionMeta} from '../dist/learning/bridges.js';

const atlas=JSON.parse(fs.readFileSync(new URL('../dist/data/atlas.json',import.meta.url)));
const at='2026-12-04T10:00:00.000Z';
const invalidSessionId='retired-guide-test-no-such-session';
assert.equal(sessionMeta(invalidSessionId),undefined);
// A legacy file predates the new export filter; serialize its raw contents.
const legacyBackup=state=>JSON.stringify({app:'math-explorer',version:2,exportedAt:at,state});
const nodeId=sessionMeta('decimal').topicId;
const pose={position:[100,100,2200],target:[0,0,0],selected:'node:'+nodeId,layout:'network',networkVersion:53,networkView:'oblique',cameraZoom:1,edgeDisplay:'outline'};

// Freeze a real, ordinary learning record before adding legacy orientation metadata.
function fixture(){
  const state=fresh(),record=freshLesson('decimal');
  modelForLesson(record);
  addLessonNote(record,'保留我的小数作品和笔记。');
  record.draft='尚未完成的想法';
  state.lessons.decimal=record;
  state.visited[nodeId]=at;
  state.bookmarks.push(nodeId);
  const bridge=bridgeIds[0];
  state.daily.bridges[bridge]=freshLesson(bridge);
  const question=addQuestion(state,'0.7 和 0.07 为什么不同？',{nodeId,world:structuredClone(pose),scene:captureSession(record)},at);
  questionAction(state,question.id,'later','2026-12-04T10:01:00.000Z');
  const ordinary=addQuestion(state,'另一个已经想明白的问题',{nodeId,world:structuredClone(pose)},at);
  questionAction(state,ordinary.id,'finish','2026-12-04T10:02:00.000Z');
  rememberSession(state,'decimal',question.id,at);
  return validate(state,atlas);
}
function old(clean,step,active){
  const state=structuredClone(clean);
  state.daily.guide={id:'structure-v1',step,active,updatedAt:at};
  state.daily.questions[0].world.guideStep=step;
  return state;
}
function assertClean(actual,expected){
  assert.deepEqual(actual,expected,'only retired guide fields may disappear');
  assert.ok(!Object.hasOwn(actual.daily,'guide'));
  for(const question of actual.daily.questions)if(question.world)assert.ok(!Object.hasOwn(question.world,'guideStep'));
}

test('retirement: all ten old step/active combinations preserve ordinary records on load and backup import',()=>{
  const clean=fixture(),summary=completionSummary(clean);
  for(const active of [false,true])for(let step=0;step<5;step++){
    const legacy=old(clean,step,active),before=structuredClone(legacy);
    const loaded=validate(legacy,atlas);
    assertClean(loaded,clean);
    assertClean(backup(legacy).state,clean);
    assertClean(parseBackup(legacyBackup(legacy),atlas),clean);
    assertClean(parseBackup(JSON.stringify(backup(loaded)),atlas),clean);
    assert.deepEqual(completionSummary(loaded),summary);
    assert.deepEqual(legacy,before,'validation must not mutate original input');
  }
});

test('retirement: malformed obsolete fields do not prevent otherwise valid records from loading',()=>{
  const clean=fixture();
  for(const guide of ['obsolete',{id:'unknown',step:-1,active:'yes',updatedAt:'bad'},null]){
    for(const guideStep of [-1,5,'old',{legacy:true}]){
      const legacy=old(clean,1,true);
      legacy.daily.guide=guide;
      legacy.daily.questions[0].world.guideStep=guideStep;
      assertClean(validate(legacy,atlas),clean);
      assertClean(backup(legacy).state,clean);
      assertClean(parseBackup(legacyBackup(legacy),atlas),clean);
    }
  }
});

test('retirement: direct merge in either direction and repeated import cannot revive old guide fields',()=>{
  const clean=fixture(),legacy=old(clean,3,true),before=structuredClone(legacy);
  const expected=merge(clean,clean);
  assertClean(merge(clean,legacy),expected);
  assertClean(merge(legacy,clean),expected);
  assertClean(merge(legacy,legacy),expected);
  assertClean(merge(fresh(),legacy),merge(fresh(),clean));
  assertClean(merge(legacy,fresh()),merge(clean,fresh()));
  assertClean(merge(merge(clean,legacy),legacy),expected);
  assertClean(merge(clean,parseBackup(legacyBackup(legacy),atlas)),expected);
  assert.deepEqual(legacy,before,'merging must not mutate original input');
  const withoutPose=structuredClone(clean);
  withoutPose.daily.questions[0].world=null;
  assertClean(merge(withoutPose,legacy),merge(withoutPose,clean));
});

test('retirement: unrelated invalid records are still rejected; migration is not a blanket bypass',()=>{
  const clean=fixture();
  for(const [label,corrupt] of [
    ['degenerate camera',s=>{s.daily.questions[0].world.position=[0,0,0];s.daily.questions[0].world.target=[0,0,0];}],
    ['empty question',s=>{s.daily.questions[0].text='';}],
    ['invalid event',s=>{s.daily.questions[0].events[0].kind='unknown';}],
    ['invalid saved scene',s=>{s.daily.questions[0].scene.record.id=invalidSessionId;}],
    ['invalid continuation',s=>{s.daily.continuation.id=invalidSessionId;}],
    ['invalid schema',s=>{s.schema=99;}]
  ]){
    const legacy=old(clean,0,true);
    // Use a valid old guide so the failure must be caused by the non-guide defect.
    corrupt(legacy);
    assert.throws(()=>validate(legacy,atlas),undefined,label);
    assert.throws(()=>parseBackup(legacyBackup(legacy),atlas),undefined,label);
  }
});

// Keep exact source pins separate from the historical evidence and view-only exceptions.
// No expected digest is derived from the current implementation.
test('retirement: migration hash review is restricted to two exact historical source pins',async()=>{
  const {createHash}=await import('node:crypto');
  const {currentReviewedMigrationHash,currentReviewedRuntimeHash}=await import('./helpers/teaching-tool-reviewed-migration-hashes.mjs');
  const reviewed=[
    ['dist/learning/daily.js','27df81463b7bcaa20e62008bad04e2b50a8438c24a48e565b96db7de5d6ba8d5','117fd8e057b7a18ee6540fbafde633d358ab99b545513e88e6adafcec8048239'],
    ['dist/exploration-core.js','1100d47beba5120ec68f484fc154365ecdaa11d439c13ee85b6efad8c2f41002','a508a72601673d2cba3dc130ee7c11f7d48a7e2949cdb3069baf93625045614e']
  ];
  for(const [file,historical,expected] of reviewed){
    const actual=createHash('sha256').update(fs.readFileSync(new URL('../'+file,import.meta.url))).digest('hex');
    assert.equal(actual,expected,file);
    assert.equal(currentReviewedMigrationHash(file,historical),expected);
    assert.equal(currentReviewedRuntimeHash(file,historical),expected);
    assert.equal(currentReviewedMigrationHash(file,'unreviewed'), 'unreviewed');
    assert.equal(currentReviewedMigrationHash('dist/learning/tasks.js',historical),historical);
  }
});
