// #378: exact 400 native task positions, original first render and diagnostic leads.
// This is a static presentation audit, not real-browser, human or child acceptance.
// The original model, task, controls and grading are never changed by this audit.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {inventory} from '../scripts/teaching-tool-inventory.mjs';
import {LESSONS} from '../dist/learning/catalog.js';
import {TASKS,PRACTICE,defaultModel,exampleModel,validModel,inspect,voxels} from '../dist/learning/tasks.js';
import {BRIDGES} from '../dist/learning/bridges.js';
import {ensureB39Ready} from '../dist/learning/phase4/async-batches.js';
import {isExtra} from '../dist/learning/phase4/engine.js';
import {renderExtra} from '../dist/learning/phase4/view-engine.js';
const sha=s=>createHash('sha256').update(s).digest('hex');
const root=new URL('../',import.meta.url);
const load=p=>readFileSync(new URL(p,root),'utf8');
const coreTypes=new Set(['equivalent','grid','line','match','fill','unit','cube-plan','irregular']);
function extractFunction(source,name){
 const marker='function '+name+'(',start=source.indexOf(marker),end=source.indexOf('\nfunction ',start+marker.length);
 assert.ok(start>=0&&end>start,'original controller function '+name);
 return source.slice(start,end);
}
function makeOriginalRenderer(source,{includeDataViews=false}={}){
 const helpers=['btn','num','entry',...(includeDataViews?['tally']:[])].map(name=>{
  const lines=source.split('\n').filter(line=>line.startsWith('const '+name+'='));
  assert.equal(lines.length,1,'original helper '+name);return lines[0];
 }).join('\n');
 const escLine=source.split('\n').find(line=>line.startsWith('const $=s=>document.querySelector(s),esc='));
 assert.ok(escLine,'original esc helper');
 // The arrow referring to document is never invoked by widgets; no DOM is mocked as a real browser.
 const dataHelpers=includeDataViews?['sourceData','chartHTML','countControls'].map(name=>extractFunction(source,name)).join('\n'):'';
 const fn=new Function('isExtra','renderExtra','voxels','a','spread','view',escLine+'\n'+helpers+'\n'+dataHelpers+'\nreturn ('+extractFunction(source,'widgets')+');');
 return fn(isExtra,renderExtra,voxels,{view:'task'},0,'');
}
function readControls(html){
 const rows=[];
 // Intentionally an HTML attribute inventory, not an accessibility-tree or visual layout claim.
 for(const match of html.matchAll(/<([a-z][\w:-]*)\b([^<>]*)>/gi)){
  const tag=match[1].toLowerCase(),attrs=match[2],a=key=>attrs.match(new RegExp('(?:^|\\s)'+key+'="([^"]*)"'))?.[1];
  const op=a('data-x')??a('data-do'),field=a('data-xfield')??a('data-field'),height=a('data-height'),name=a('data-name');
  if(op===undefined&&field===undefined&&height===undefined&&name===undefined&&!['button','input','select','textarea'].includes(tag))continue;
  const label=a('aria-label')??a('title')??null,disabled=/(?:^|\s)disabled(?:\s|=|$)/i.test(attrs)||a('aria-disabled')==='true';
  rows.push({tag,action:op??null,field:field??(height!==undefined?'height.'+height:name!==undefined?'name.'+name:null),label,disabled});
 }
 return rows;
}
function distinct(xs){return [...new Set(xs.filter(x=>x!==null))].sort();}
function inspectMarkup(html){
 const controls=readControls(html),active=controls.filter(c=>!c.disabled),actions=distinct(active.map(c=>c.action)),fields=distinct(active.map(c=>c.field));
 const risks=[];
 // These are leads only. A real graphical, keyboard or staged action may explain them.
 if(!active.length)risks.push('no-enabled-html-control');
 if(/\b(?:NaN|Infinity|undefined)\b/.test(html))risks.push('non-finite-or-undefined-token');
 if(/(?:width|height)[:=]["']?\s*-\d/.test(html))risks.push('negative-dimension-token');
 if(fields.length>10||actions.length>12)risks.push('many-distinct-inputs-or-actions');
 return {htmlBytes:Buffer.byteLength(html),controlCount:controls.length,enabledCount:active.length,actions,fields,firstControls:active.slice(0,8),risks};
}
test('markup audit keeps disabled controls, repeated tokens and suspicion separate',()=>{
 const html='<button data-x="step" disabled>wait</button><button data-x="move" aria-label="移动">move</button><input data-xfield="value"><button data-do="move">again</button>';
 const result=inspectMarkup(html);assert.equal(result.controlCount,4);assert.equal(result.enabledCount,3);assert.deepEqual(result.actions,['move']);assert.deepEqual(result.fields,['value']);assert.deepEqual(result.risks,[]);
 assert.deepEqual(inspectMarkup('<div>NaN</div>').risks,['no-enabled-html-control','non-finite-or-undefined-token']);
});
test('#378 exact core inventory, actual initial and restored markup, static risk leads and independent acceptance',async()=>{
 await ensureB39Ready();
 const grade=JSON.parse(load('dist/data/grade-panorama-lite.json')),inv=inventory({lessons:LESSONS,tasks:TASKS,practice:PRACTICE,bridges:BRIDGES,gradeData:grade,thinkingIds:grade.specialRisks?.thinkingNodes?.ids||[]});
 assert.equal(inv.counts.native,1996);assert.equal(inv.counts.bridge,1552);
 const core=inv.native.filter(row=>row.scope==='stage3-main');assert.equal(core.length,400);assert.equal(new Set(core.map(row=>row.key)).size,400);
 const controller=load('dist/learning/learn.js'),original=makeOriginalRenderer(controller);
 // #438 may not yet be merged on the initial audit branch. Record whether the
 // current controller has the new read-only presentation; do not synthesize it.
 const record=controller.includes('function originalOperationRows(')?new Function('voxels','return ('+extractFunction(controller,'originalOperationRows')+');')(voxels):null;
 const rows=[],hard=[];
 for(const row of core){
  const t=TASKS[row.sessionId][row.index],before=JSON.stringify(t),base={...row,prompt:t.prompt??'',taskSha256:sha(before),renderPath:isExtra(t)?'renderExtra':'learn.js widgets',realBrowserVerifiedByThisAudit:false,manualVerified:false,learningThinkingVerified:false};
  try{
   if(!isExtra(t))assert.ok(coreTypes.has(t.type),'unexpected original core type '+t.type);
   const m=defaultModel(t),raw=JSON.stringify(m);
   assert.ok(validModel(t,m),'fresh model valid');
   assert.equal(inspect(t,m).correct,false,'fresh work is incomplete');
   const render=x=>isExtra(t)?renderExtra(t,x):original(t,x);
   const html=render(m);assert.ok(typeof html==='string'&&html.length>0,'actual first render exists');assert.equal(JSON.stringify(m),raw,'render does not mutate fresh state');
   const fresh=inspectMarkup(html);
   const example=exampleModel(t),saved=JSON.stringify(example),restored=JSON.parse(saved);
   assert.ok(validModel(t,restored),'diagnostic example serializes');
   const htmlDone=render(restored);assert.ok(typeof htmlDone==='string'&&htmlDone.length>0,'restored diagnostic render exists');
   assert.equal(JSON.stringify(restored),saved,'render does not mutate restored state');assert.equal(JSON.stringify(t),before,'render does not mutate source task');
   const done=inspectMarkup(htmlDone),risks=[...fresh.risks];
   // Completed scenes may intentionally expose no controls. Report, do not classify as initial blockage.
   if(done.risks.includes('non-finite-or-undefined-token'))risks.push('restored-non-finite-or-undefined-token');
   if(done.risks.includes('negative-dimension-token'))risks.push('restored-negative-dimension-token');
   if(record&&!isExtra(t)){
    const rr=record(t,m,false);assert.equal(JSON.stringify(m),raw,'original read-only record does not mutate model');
    assert.ok(rr.length,'original core read-only record present');base.originalRecordPresent=true;
   }else if(!isExtra(t))base.originalRecordPresent=false;
   rows.push({...base,initial:fresh,restoredDiagnostic:done,risks:distinct(risks),staticStatus:risks.length?'risk-lead':'rendered-no-rule-hit'});
  }catch(err){const error=String(err?.message??err);hard.push({key:row.key,error});rows.push({...base,staticStatus:'render-or-contract-error',error,risks:[]});}
 }
 const statusCounts=Object.fromEntries(['risk-lead','rendered-no-rule-hit','render-or-contract-error'].map(k=>[k,rows.filter(r=>r.staticStatus===k).length]));
 const byType=Object.fromEntries([...new Set(rows.map(r=>r.type))].sort().map(type=>[type,rows.filter(r=>r.type===type).length]));
 const head=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),summary={schema:'math-core-static-review/1',checkoutSha:head,inventoryCounts:inv.counts,core:rows.length,types:Object.keys(byType).length,variants:new Set(rows.map(r=>r.variant)).size,statusCounts,originalRecordInstalled:!!record,realBrowserVerifiedByThisAudit:0,manualVerified:0,learningThinkingVerified:0,limits:'Static actual renderer only. The saved example is diagnostic, not student work. Rule hits are leads, not confirmed defects; no rule hit is not UX approval. Scope excludes extension, practice and bridges. Re-run after final candidate merge.'};
 const out=new URL('verification/teaching-tool-core-overall-review/',root);mkdirSync(out,{recursive:true});
 writeFileSync(new URL('summary.json',out),JSON.stringify({...summary,byType},null,2)+'\n');
 writeFileSync(new URL('positions.json',out),JSON.stringify(rows,null,2)+'\n');
 writeFileSync(new URL('risk-leads.json',out),JSON.stringify(rows.filter(r=>r.staticStatus!=='rendered-no-rule-hit'),null,2)+'\n');
 console.log('TEACHING_TOOL_CORE_OVERALL_REVIEW '+JSON.stringify(summary));
 console.log('TEACHING_TOOL_CORE_OVERALL_RISK_LEADS '+JSON.stringify(rows.filter(r=>r.staticStatus!=='rendered-no-rule-hit').map(r=>({key:r.key,type:r.type,risks:r.risks,error:r.error}))));
 assert.equal(rows.length,400);assert.deepEqual(hard,[],'Actual renderer/contract errors, not heuristic risk flags');
});

 
// #378 next scope: 470 stage-3 extension positions. Keep this inventory and
// diagnostic rendering report separate from the 400 core positions. No UX
// acceptance, re-admission, mathematical evidence promotion or learner data.
test('#378 extension first-pass exact native inventory and original markup risk leads',async()=>{
 await ensureB39Ready();
 const grade=JSON.parse(load('dist/data/grade-panorama-lite.json'));
 const inv=inventory({lessons:LESSONS,tasks:TASKS,practice:PRACTICE,bridges:BRIDGES,gradeData:grade,thinkingIds:grade.specialRisks?.thinkingNodes?.ids||[]});
 assert.deepEqual(inv.counts.scope,{'stage3-main':400,'stage3-extension':470,'lower-primary':731,'thinking-unmapped':184,'outside-primary':211,unmapped:0});
 assert.equal(inv.counts.native,1996);assert.equal(inv.counts.practice,587);assert.equal(inv.counts.bridge,1552);
 const ext=inv.native.filter(r=>r.scope==='stage3-extension'),core=inv.native.filter(r=>r.scope==='stage3-main');
 assert.equal(ext.length,470);assert.equal(new Set(ext.map(r=>r.key)).size,470);
 const coreTypesInScope=new Set(core.map(r=>r.type)),coreVariants=new Set(core.map(r=>r.variant));
 const manifest=JSON.parse(load('docs/spatial-learning/evidence-review-manifest.json'));
 const entries=new Map(manifest.tasks.map(r=>['native:'+r.sessionId+':'+r.index,r]));
 assert.equal(entries.size,manifest.tasks.length,'existing native source bindings are unique');
 const controller=load('dist/learning/learn.js'),original=makeOriginalRenderer(controller,{includeDataViews:true});
 const rows=[],hard=[];
 for(const row of ext){
  const t=TASKS[row.sessionId][row.index],before=JSON.stringify(t),entry=entries.get(row.key);
  const sourceRecord=entry?{adapter:entry.adapter,nodeId:entry.nodeId,type:entry.type,taskHash:entry.taskHash,identityMatches:entry.nodeId===row.nodeId&&entry.type===row.type}:null;
  const base={...row,prompt:t.prompt??'',lessonTitle:LESSONS[row.sessionId]?.title??null,taskSha256:sha(before),
   sourceRecord,sharedTypeWithCore:coreTypesInScope.has(row.type),sharedVariantWithCore:coreVariants.has(row.variant),
   renderPath:isExtra(t)?'renderExtra':'learn.js widgets',realBrowserVerifiedByThisAudit:false,manualVerified:false,
   coreContractOrReceiptTransferred:false,checkAndNextOperated:false,learnerMasteryVerified:false};
  try{
   const m=defaultModel(t),raw=JSON.stringify(m);
   assert.ok(validModel(t,m),'fresh model valid');
   const freshCheck=inspect(t,m);assert.equal(typeof freshCheck?.correct,'boolean','original inspector returns a verdict');
   assert.equal(JSON.stringify(m),raw,'inspector does not mutate initial model');
   const render=x=>isExtra(t)?renderExtra(t,x):original(t,x);
   const html=render(m);assert.ok(typeof html==='string'&&html.length>0,'actual first widget render exists');
   assert.equal(JSON.stringify(m),raw,'render does not mutate initial state');
   const fresh=inspectMarkup(html);
   // The legacy renderer has draggable cut positions, bars and direct count
   // inputs as well as named fields; inventory the actual attributes separately.
   const specialControls=distinct([...html.matchAll(/\s(data-(?:cut|bar|picture|count-input|dimension))="([^"]*)"/g)].map(x=>x[1]+':'+x[2]));
   const example=exampleModel(t),saved=JSON.stringify(example),restored=JSON.parse(saved);
   assert.ok(validModel(t,restored),'diagnostic example serializes');
   const restoredCheck=inspect(t,restored);
   assert.equal(typeof restoredCheck?.correct,'boolean','diagnostic inspection returns a verdict');
   const restoredHTML=render(restored);assert.ok(typeof restoredHTML==='string'&&restoredHTML.length>0,'restored diagnostic widget render exists');
   assert.equal(JSON.stringify(restored),saved,'inspection and render do not mutate restored model');
   assert.equal(JSON.stringify(t),before,'source task is unchanged');
   const done=inspectMarkup(restoredHTML),risks=[...fresh.risks];
   if(freshCheck.correct)risks.push('fresh-model-already-passes-original-inspector');
   if(!restoredCheck.correct)risks.push('diagnostic-example-not-accepted');
   if(sourceRecord&&!sourceRecord.identityMatches)risks.push('source-binding-identity-needs-review');
   if(done.risks.includes('non-finite-or-undefined-token'))risks.push('restored-non-finite-or-undefined-token');
   if(done.risks.includes('negative-dimension-token'))risks.push('restored-negative-dimension-token');
   rows.push({...base,initial:fresh,specialControls,restoredDiagnostic:done,
    originalInspector:{freshCorrect:freshCheck.correct,diagnosticCorrect:restoredCheck.correct,freshFeedback:typeof freshCheck.feedback==='string'?freshCheck.feedback:null},
    risks:distinct(risks),staticStatus:risks.length?'risk-lead':'rendered-no-rule-hit'});
  }catch(err){
   const error=String(err?.message??err);
   hard.push({key:row.key,type:row.type,error});
   rows.push({...base,staticStatus:'render-or-contract-error',error,risks:[]});
  }
 }
 const groups=[...new Set(rows.map(r=>r.type))].sort().map(type=>{
  const members=rows.filter(r=>r.type===type);
  const ranked=[...members.filter(r=>r.staticStatus!=='rendered-no-rule-hit'),...members.filter(r=>r.staticStatus==='rendered-no-rule-hit')];
  // Select leads and distinct variants first, then fill to at most three.
  // Selection alone is never evidence of completed review.
  const proposedSampleKeys=[],seenVariants=new Set();
  for(const r of ranked)if(proposedSampleKeys.length<3&&!seenVariants.has(r.variant)){seenVariants.add(r.variant);proposedSampleKeys.push(r.key);}
  for(const r of ranked)if(proposedSampleKeys.length<3&&!proposedSampleKeys.includes(r.key))proposedSampleKeys.push(r.key);
  return {type,count:members.length,variants:distinct(members.map(r=>r.variant)),sharedTypeWithCore:coreTypesInScope.has(type),
   keys:members.map(r=>r.key),riskKeys:members.filter(r=>r.staticStatus!=='rendered-no-rule-hit').map(r=>r.key),proposedSampleKeys};
 }).sort((a,b)=>b.riskKeys.length-a.riskKeys.length||b.count-a.count||a.type.localeCompare(b.type));
 const statusCounts=Object.fromEntries(['risk-lead','rendered-no-rule-hit','render-or-contract-error'].map(k=>[k,rows.filter(r=>r.staticStatus===k).length]));
 const riskCounts={};for(const row of rows)for(const risk of row.risks)riskCounts[risk]=(riskCounts[risk]||0)+1;
 const checkoutSha=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
 const summary={schema:'math-extension-static-review/1',checkoutSha,inventoryCounts:inv.counts,scope:'stage3-extension',registeredPositions:ext.length,inventoryRows:rows.length,
  sourceNodes:new Set(rows.map(r=>r.nodeId)).size,types:groups.length,variants:new Set(rows.map(r=>r.variant)).size,
  sharedCoreTypePositions:rows.filter(r=>r.sharedTypeWithCore).length,sharedCoreVariantPositions:rows.filter(r=>r.sharedVariantWithCore).length,
  extensionPractice:inv.practice.filter(r=>r.scope==='stage3-extension').length,
  extensionTargetBridgePositions:inv.bridges.filter(r=>r.scope==='stage3-extension').length,
  priorSourceBindingRows:rows.filter(r=>r.sourceRecord).length,statusCounts,riskCounts,
  realBrowserVerifiedByThisAudit:0,manualVerified:0,learnerMasteryVerified:0,
  limits:'Registered native positions only. Original widget HTML and diagnostic model render, not a mounted browser or accessible layout. The real Check, Next, event order, hidden controls, free explanation and child understanding require separate review. Static hits are leads, not confirmed defects; no hit is not UX approval. Shared types/variants and old source bindings do not transfer core review or historical real-control receipts. Practice/bridges are excluded from native totals.'};
 const out=new URL('verification/teaching-tool-extension-overall-review/',root);mkdirSync(out,{recursive:true});
 for(const [file,data] of [['summary.json',summary],['positions.json',rows],['risk-leads.json',rows.filter(r=>r.staticStatus!=='rendered-no-rule-hit')],['mechanisms.json',groups]])
  writeFileSync(new URL(file,out),JSON.stringify(data,null,2)+'\n');
 console.log('TEACHING_TOOL_EXTENSION_OVERALL_REVIEW '+JSON.stringify(summary));
 console.log('TEACHING_TOOL_EXTENSION_RISK_LEADS '+JSON.stringify(rows.filter(r=>r.staticStatus!=='rendered-no-rule-hit').map(r=>({key:r.key,type:r.type,risks:r.risks,error:r.error}))));
 console.log('TEACHING_TOOL_EXTENSION_MECHANISMS '+JSON.stringify(groups.map(g=>({type:g.type,count:g.count,riskKeys:g.riskKeys,proposedSampleKeys:g.proposedSampleKeys}))));
 assert.equal(rows.length,470);assert.equal(groups.reduce((n,g)=>n+g.count,0),470);
 assert.deepEqual(hard,[],'Static render/contract execution errors are distinct from heuristic leads');
});
