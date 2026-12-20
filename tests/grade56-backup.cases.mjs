import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import answers from './helpers/grade56-answers.cjs';
import {exportPracticeBackup,previewPracticeImport,practiceCount} from '../dist/grade56-backup.js';
import {practiceHistory,practiceKey,recordPractice,summarize,practiceReport} from '../dist/grade56-records.js';
import {MAX_BACKUP_BYTES,COMPRESS_AT} from '../dist/storage.js';
import {parseBackup} from '../dist/exploration-core.js';

const original='math-explorer-v2',feedback='math-explorer-feedback-v1:local';
function memory(rows=[]){
  const data=new Map([[original,'original'],[feedback,'private'],[original+'-before-import','recovery']]);
  if(rows.length)data.set(practiceKey,JSON.stringify(rows));
  const writes=[];
  return {data,writes,getItem:k=>data.get(k)??null,setItem(k,v){writes.push(k);data.set(k,v);}};
}
const file=s=>new Blob([s],{type:'application/json'});
const bundle=async rows=>file(await exportPracticeBackup(memory(rows)));
const stamp=n=>new Date(Date.UTC(2026,11,20,0,0,0,n)).toISOString();
const event=(n,kind='open',id='fraction',index=0)=>({id,index,kind,via:'查找',at:stamp(n),
  ...(kind==='check'?{answers:answers[id][index]}:{})});
const hash=obj=>createHash('sha256').update(JSON.stringify(obj)).digest('hex');

