// #378: historical, SHA-bound native-browser receipts versus the current stage-3 main inventory.
// A receipt means one specific automated path ran at its historical checkout, not human acceptance,
// all-path verification, or successful execution on today's checkout. Unlisted tasks may have other evidence.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inventory} from '../scripts/teaching-tool-inventory.mjs';

const receipts=[
  {
    "pr": 411,
    "run": 46229752261,
    "job": 141242922936,
    "checkout": "c9efefba19eb218c362eb3a1598b867bd48ca5d7",
    "expected": 55,
    "keys": [
      "native:unitcopies:0",
      "native:unitcopies:1",
      "native:unitcopies:2",
      "native:wholefractions:0",
      "native:wholefractions:1",
      "native:wholefractions:2",
      "native:wholefractions:3",
      "native:wholefractions:4",
      "native:manycopies:0",
      "native:manycopies:1",
      "native:manycopies:2",
      "native:recutnames:0",
      "native:recutnames:1",
      "native:recutnames:2",
      "native:samenames:0",
      "native:samenames:1",
      "native:samenames:2",
      "native:simplestparts:0",
      "native:simplestparts:2",
      "native:tenthtohundred:0",
      "native:tenthtohundred:2",
      "native:decimalnames:1",
      "native:mixedrename:0",
      "native:mixedrename:1",
      "native:repeatfraction:0",
      "native:repeatfraction:1",
      "native:repeatfraction:2",
      "native:chanceorder:0",
      "native:chanceorder:1",
      "native:chanceorder:2",
      "native:foldprism:1",
      "native:ratioShare37:0",
      "native:ratioShare37:1",
      "native:ratioShare37:2",
      "native:ratioDivide37:0",
      "native:ratioDivide37:1",
      "native:ratioDivide37:2",
      "native:linequestions:0",
      "native:linequestions:1",
      "native:linequestions:2",
      "native:timebuilder:0",
      "native:timebuilder:1",
      "native:timebuilder:2",
      "native:pointmove:0",
      "native:pointmove:1",
      "native:pointmove:2",
      "native:gridmotion:0",
      "native:gridmotion:1",
      "native:gridmotion:2",
      "native:flipandmove:0",
      "native:flipandmove:1",
      "native:flipandmove:2",
      "native:axisrules:0",
      "native:axisrules:1",
      "native:axisrules:2"
    ]
  },
  {
    "pr": 412,
    "run": 46230624642,
    "job": 141245446705,
    "checkout": "2f961f6a0b5d0465f2f7a82c1dfecb2ba16fa3bd",
    "expected": 11,
    "keys": [
      "native:readscales:0",
      "native:readscales:1",
      "native:readscales:2",
      "native:readscales:3",
      "native:readscales:4",
      "native:decimalunits:0",
      "native:decimalunits:1",
      "native:decimalunits:2",
      "native:unitstories:0",
      "native:unitstories:1",
      "native:unitstories:2"
    ]
  },
  {
    "pr": 415,
    "run": 46238361553,
    "job": 141269437662,
    "checkout": "986291e63aafcaf42082a25b217541ebd48e1aea",
    "expected": 2,
    "keys": [
      "native:ownstudy:0",
      "native:studyplan:1"
    ]
  }
];

