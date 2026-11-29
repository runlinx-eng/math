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

// Snapshot of reviewed batches at main 4c8d23fc, not a claim of fresh browser
// execution, exhaustive learning paths, migration approval or human acceptance.
// Historical real-control receipts remain an independent, stronger evidence category.
// Each selector is constrained to the runtime stage3-main inventory and an expected count.
const reviewSnapshot='4c8d23fcc188827ed8280987376bf6cff2705d7b';
const typeIn=(r,...types)=>types.includes(r.type);
const keys=(...groups)=>new Set(groups.flatMap(([id,indices])=>indices.map(i=>'native:'+id+':'+i)));
const selects=set=>r=>set.has(r.key);
const batches=[
 {pr:413,head:'16635845890f1cb70f92904132542d76aba2f56f',run:46246841588,expected:11,select:r=>r.type==='x-fractioncase'&&['+','-'].includes(r.op)},
 {pr:418,head:'a97bab7e7d113c4273c5c55d99efdc0c3b2514c4',run:46241583913,expected:30,select:r=>typeIn(r,'x-r37-steps','x-r37-pair')},
 {pr:419,head:'0ef6632d2e2c7b3ef04319e628a87384debd00a3',run:46242537760,expected:22,select:r=>typeIn(r,'x-fdpboard','x-fracorder')},
 {pr:420,head:'66a383c6b5246978dffad2cf95d2f47423d57553',run:46245294414,expected:11,select:r=>r.type==='x-divtable'},
 {pr:421,head:'31a7a546637c3510d66eb397542164c12a016edd',run:46246884026,expected:12,select:r=>typeIn(r,'x-p24-grid','x-p24-read')},
 {pr:422,head:'6e22b555706859de2075e4c285fe7b73db60834b',run:46247759034,expected:9,select:r=>r.type==='x-scalechain'},
 {pr:423,head:'e54f70d61b7e30562705629f41d7e868cd4b069c',run:46251263660,expected:31,select:r=>r.type==='x-fractioncase'&&['*','/'].includes(r.op)||typeIn(r,'x-a30-pieces','x-s23-symmetry','x-s23-circle')},
 {pr:426,head:'16a0ff672bea1ca4becceef24155a983b03a8d09',run:46250781306,expected:36,select:selects(keys(
  ['decimalscale',[0,1,2]],['decimalplaces',[0,1,2]],['decimalwords',[0,2]],['shifttens',[0,1,2,3]],['shiftfine',[0,1,2]],
  ['factorlab',[1,2,3,4,5]],['primetest',[0,1,2]],['factoruse',[0,1,2]],['primeforest',[0,1,2,3]],['estimatecheck',[0,1,2]],['decimalestimate',[0,1,2]]
 ))},
 {pr:427,includes:[427,428],head:'4dbf4066ce600fc6dd8bf4568cb742f2364e5406',run:46253343889,expected:33,select:selects(keys(
 ['practicalmeasure',[1,2,3,4]],['temperaturechange',[0,1,2,3,4]],['roughmoney',[0,1,2]],['budgetchoices',[0,1,2,3]],['pctCalculate37',[1]],
 ['negativefirst',[0,1,2]],['negativecontext',[0,1,2]],['decimalsum',[0,1,2,3,4]],['storylarger',[0,1,2,3,4]]
 ))},
 {pr:430,head:'7e1d195cc830d0d5331ead715b36808c174afe12',run:46254087761,expected:18,select:selects(keys(
 ['parity',[0,1,2,3]],['evenhalves',[0,2]],['parityrules',[0,1,2,3]],
 ['sharesmallpart',[0,1,2]],['fractiondividewords',[0,2]],['mixedexchange',[0,1,2]]
 ))},
 {pr:431,head:'76512a1bc3f0ff9200c0587cfcaaf5f6cb316fbf',run:46254740970,expected:17,select:selects(keys(
 ['lperim',[0,1,2]],['rectsplit',[0,1,2]],['areaPerim',[0,1,2]],['circleArea',[0,1,2]],['prismFormulas',[1,2]],['netSurface',[0,1,2]]
 ))},
 {pr:432,head:'5e37e2d02a8dc92eff13b9114cecc0136b2bf20b',run:46255190460,expected:13,select:selects(keys(
 ['ownstudy',[1,2]],['studyplan',[0,2]],['mirrorfold',[0,1,2]],['triangleangles',[0,1,2]],['solidpictures',[0,1,2]]
 ))},
 {pr:433,head:'21bdecb77e51a54f3dc7e7b1daea0c92d9ae4e2b',run:46256304463,expected:16,select:selects(keys(
 ['bigproduct',[0,1,2]],['factorcode',[0,1,2,3]],['factoruse',[3,4]],['primetest',[3]],['decimalproduct',[0,1,2]],['decimaldivide',[0,1,2]]
 ))},
 {pr:434,head:'f1a19bd22d5481a814ae738777a71a975104c1b1',run:46256726167,expected:18,select:selects(keys(
 ['nonunitamount',[0,1,2]],['sharewholes',[0,1,2]],['twostep35',[0,2]],['proportion37',[3]],['proportionGraph37',[0]],['tenthtohundred',[1,3]],['fdpswitch',[0,1,3]],['mixedrename',[2]],['pctCalculate37',[0,2]]
 ))},
 {pr:435,head:'f321a7426eebb165e3467d7b3fec32d018cdceec',run:46257282837,expected:19,select:selects(keys(
 ['amounts',[0,1,2]],['visualeq',[0,1,2]],['hundredths',[0,1,2,3]],['decpercent',[0,1,2]],['ratios',[0,1]],['likelihood',[0]],['chance',[0,1,2]]
 ))},
 {pr:437,head:'a79222b844de8791376aa438501a4fe2ede8d5d6',run:46258089057,expected:5,select:selects(keys(
 ['decimalwords',[1]],['evenhalves',[1,3]],['factorlab',[0]],['practicalmeasure',[0]]
 ))},
 {pr:436,includes:[436,438],head:'00d2025b123bb940d79b40cfd55fb72308957c5d',run:46259000744,expected:31,select:selects(keys(
 ['nets',[0,1,2]],['foldprism',[0,2]],['capacity',[0,1,2]],['twostep35',[1]],['formula36',[0,1,2]],['proportionGraph37',[1]],['pctIdeas37',[2]],['recipeScale37',[2]],
 ['equivalent',[0,1,2]],['decimal',[0,1,2,3]],['quarters',[0,1]],['space',[0,1]],['hidden',[0,1,2]],['box',[0,1]]
 ))}
];
// All registered core positions now have a historical receipt or a merged reviewed contract.
const pendingBatch={expected:0,select:()=>false};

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
 // The historical evidence and newer merged review contracts are deliberately separate.
 const reviewed=new Map();
 for(const batch of batches){
  assert.match(batch.head,/^[a-f0-9]{40}$/);
  const positions=core.filter(batch.select);
  assert.equal(positions.length,batch.expected,'Core scope for PR #'+batch.pr);
  for(const r of positions){
   assert.ok(!seen.has(r.key)&&!reviewed.has(r.key),'Do not count the same core position twice: '+r.key);
   reviewed.set(r.key,batch.pr);
  }
 }
 // #423 actually tests 34 native positions, including three lower/other-stage
 // fraction-area positions. Do not promote them into the stage-3 core count.
 const outside423=inv.native.filter(r=>/^native:fractionarea:[012]$/.test(r.key));
 assert.equal(outside423.length,3);
 assert.ok(outside423.every(r=>r.scope!=='stage3-main'));
 assert.equal(reviewed.size,332);
 const pendingRows=core.filter(pendingBatch.select);
 assert.equal(pendingRows.length,pendingBatch.expected);
 const pendingKeys=pendingRows.map(r=>r.key),pendingSet=new Set(pendingKeys);
 for(const key of pendingKeys)assert.ok(!seen.has(key)&&!reviewed.has(key),'Pending candidate already accounted for: '+key);
 const groups=new Map();
 for(const r of core){
  const k=r.type+' | '+r.op+' | '+r.mode;
  const g=groups.get(k)||{type:r.type,op:r.op,mode:r.mode,total:0,historicalRealControls:0,mergedReviewed:0,pendingCandidates:0,remainingKeys:[]};
  g.total++;
  if(seen.has(r.key))g.historicalRealControls++;
  else if(reviewed.has(r.key))g.mergedReviewed++;
  else if(pendingSet.has(r.key))g.pendingCandidates++;
  else g.remainingKeys.push(r.key);
  groups.set(k,g);
 }
 const rows=[...groups.values()].sort((a,b)=>b.remainingKeys.length-a.remainingKeys.length||a.type.localeCompare(b.type)||a.op.localeCompare(b.op)||a.mode.localeCompare(b.mode));
 const historicalRealControls=rows.reduce((n,g)=>n+g.historicalRealControls,0),mergedReviewed=rows.reduce((n,g)=>n+g.mergedReviewed,0),pendingCandidates=rows.reduce((n,g)=>n+g.pendingCandidates,0),remaining=rows.reduce((n,g)=>n+g.remainingKeys.length,0);
 assert.equal(historicalRealControls,seen.size);
 assert.equal(mergedReviewed,reviewed.size);
 assert.equal(historicalRealControls+mergedReviewed+pendingCandidates+remaining,core.length);
 const remainingKeys=rows.flatMap(r=>r.remainingKeys);
 const partition=[...seen.keys(),...reviewed.keys(),...pendingKeys,...remainingKeys];
 assert.equal(pendingKeys.length,pendingCandidates);
 assert.equal(remainingKeys.length,remaining);
 assert.equal(remaining,0);
 assert.equal(pendingCandidates,0);
 assert.equal(historicalRealControls+mergedReviewed,400);
 assert.equal(new Set(partition).size,core.length,'Evidence, merged review, pending and review queue must be disjoint');
 assert.deepEqual([...partition].sort(),[...byKey.keys()].sort(),'Every registered core position belongs to exactly one ledger category');
 console.log('TEACHING_TOOL_CORE_QUEUE_SUMMARY '+JSON.stringify(rows.filter(r=>r.remainingKeys.length).map(({type,op,mode,remainingKeys})=>({type,op,mode,remaining:remainingKeys.length,firstKeys:remainingKeys.slice(0,3)}))));
 const dotScope=inv.native.filter(r=>r.type==='x-dotdraw'||r.type==='x-graphcompare'&&r.mode==='distributions').map(r=>({key:r.key,scope:r.scope}));
 console.log('TEACHING_TOOL_CORE_LEDGER '+JSON.stringify({snapshotMain:reviewSnapshot,counts:inv.counts,core:core.length,historicalRealControls,mergedReviewed,pendingCandidates,remainingWithoutListedReceiptOrPendingCandidate:remaining,manualVerified:false,receipts:receipts.map(({keys,...r})=>r),mergedBatches:batches.map(({select,...r})=>r),pendingBatch:{...pendingBatch,select:undefined},excludedFrom423Core:outside423.map(r=>({key:r.key,scope:r.scope})),dotScope}));
 console.log('TEACHING_TOOL_CORE_REVIEW_QUEUE '+JSON.stringify(rows));
 // Sorting is a review priority lead, not approval to change any mathematical model.
});