test('Every P2 group survives a fresh restore. Preview is read-only, repeat import is a no-op; V2 rejects the separate file',async()=>{
  const source=memory(),target=memory();
  for(const [id,pair] of Object.entries(answers)){
    for(const [index,values] of pair.entries()){
      recordPractice({id,index,via:'节点',kind:'open'},source);
      recordPractice({id,index,via:'节点',kind:'check',answers:values},source);
    }
  }
  const before=source.getItem(practiceKey);
  const text=await exportPracticeBackup(source);
  const {sha256,...data}=JSON.parse(text);
  assert.equal(sha256,hash(data));
  assert.equal(data.events.length,56);
  assert.equal(source.getItem(practiceKey),before);
  assert.doesNotMatch(text,/original|private|recovery|math-explorer-v2/);
  assert.throws(()=>parseBackup(text,{}),/这不是数学探索/);
  const plan=await previewPracticeImport(file(text),target);
  assert.deepEqual(plan.file,{groups:14,events:56,checks:28});
  assert.equal(plan.added,56);
  assert.equal(target.getItem(practiceKey),null);
  assert.equal(plan.confirm(),56);
  assert.deepEqual(practiceCount(target),plan.result);
  assert.equal(target.getItem(practiceKey),before);
  assert.throws(()=>plan.confirm(),/已变化/);
  const repeat=await previewPracticeImport(file(text),target);
  assert.equal(repeat.added,0);
  assert.equal(repeat.duplicates,56);
  assert.equal(repeat.confirm,null);
  assert.deepEqual(target.writes,[practiceKey]);
  assert.equal(target.getItem(original),'original');
  assert.equal(target.getItem(feedback),'private');
  assert.equal(target.getItem(original+'-before-import'),'recovery');
});
test('Restore overlapping histories in time order and retain repeated checks, wrong answers and hint timing',async()=>{
  const wrong={...event(5,'check'),answers:['3','1/8','1/8']},right=event(7,'check');
  const older=[event(1),event(2,'hint'),wrong,right,right];
  const m=memory([event(1),event(3,'tool'),right,event(8,'check','fraction',1)]);
  const data=await bundle(older);
  const plan=await previewPracticeImport(data,m);
  assert.equal(plan.added,3);
  assert.equal(plan.duplicates,2);
  plan.confirm();
  const timeline=practiceHistory(m);
  assert.deepEqual(timeline,[event(1),event(2,'hint'),event(3,'tool'),wrong,right,right,event(8,'check','fraction',1)]);
  const summary=summarize(timeline,'fraction',0);
  assert.equal(summary.count,3);
  assert.equal(summary.first,'首次未通过');
  assert.equal(summary.last,'最近一次填对');
  assert.match(summary.support,/检查前/);
  assert.match(practiceReport(timeline,'fraction'),/使用演示/);
  assert.equal((await previewPracticeImport(data,m)).added,0);
  const same=memory([right]);
  (await previewPracticeImport(await bundle([event(7,'hint'),right]),same)).confirm();
  assert.equal(practiceHistory(same)[0].kind,'hint');
  const conflict=memory([event(5,'check')]);
  await assert.rejects(previewPracticeImport(await bundle([wrong]),conflict),/无法确定先后/);
  assert.deepEqual(conflict.writes,[]);
  await assert.rejects(previewPracticeImport(await bundle([event(8),event(7)]),conflict),/时间顺序/);
});
test('Invalid, foreign, oversized or damaged data cannot replace or create records',async()=>{
  const target=memory([event(1)]),before=new Map(target.data);
  const valid=JSON.parse(await exportPracticeBackup(target));
  const {sha256,...source}=valid;
  const sign=payload=>JSON.stringify({...payload,sha256:hash(payload)});
  for(const entry of [{...event(2),kind:'other'}, {...event(3),name:'private'}, {...event(4),at:'yesterday'},
    {...event(4),id:'unknown'}, {...event(4),index:2}, {...event(4),via:'other'},
    {...event(5),answers:['1']}, {...event(5,'check'),answers:['1','姓名','1']},
    {...event(6,'check'),answers:['1']},event(7,'tool','land'),null]){
    await assert.rejects(previewPracticeImport(file(sign({...source,events:[entry]})),target));
  }
  for(const raw of ['', '文字回看','{}','[{}]',JSON.stringify({app:'math-explorer',version:2,state:{}}),
    JSON.stringify({...valid,version:3}),JSON.stringify({...valid,events:[event(2)]}),
    sign({...source,extra:'field'}),sign({...source,events:[]})]){
    await assert.rejects(previewPracticeImport(file(raw),target));
  }
  await assert.rejects(previewPracticeImport({size:MAX_BACKUP_BYTES+1},target),/50 MB/);
  await assert.rejects(previewPracticeImport(file(new Uint8Array([255])),target),/无法读取/);
  assert.deepEqual(target.data,before);
  assert.deepEqual(target.writes,[]);
  await assert.rejects(exportPracticeBackup(memory()),/还没有/);
});
test('Fail closed on unreadable local state, concurrent updates and quota failures even after preview',async()=>{
  const incoming=await bundle([event(2,'hint')]);
  for(const value of ['[] invalid','null','[{}]','{"format":"math-storage/lzw16-v1","data":"invalid"}']){
    const m=memory();
    m.data.set(practiceKey,value);
    await assert.rejects(exportPracticeBackup(m),/无法安全读取/);
    await assert.rejects(previewPracticeImport(incoming,m),/无法安全读取/);
    assert.equal(m.getItem(practiceKey),value);
    assert.deepEqual(m.writes,[]);
  }
  const m=memory([event(1)]);
  const plan=await previewPracticeImport(incoming,m);
  recordPractice({id:'land',index:0,kind:'open',via:'节点'},m);
  const changed=m.getItem(practiceKey);
  assert.throws(()=>plan.confirm(),/已变化/);
  assert.equal(m.getItem(practiceKey),changed);
  const retry=await previewPracticeImport(incoming,m);
  m.setItem=()=>{throw Error('quota');};
  assert.throws(()=>retry.confirm(),/未能写入/);
  assert.equal(m.getItem(practiceKey),changed);
});
test('Large compressed supplemental history is lossless and reimport does not rewrite storage',async()=>{
  const rows=Array.from({length:22000},(_,i)=>event(i,'check'));
  assert.ok(JSON.stringify(rows).length>COMPRESS_AT);
  const m=memory(),plan=await previewPracticeImport(await bundle(rows),m);
  plan.confirm();
  assert.equal(JSON.parse(m.getItem(practiceKey)).format,'math-storage/lzw16-v1');
  assert.deepEqual(practiceHistory(m),rows);
  assert.equal((await previewPracticeImport(file(await exportPracticeBackup(m)),m)).added,0);
  assert.deepEqual(m.writes,[practiceKey]);
  const worker=readFileSync(new URL('../dist/sw.js',import.meta.url),'utf8');
  for(const file of ['grade56-backup.js','grade56-backup-dialog.js'])assert.ok(worker.includes("'./"+file+"'"));
});
