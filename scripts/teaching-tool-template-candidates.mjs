// #378: read-only stage-3 template migration queue. Same type/op/mode is a lead, never automatic compatibility.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
const root=fileURLToPath(new URL('../',import.meta.url));
export const reference=JSON.parse(readFileSync(resolve(root,'docs/teaching-tools/20261129/reference.json'),'utf8'));
const variant=r=>JSON.stringify([r.type,r.op||'',r.mode||'']);
export function buildTemplateCandidates(inventory,manifest=reference){
  if(manifest.schema!=='math-teaching-tool-template-reference/1')throw Error('Unsupported template reference');
  if(!Array.isArray(inventory.native))throw Error('Native inventory missing');
  if(inventory.counts?.native!==inventory.native.length)throw Error('Native inventory count mismatch');
  const native=new Map(),samples=new Map(),groups=new Map();
  for(const r of inventory.native){
    if(r.kind!=='native'||r.key!==`native:${r.sessionId}:${r.index}`||native.has(r.key))throw Error('Invalid or duplicate native row '+r.key);
    native.set(r.key,r);
  }
  for(const s of manifest.rows){
    if(samples.has(s.nativeKey))throw Error('Duplicate sample '+s.nativeKey);
    const r=native.get(s.nativeKey);
    if(!r||r.nodeId!==s.nodeId||r.scope!==s.scope||r.sessionId!==s.sessionId||r.index!==s.index||variant(r)!==variant(s.original))throw Error('Source/variant/scope mismatch '+s.nativeKey);
    samples.set(s.nativeKey,s);
    if(s.scope==='stage3-main'){
      const k=variant(s.original),family=groups.get(k)||new Set();
      family.add(s.family);groups.set(k,family);
    }
  }
  const review=[],referenceOnly=[];
  for(const r of inventory.native){
    const s=samples.get(r.key),families=groups.get(variant(r));
    if(s&&r.scope!=='stage3-main'){referenceOnly.push({...r,previewId:s.previewId,family:s.family,status:'reference-only'});continue}
    if(r.scope!=='stage3-main'||!families)continue;
    review.push({...r,previewId:s?.previewId||null,families:[...families].sort(),status:s?'representative-needs-production-contract-review':'similar-variant-needs-independent-contract-review'});
  }
  return {schema:'math-teaching-tool-template-candidates/1',checkoutSha:inventory.checkoutSha||null,dirty:inventory.dirty??null,counts:{native:inventory.native.length,reference:manifest.rows.length,stage3Representatives:review.filter(r=>r.previewId).length,referenceOnly:referenceOnly.length,similarVariantLeads:review.filter(r=>!r.previewId).length,approvedForMigration:0},review,referenceOnly,limits:'Review queue only. Type/op/mode similarity is not compatibility. Never migrate bridge/practice rows or non-stage3-main rows from this report. Production events, original grades, task source, and State-v2 remain unchanged.'};
}
export function verifyReferenceBlobs(manifest=reference){
  for(const x of manifest.sourceBlobs){
    const sha=execFileSync('git',['hash-object','--',x.path],{cwd:root,encoding:'utf8'}).trim();
    // PR #524: two explicitly reviewed task-prompt edits. Do not rewrite the
    // archived reference, permit any other changed blob, or approve migration.
    const reviewedPromptOnly=x.path==='dist/learning/phase5/b17.js'&&
      x.sha==='fb5a7fcd8cde2e77d1dab82e018c70da37f776ba'&&
      sha==='1612a6904c2147bbc9b74ca2ccb13ea480a0e519';
    if(sha!==x.sha&&!reviewedPromptOnly)throw Error('Re-review changed source: '+x.path);
  }
  const html=readFileSync(resolve(root,manifest.preview.path));
  if(html.length!==manifest.preview.utf8Bytes)throw Error('Preview byte count mismatch');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  verifyReferenceBlobs();
  const data=JSON.parse(readFileSync(0,'utf8'));
  for(const [k,v] of Object.entries({nodes:587,native:1996,bridgeSessions:776,bridge:1552}))if(data.counts?.[k]!==v)throw Error('Runtime baseline differs: '+k);
  console.log(JSON.stringify(buildTemplateCandidates(data),null,2));
}