test('stage-3 core template review ledger: exact registered positions and independent historical browser receipts',async()=>{
 const [{LESSONS},{TASKS,PRACTICE},{BRIDGES},{ensureB39Ready}]=await Promise.all([
  import('../dist/learning/catalog.js'),import('../dist/learning/tasks.js'),
  import('../dist/learning/bridges.js'),import('../dist/learning/phase4/async-batches.js')
 ]);
 await ensureB39Ready();
 const gradeData=JSON.parse(readFileSync(new URL('../dist/data/grade-panorama-lite.json',import.meta.url),'utf8'));
 const inv=inventory({lessons:LESSONS,tasks:TASKS,practice:PRACTICE,bridges:BRIDGES,gradeData,thinkingIds:gradeData.specialRisks?.thinkingNodes?.ids||[]});
 assert.equal(inv.counts.native,1996);assert.equal(inv.counts.bridge,1552);
 const core=inv.native.filter(r=>r.scope==='stage3-main'),byKey=new Map(core.map(r=>[r.key,r]));
 assert.equal(core.length,400);assert.equal(byKey.size,core.length);
 const seen=new Map();
 for(const receipt of receipts){
  assert.match(receipt.checkout,/^[a-f0-9]{40}$/);
  assert.equal(receipt.keys.length,receipt.expected);
  for(const key of receipt.keys){
   assert.ok(byKey.has(key),'Receipt must match a currently registered core native position: '+key);
   assert.ok(!seen.has(key),'Duplicate receipt position: '+key);
   seen.set(key,receipt.pr);
  }
 }
 assert.equal(seen.size,68);
 // In-progress branches are review leads only; never count them as passing.
 const pending=r=>r.type==='x-fractioncase'&&['+','-'].includes(r.op)?413:null;
 const groups=new Map();
 for(const r of core){
  const k=r.type+' | '+r.op+' | '+r.mode;
  const g=groups.get(k)||{type:r.type,op:r.op,mode:r.mode,total:0,historicalRealControls:0,pendingCandidates:0,remainingKeys:[]};
  g.total++;
  if(seen.has(r.key))g.historicalRealControls++;
  else if(pending(r))g.pendingCandidates++;
  else g.remainingKeys.push(r.key);
  groups.set(k,g);
 }
 const rows=[...groups.values()].sort((a,b)=>b.remainingKeys.length-a.remainingKeys.length||a.type.localeCompare(b.type)||a.op.localeCompare(b.op)||a.mode.localeCompare(b.mode));
 const historicalRealControls=rows.reduce((n,g)=>n+g.historicalRealControls,0),pendingCandidates=rows.reduce((n,g)=>n+g.pendingCandidates,0),remaining=rows.reduce((n,g)=>n+g.remainingKeys.length,0);
 assert.equal(historicalRealControls,seen.size);
 assert.equal(historicalRealControls+pendingCandidates+remaining,core.length);
 const pendingKeys=core.filter(r=>!seen.has(r.key)&&pending(r)).map(r=>r.key);
 const remainingKeys=rows.flatMap(r=>r.remainingKeys);
 const partition=[...seen.keys(),...pendingKeys,...remainingKeys];
 assert.equal(pendingKeys.length,pendingCandidates);
 assert.equal(remainingKeys.length,remaining);
 assert.equal(new Set(partition).size,core.length,'Evidence, pending and review queue must be disjoint');
 assert.deepEqual([...partition].sort(),[...byKey.keys()].sort(),'Every registered core position belongs to exactly one ledger category');
 console.log('TEACHING_TOOL_CORE_QUEUE_SUMMARY '+JSON.stringify(rows.filter(r=>r.remainingKeys.length).map(({type,op,mode,remainingKeys})=>({type,op,mode,remaining:remainingKeys.length,firstKeys:remainingKeys.slice(0,3)}))));
 const dotScope=inv.native.filter(r=>r.type==='x-dotdraw'||r.type==='x-graphcompare'&&r.mode==='distributions').map(r=>({key:r.key,scope:r.scope}));
 console.log('TEACHING_TOOL_CORE_LEDGER '+JSON.stringify({counts:inv.counts,core:core.length,historicalRealControls,pendingCandidates,remainingWithoutListedReceiptOrPendingCandidate:remaining,manualVerified:false,receipts:receipts.map(({keys,...r})=>r),dotScope}));
 console.log('TEACHING_TOOL_CORE_REVIEW_QUEUE '+JSON.stringify(rows));
 // Sorting is a review priority lead, not approval to change any mathematical model.
});
