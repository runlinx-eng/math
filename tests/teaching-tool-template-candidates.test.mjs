import test from 'node:test';
import assert from 'node:assert/strict';
import {reference,buildTemplateCandidates,verifyReferenceBlobs} from '../scripts/teaching-tool-template-candidates.mjs';
import {inventory} from '../scripts/teaching-tool-inventory.mjs';
import {readFileSync} from 'node:fs';

const makeRow=s=>({kind:'native',key:s.nativeKey,sessionId:s.sessionId,index:s.index,nodeId:s.nodeId,scope:s.scope,type:s.original.type,op:s.original.op,mode:s.original.mode});
const fixture=()=>({native:reference.rows.map(makeRow),counts:{native:reference.rows.length}});
test('all recovered sample keys are distinct; only current stage3 main samples enter review',()=>{
  const i=fixture(),r=buildTemplateCandidates(i);
  assert.equal(r.counts.reference,27);assert.equal(r.counts.stage3Representatives,7);assert.equal(r.counts.referenceOnly,20);assert.equal(r.counts.approvedForMigration,0);
  assert.equal(r.review.length,7);assert.ok(r.review.every(x=>x.scope==='stage3-main'));
  assert.equal(new Set(reference.rows.map(x=>x.family)).size,8);
});
test('similar original variants are review leads, never automatic migration or non-main scope',()=>{
  const i=fixture(),r=i.native.find(x=>x.scope==='stage3-main');
  const extra={...r,key:'native:unreviewed:0',sessionId:'unreviewed',index:0};
  const excluded={...extra,key:'native:lower:0',sessionId:'lower',scope:'lower-primary'};
  i.native.push(extra,excluded);i.counts.native+=2;
  const out=buildTemplateCandidates(i);
  assert.equal(out.counts.similarVariantLeads,1);assert.equal(out.counts.approvedForMigration,0);
  assert.equal(out.review.find(x=>x.key===extra.key).status,'similar-variant-needs-independent-contract-review');
  assert.ok(!out.review.some(x=>x.key===excluded.key));
});
test('reject changed source, type, operation, mode, scope, missing or duplicate native positions',()=>{
  for(const field of ['nodeId','type','op','mode','scope']){const i=fixture();i.native[0][field]='changed';assert.throws(()=>buildTemplateCandidates(i),/mismatch/)}
  const missing=fixture();missing.native.pop();missing.counts.native--;assert.throws(()=>buildTemplateCandidates(missing),/mismatch/);
  const duplicate=fixture();duplicate.native.push(duplicate.native[0]);duplicate.counts.native++;assert.throws(()=>buildTemplateCandidates(duplicate),/duplicate/);
});
test('recovered preview and frozen source blobs match checkout',()=>verifyReferenceBlobs());
test('actual registered 1996 native and 1552 bridge positions are matched without grading changes',async()=>{
  const [{LESSONS},{TASKS,PRACTICE},{BRIDGES},{ensureB39Ready}]=await Promise.all([
    import('../dist/learning/catalog.js'),import('../dist/learning/tasks.js'),
    import('../dist/learning/bridges.js'),import('../dist/learning/phase4/async-batches.js')
  ]);
  await ensureB39Ready();
  const gradeData=JSON.parse(readFileSync(new URL('../dist/data/grade-panorama-lite.json',import.meta.url),'utf8'));
  const i=inventory({lessons:LESSONS,tasks:TASKS,practice:PRACTICE,bridges:BRIDGES,gradeData,thinkingIds:gradeData.specialRisks?.thinkingNodes?.ids||[]});
  assert.equal(i.counts.nodes,587);assert.equal(i.counts.native,1996);assert.equal(i.counts.bridge,1552);assert.equal(i.counts.bridgeSessions,776);
  const r=buildTemplateCandidates(i);
  assert.equal(r.counts.stage3Representatives,7);assert.equal(r.counts.referenceOnly,20);assert.equal(r.counts.approvedForMigration,0);
  assert.ok(r.review.every(x=>x.kind==='native'&&x.scope==='stage3-main'));
});
