// #378: one cross-batch coverage ledger, not learner or browser evidence.
// Every batch asserts its actual diagnostic specs against this ledger; the
// runtime 400-position audit independently compares its union to the exact
// current formal manifest intersection. A count alone cannot hide a duplicate.
import assert from 'node:assert/strict';

const groups=[
 {triArea:[0,1,2,3],foldprism:[0],chanceorder:[0,2],timebuilder:[0,1,2]},
 {factorlab:[1,2,3,4,5],factoruse:[0,1,2],primetest:[3],pointbuild:[0,1,2],pointaxes:[0,1,2],pointstory:[0,1],shapeaxes:[0,1,2,3,4,5,6],parityrules:[0,1,2,3]},
 {factorlab:[0],primetest:[0,1,2],factoruse:[3,4],factorcode:[0,1,2,3],primeforest:[0,1,2,3]},
 {decimalproduct:[0,1],decimaldivide:[0,1,2],wholefractions:[0],fdpswitch:[1],pctCalculate37:[0,2],pctFraction37:[1],decimalestimate:[0,1,2],estimatecheck:[0,1,2],decpercent:[0,1,2]},
 {mirrorfold:[0,1,2],foldprism:[1],netSurface:[0,1],prismFormulas:[1,2],circleArea:[0,1],nets:[0,1,2],pointread:[0,1,2],pointstory:[2]},
 {temperaturechange:[0,1,2,3,4],negativefirst:[0],negativecontext:[2],practicalmeasure:[1,2,3,4]},
 {formula36:[0,1,2],twostep35:[0,1,2],bigproduct:[2],rateWords37:[3],budgetchoices:[1,2,3],pctCalculate37:[1],roughmoney:[0,1,2]},
 {sharewholes:[0,1,2],triangleangles:[0,1,2],solidpictures:[0,1,2],decimalproduct:[2],proportionGraph37:[1],chanceorder:[1],chance:[0,1,2]},
 {circleparts:[0,1,2],evenhalves:[3,0],quarters:[1],tenthtohundred:[1,3],amounts:[2],hundredths:[1,2,3],parity:[0,1,3]},
 {ownstudy:[2,1,0],studyplan:[0,2,1]}
];
const keys=groups.map(group=>Object.entries(group).flatMap(([id,indices])=>indices.map(i=>id+':'+i)));
const expectedCounts=[10,28,14,19,17,11,15,15,15,6];
const sorted=xs=>[...xs].sort();
export function assertBatchCoverage(batch,actualKeys){
 assert.ok(Number.isInteger(batch)&&batch>=1&&batch<=10,'known batch');
 const expected=keys[batch-1];
 assert.equal(expected.length,expectedCounts[batch-1]);
 assert.equal(new Set(actualKeys).size,actualKeys.length,'duplicate diagnostic position in batch '+batch);
 assert.deepEqual(sorted(actualKeys),sorted(expected),'exact diagnostic positions in batch '+batch);
}
export function assertCoreFeedbackLedger(core,admitted){
 const all=keys.flat();
 assert.deepEqual(keys.map(xs=>xs.length),expectedCounts);
 assert.equal(all.length,150);
 assert.equal(new Set(all).size,150,'duplicate position across batches');
 const formal=core.filter(r=>admitted.get(r.key)?.adapter.startsWith('issue341-'));
 const legacy=core.filter(r=>admitted.has(r.key)&&!admitted.get(r.key).adapter.startsWith('issue341-'));
 const unbound=core.filter(r=>!admitted.has(r.key));
 assert.equal(core.length,400);
 assert.equal(formal.length,150);assert.equal(legacy.length,209);assert.equal(unbound.length,41);
 assert.deepEqual(sorted(all),sorted(formal.map(r=>r.sessionId+':'+r.index)),'ten diagnostic batches must equal current exact formal core positions');
 return {formalFeedbackDiagnosticPositions:all.length,formalFeedbackDiagnosticBatchCounts:expectedCounts.slice(),legacyFeedbackReviewPositions:legacy.length,unboundReviewPositions:unbound.length};
}
