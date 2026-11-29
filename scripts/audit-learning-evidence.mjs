import {orderEvidenceExample} from './order-evidence-fixture.mjs';
import {areaEvidenceExample} from './area-evidence-fixture.mjs';
import {timeEvidenceExample} from './time-evidence-fixture.mjs';
import {timeUnitPartsEvidenceExample} from './time-unit-parts-evidence-fixture.mjs';
import {timeIdentityCardsEvidenceExample} from './time-identity-cards-evidence-fixture.mjs';
import {weekDayCardsEvidenceExample} from './week-day-cards-evidence-fixture.mjs';
import {pvbenchEvidenceExample} from './pvbench-evidence-fixture.mjs';
import {pvSavedEvidenceExample} from './pv-saved-evidence-fixture.mjs';
import {positiveOrderEvidenceExample} from './positive-order-evidence-fixture.mjs';
import {signedOrderEvidenceExample} from './signed-order-evidence-fixture.mjs';
import {wideShiftEvidenceExample} from './wideshift-evidence-fixture.mjs';
import {paperLabEvidenceExample} from './paperlab-evidence-fixture.mjs';
// Read-only, source-derived task interaction and evidence capability inventory.
// Capability is not verified learner mastery or individual browser validation.
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {LESSONS} from '../dist/learning/catalog.js';
import {TASKS,defaultModel,validModel,inspect,exampleModel} from '../dist/learning/tasks.js';
import {BRIDGES,sessionTasks,sourceBridge} from '../dist/learning/bridges.js';
import {ensureB39Ready} from '../dist/learning/phase4/async-batches.js';
import {thinkingGuide} from '../dist/learning/thinking-feedback.js';
import {EVIDENCE_ADAPTERS,createEvidenceAdapterRegistry} from '../dist/learning/evidence-adapters.js';
import {fractionEvidenceExample} from './fraction-evidence-fixture.mjs';
import {joinStoryEvidenceExample} from './joinstory-evidence-fixture.mjs';
import {fracShareEvidenceExample} from './fracshare-evidence-fixture.mjs';
import {mixedTradeEvidenceExample} from './mixedtrade-evidence-fixture.mjs';
import {scaleChainEvidenceExample} from './scalechain-evidence-fixture.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const currentCli=process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href&&process.argv[2]==='--current';
const out=resolve(root,currentCli?'verification/current-learning-evidence-audit':'verification/learning-evidence-audit');
const json=p=>JSON.parse(readFileSync(resolve(root,p),'utf8'));
const assert=(ok,reason)=>{if(!ok)throw Error(reason);};
const sort=(a,b)=>String(a).localeCompare(String(b),'en');
const sorted=o=>Object.fromEntries(Object.entries(o).sort(([a],[b])=>sort(a,b)));
const write=(name,data)=>writeFileSync(resolve(out,name),JSON.stringify(data,null,2)+'\n');
export const registeredExampleFor=(task,context,adapter)=>adapter.id==='signed-order'?signedOrderEvidenceExample(task,context):adapter.id==='positive-order'?positiveOrderEvidenceExample(task,context):adapter.id==='pv-saved'?pvSavedEvidenceExample(task,context):adapter.id==='pvbench'?pvbenchEvidenceExample(task):adapter.id==='fraction'?fractionEvidenceExample(task):adapter.id==='joinstory'?joinStoryEvidenceExample(task):adapter.id==='scalechain'?scaleChainEvidenceExample(task):adapter.id==='fracshare'?fracShareEvidenceExample(task):adapter.id==='mixedtrade'?mixedTradeEvidenceExample(task):adapter.id==='paperlab'?paperLabEvidenceExample(task):adapter.id==='wideshift'?wideShiftEvidenceExample(task):adapter.id==='time-unit-parts'?timeUnitPartsEvidenceExample(task):adapter.id==='time-identity-cards'?timeIdentityCardsEvidenceExample(task):adapter.id==='week-day-cards'?weekDayCardsEvidenceExample(task):adapter.id.startsWith('time-')?timeEvidenceExample(task):adapter.id==='area-edge'?exampleModel(task):adapter.id.startsWith('area-')?areaEvidenceExample(task):adapter.id==='order'?orderEvidenceExample(task):exampleModel(task);

// The imported API returns an in-memory report. Only the unchanged CLI path
// below writes the production audit files. Explicitly injected registries are
// simulations, never formal approval or evidence-review-manifest mutations.
export async function auditLearningEvidence({adapters=EVIDENCE_ADAPTERS,
 guideFor=thinkingGuide,exampleFor=registeredExampleFor,recordFor=null,currentFormalBindingFor=null}={}){
 if(typeof guideFor!=='function'||typeof exampleFor!=='function'||
    (recordFor!==null&&typeof recordFor!=='function')||
    (currentFormalBindingFor!==null&&typeof currentFormalBindingFor!=='function'))throw new TypeError('Invalid audit fixture providers');
 const registry=createEvidenceAdapterRegistry(adapters);
 if(registry.adapters.some(adapter=>'submitted' in adapter&&typeof adapter.submitted!=='function'))
  throw new TypeError('Invalid submitted contract');
 const explicit=adapters!==EVIDENCE_ADAPTERS||guideFor!==thinkingGuide||
  exampleFor!==registeredExampleFor||recordFor!==null||currentFormalBindingFor!==null;
const atlas=json('dist/data/atlas.json');
const source=json('dist/data/math.json');
const thinking=json('docs/spatial-learning/thinking-source-map.json');
await ensureB39Ready();
// This is the real dispatch ownership implemented in phase4/engine.js.
// The model module is a validator family, NOT automatically a teaching adapter.
const engines=await Promise.all(Array.from({length:38},(_,i)=>i+2).map(async n=>{
 const batch='B'+String(n).padStart(2,'0');
 const module=await import('../dist/learning/'+(n<=5?'phase4/':'phase5/')+'b'+String(n).padStart(2,'0')+'-model.js');
 return {batch,module};
}));
const owners=new Map();
for(const {batch,module} of engines)for(const type of module.TYPES||[]){
 assert(!owners.has(type),'Multiple validator owners: '+type);
 owners.set(type,batch);
}
const nodeById=new Map(source.nodes.map(n=>[n.id,n]));
const mpByNode=new Map();
for(const group of thinking.groups||[])for(const n of group.nodes)mpByNode.set(n.id,group.code);
for(const n of thinking.untagged||[])mpByNode.set(n.id,null);
assert(source.nodes.length===nodeById.size,'Duplicate source nodes');
assert(atlas.edges.length===1223,'Unexpected source edge count; investigate instead of adjusting data');
assert(mpByNode.size===50,'Thinking source catalogue changed');
const rows=[],unknown=[],risk=[];
const seen=new Set();
function visit(kind,sessionId,index,task,nodeId,relatedNodeId=null){
 const id=kind+':'+sessionId+':'+index;
 assert(!seen.has(id),'Duplicate task identifier '+id);
 seen.add(id);
 assert(task&&typeof task.type==='string','Missing task type '+id);
 const owner=task.type.startsWith('x-')?owners.get(task.type)||null:'native-legacy';
 let model,valid=false,checked=false,error=null;
 try{
  model=defaultModel(task);
  valid=validModel(task,model)===true;
  // Only exercise the actual grader; do not infer success from a blank model.
  if(valid){const verdict=inspect(task,model);checked=typeof verdict?.correct==='boolean';}
 }catch(e){error=String(e.message||e);}
 const history=Array.isArray(model?.history);
 const board=model?.board&&typeof model.board==='object';
 const fields=model&&typeof model==='object'?Object.keys(model).sort(sort):[];
 const freeText=fields.filter(k=>/^(prose|explanation|reflection|reason|justification|argument|why|note|notes)$/i.test(k) && typeof model[k]==='string');
 const guide=kind==='native'?guideFor(task,{sessionId,index}):null;
 // Each registered family retains its own exact native binding and replay.
 // Fixtures exercise real actions; the existing grader/solver remains unchanged.
 // Some original workpieces store counts/remaining at the top level. Only a
 // reviewed binding and successful independent replay establish A, not a board key.
 const context={sessionId,index};
 // Current formal source binding is independent of successful original Check
 // replay. It must never promote a task to A or claim a replay was executed.
 const currentFormalBinding=kind==='native'&&currentFormalBindingFor!==null&&currentFormalBindingFor(task,context)===true;
 const selected=kind==='native'?registry.resolve(task,context).match?.adapter:null;
 let verifiedAdapter=null;
 if(selected){
  const example=exampleFor(task,context,selected);
  // A full-record contract must never silently fall back to plain replay.
  // Existing registered adapters have no submitted export and keep their
  // original replay-only fixture path. Candidate contracts retain submitted.
  const proof=typeof selected.submitted==='function'
   ?recordFor&&selected.submitted(task,example,recordFor(task,example,context,selected),context)
   :selected.replay(task,example,context);
  if(proof)verifiedAdapter=selected;
 }
 const verifiedReplay=!!verifiedAdapter;
 let level,reason;
 if(!owner||!valid||!checked||error){level='E';reason='Unknown validator, invalid default model, or grader not inspectable';}
 else if(verifiedReplay){level='A';reason='Explicit native task with source-bound strict mathematics replay and current-submission regression';}
 else if(freeText.length){level='D';reason='Model includes ungraded free explanation; automatic reasoning mastery unsupported';}
 else if(board||fields.some(k=>['selected','filled','rows','counts','heights','cuts','mark','points','shapes','tiles','pieces'].includes(k))){
  level='B';reason='Inspectable workpiece/model state, no full event replay proven by this audit';
 }else if(history){level='E';reason='History field found but replay contract not independently verified';}
 else {level='C';reason='Final model/result can be graded; no intermediate workpiece proven';}
 const sourceKnown=nodeById.has(nodeId);
 const sourceLink=kind==='native'
  ?LESSONS[sessionId]?.topicId===nodeId
  :BRIDGES[sessionId]?.fromTopicId===nodeId&&BRIDGES[sessionId]?.topicId===relatedNodeId&&!!sourceBridge(sessionId,atlas);
 const tagged=kind==='native'&&!!guide;
 const row={id,kind,nodeId,relatedNodeId,sessionId,index,type:task.type,validatorOwner:owner,
  validator:owner==='native-legacy'?'dist/learning/tasks.js#inspect':'dist/learning/phase4/engine.js#inspectExtra -> '+owner,
  modelFields:fields,defaultModelValid:valid,graderCallable:checked,hasHistory:history,
  replayVerified:verifiedReplay,evidenceAdapter:verifiedAdapter?.id||null,intermediateModel:!!board||fields.some(k=>['selected','filled','rows','counts','heights','cuts','mark','points','shapes','tiles','pieces'].includes(k)),
  finalAnswerOnly:level==='C',freeTextFields:freeText,evidenceLevel:level,evidenceReason:reason,
  sourceMapped:sourceKnown&&sourceLink,sourceEvidence:kind==='native'?'LESSONS[sessionId].topicId':'BRIDGES[id].fromTopicId/topicId + sourceBridge(id,atlas)',
  sourceThinkingCode:mpByNode.get(nodeId)||null,
  optionalThinkingGuide:tagged,thinkingGuideBinding:tagged?sessionId+':'+index:null,
  thinkingFeedbackBinding:kind==='native'&&(verifiedReplay||currentFormalBinding||(sessionId==='structure34'&&index===3)),
  ...(currentFormalBindingFor!==null?{currentFormalBinding}:{}),
  crossCourseReuseRisk:false,
  uncertainty:error||(!sourceLink?'Unverified source mapping':(!owner?'Missing validator ownership':(history&&!verifiedReplay?'History replay not established':null)))};
 rows.push(row);
 if(!row.sourceMapped||!owner||!valid||!checked)unknown.push({id,reason:row.uncertainty||row.evidenceReason});
}
for(const id of Object.keys(LESSONS).sort(sort)){
 const nodeId=LESSONS[id].topicId;
 assert(nodeById.has(nodeId),'Native session missing source node '+id);
 const tasks=sessionTasks(id);
 assert(Array.isArray(tasks)&&tasks.length,'Missing native tasks '+id);
 tasks.forEach((t,i)=>visit('native',id,i,t,nodeId));
}
for(const id of Object.keys(BRIDGES).sort(sort)){
 const b=BRIDGES[id],tasks=sessionTasks(id);
 assert(Array.isArray(tasks)&&tasks.length,'Missing bridge tasks '+id);
 tasks.forEach((t,i)=>visit('bridge',id,i,t,b.fromTopicId,b.topicId));
}
rows.sort((a,b)=>sort(a.id,b.id));
const native=rows.filter(r=>r.kind==='native'),bridge=rows.filter(r=>r.kind==='bridge');
assert(new Set(native.map(r=>r.nodeId)).size===source.nodes.length,'Not all nodes have native tasks');
assert(new Set(native.map(r=>r.sessionId)).size===Object.keys(LESSONS).length,'Native session count mismatch');
assert(new Set(bridge.map(r=>r.sessionId)).size===Object.keys(BRIDGES).length,'Bridge count mismatch');
const types=new Map(),families=new Map(),typeOwners=new Map();
for(const r of rows){
 if(!types.has(r.type))types.set(r.type,[]);
 types.get(r.type).push(r);
 if(!families.has(r.validatorOwner||'unresolved'))families.set(r.validatorOwner||'unresolved',[]);
 families.get(r.validatorOwner||'unresolved').push(r);
 if(!typeOwners.has(r.type))typeOwners.set(r.type,new Set());
 typeOwners.get(r.type).add(r.validatorOwner);
}
for(const t of [...types.keys()]){
 const sessions=new Set(types.get(t).filter(r=>r.kind==='native').map(r=>r.sessionId));
 if(sessions.size>1){
  for(const r of types.get(t))if(r.kind==='native')r.crossCourseReuseRisk=true;
  risk.push({type:t,sessionCount:sessions.size,taskCount:types.get(t).length,
   reason:'Same task.type in multiple native courses; method tags must be explicitly scoped'});
 }
}
const counts=rs=>({tasks:rs.length,nodes:new Set(rs.map(r=>r.nodeId)).size,
 sessions:new Set(rs.map(r=>r.sessionId)).size,native:rs.filter(r=>r.kind==='native').length,
 bridge:rs.filter(r=>r.kind==='bridge').length});
const byType=[...types].sort(([a],[b])=>sort(a,b)).map(([type,rs])=>({type,...counts(rs),
 owners:[...new Set(rs.map(r=>r.validatorOwner))].sort(sort),
 evidenceLevels:sorted(Object.fromEntries(['A','B','C','D','E'].map(k=>[k,rs.filter(r=>r.evidenceLevel===k).length]))),
 historyTasks:rs.filter(r=>r.hasHistory).length,replayVerifiedTasks:rs.filter(r=>r.replayVerified).length,
 crossCourseReuseRisk:rs.some(r=>r.crossCourseReuseRisk)}));
const byFamily=[...families].sort(([a],[b])=>sort(a,b)).map(([family,rs])=>({
 family,...counts(rs),types:[...new Set(rs.map(r=>r.type))].sort(sort),
 historyTasks:rs.filter(r=>r.hasHistory).length,
 verifiedReplayTasks:rs.filter(r=>r.replayVerified).length,
 status:'validator ownership only; teaching adapter requires per-interaction review'
}));
const levels=Object.fromEntries(['A','B','C','D','E'].map(level=>{
 const rs=native.filter(r=>r.evidenceLevel===level);
 return [level,{...counts(rs),percent:Number((rs.length/native.length*100).toFixed(2))}];
}));
const summary={schema:'math-learning-interaction-evidence/1',basis:'Live source modules with B39 loaded; static capability audit, not learner/browser proof',
 sourceNodes:source.nodes.length,sourceEdges:atlas.edges.length,sourceThinkingNodes:mpByNode.size,
 nativeSessions:new Set(native.map(r=>r.sessionId)).size,nativeCoreTasks:native.length,
 bridgeSessions:new Set(bridge.map(r=>r.sessionId)).size,bridgeTasks:bridge.length,
 uniqueInteractionTypes:types.size,validatorFamilies:families.size,
 proposedTeachingAdapterFamilies:'not determined; requires semantic review beyond validator module identity',
 evidenceLevelsNative:levels,unknownTaskCount:unknown.length,
 crossCourseReusedTypes:risk.length,
 historyTasksNative:native.filter(r=>r.hasHistory).length,
 replayVerifiedTasksNative:native.filter(r=>r.replayVerified).length,
 guideBindingsNative:native.filter(r=>r.optionalThinkingGuide).length,
 caution:'A is a source-bound strict mathematical replay capability of the individually reviewed registered adapters at exact native positions, not learner mastery. B/C/D remain conservative model-shape proxies; grader ownership is not a teaching adapter family.'};
if(explicit){
 summary.classificationScope='PROPOSED_SIMULATION_NOT_FORMAL_APPROVAL';
 summary.formalStrictAGranted=0;
 summary.caution='Explicit injected-registry simulation only; no formal A grant. '+summary.caution;
}
const report=[
 '# 587 节点：交互类型与数学证据只读审计','',
 '复现：node scripts/audit-learning-evidence.mjs；Node 22；先动态装载 B39。不是 587 节点 Chromium 逐项点击。','',
 '| 指标 | 实测 |','| --- | ---: |',
 ...['sourceNodes','sourceEdges','sourceThinkingNodes','nativeSessions','nativeCoreTasks','bridgeSessions','bridgeTasks','uniqueInteractionTypes','validatorFamilies','historyTasksNative','replayVerifiedTasksNative','unknownTaskCount','crossCourseReusedTypes'].map(k=>'| '+k+' | '+summary[k]+' |'),
 '','## 核心任务证据级别（能力的保守静态分类，不代表学生已掌握）','',
 '| 级别 | 任务数 | 占核心任务 |','| --- | ---: | ---: |',
 ...Object.entries(levels).map(([k,v])=>'| '+k+' | '+v.tasks+' | '+v.percent+'% |'),
 '','## 判题器所有权家族（不是已确认教学适配器数量）','',
 '| 模块 | 核心任务 | 关联题 | task.type 数 |','| --- | ---: | ---: | ---: |',
 ...byFamily.map(f=>'| '+f.family+' | '+f.native+' | '+f.bridge+' | '+f.types.length+' |'),
 '','## 准入边界','',
 '- 可选引导必须明确绑定 sessionId + index + task.type，不能按类型全局贴标签。',
 '- A 需要对操作事件合法性、回放、中间状态、当前提交一致性做独立测试。',
 '- B 只描述当前作品；C 不能从答对推断方法；D 的自由解释需教研；E 先核查。',
 '- 776 组关联练习另计，不并入 1,996 道原生核心题。修改作品后过期反馈须自动撤销。',
 '- 本工具没有自动证明所有拥有 history 字段的类型具备严格回放；原判题器和 v2 记录完全不变。',
 '- 适配器数量需要结合交互语义复审；目前的 validatorFamilies 是模型模块层面的可复用底座，不是可上线思维适配器数量。',
 '','## 开发优先级（按数学交互家族逐题复核）','',
 '1. 保持已有严格证据的负样本、来源隔离和过期反馈测试；MP 标签只依据实际来源，不按控件传播。',
 '2. 按数学交互家族复核 history、board 和事件契约，不按预设题数拆分；每个绑定分别核对原生位置、源节点、完整任务指纹和数学规则，不预先承诺全覆盖。',
 '3. C 类先加明确课次映射的可选思考引导，不生成自动方法掌握反馈。',
 '4. D/E 逐题核查已有事件能否支持独立数学回放；自由解释、缺少过程或契约未验证的题目保留原分类，不通过答案或样例补造过程。',
 '5. 每个 PR 的最终提交分别通过 Node、真实 Chromium 双桌面视口及相关 P10 数据安全回归；合并后的 main 再独立验收，等待 CI 时继续准备其他独立家族。'
];
if(explicit)report.splice(0,3,'# 显式候选审计模拟（未授 A）','',
 '本报告来自显式传入的适配器与原始证据；默认 CLI 不启用此列表，不写正式 manifest。');
return {summary,rows,byType,byFamily,unknown,risk,report};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
if(process.argv.length>2&&!currentCli)throw Error('Use --current for live regression or no argument for historical audit');
// Current mode observes the actual formal guide and binding route, but keeps
// only the legacy replay registry. No original candidate Check is fabricated.
const currentRoute=currentCli?(await import('../dist/learning/issue341-formal-source-routing.js')).createIssue341ManifestGatedRouting(
 (await import('../dist/learning/issue341-formal-admissions.js')).ISSUE341_FORMAL_MANIFEST):null;
const currentFamilyIds=new Set(currentRoute?.adapters.map(a=>a.id)||[]);
const inputs=currentCli?{guideFor:currentRoute.guide,
 currentFormalBindingFor:(task,context)=>{
  const match=currentRoute.registry.resolve(task,context).match;
  return currentFamilyIds.has(match?.adapter.id)&&match.binding.strictAApproved===true;
 }}:(await import('./issue341-formal-audit-inputs.mjs')).loadIssue341FormalAuditInputs({
 legacyExampleFor:registeredExampleFor,legacyRecordFor:()=>null
});
const {summary,rows,byType,byFamily,unknown,risk,report}=await auditLearningEvidence(inputs);
const nativeA=rows.filter(row=>row.kind==='native'&&row.evidenceLevel==='A');
const added=nativeA.filter(row=>row.evidenceAdapter?.startsWith('issue341-'));
if(currentCli){
 const manifest=json('docs/spatial-learning/evidence-review-manifest.json');
 const key=r=>r.sessionId+':'+r.index;
 const legacy=manifest.tasks.filter(r=>!r.adapter.startsWith('issue341-')).map(key).sort(sort);
 const formal=manifest.tasks.filter(r=>r.adapter.startsWith('issue341-')).map(key).sort(sort);
 const guided=manifest.tasks.map(key).sort(sort);
 assert(legacy.length===813&&JSON.stringify(nativeA.map(key).sort(sort))===JSON.stringify(legacy),'Current legacy replay coverage changed');
 assert(formal.length===949&&JSON.stringify(rows.filter(r=>r.currentFormalBinding).map(key).sort(sort))===JSON.stringify(formal),'Current exact formal bindings changed');
 assert(JSON.stringify(rows.filter(r=>r.optionalThinkingGuide).map(key).sort(sort))===JSON.stringify(guided),'Current explicit guide positions changed');
 assert(JSON.stringify(rows.filter(r=>r.thinkingFeedbackBinding).map(key).sort(sort))===JSON.stringify(guided),'Current explicit feedback bindings changed');
 assert(rows.filter(r=>r.kind==='bridge').every(r=>!r.currentFormalBinding&&!r.optionalThinkingGuide&&!r.thinkingFeedbackBinding&&!r.replayVerified),'Associated tasks must not inherit native evidence');
 assert(rows.every(row=>row.defaultModelValid&&row.graderCallable&&row.sourceMapped),'Current task/validator/source inventory failed');
 summary.classificationScope='CURRENT_REGRESSION_LEGACY_REPLAY_ONLY';
 delete summary.formalStrictAGranted;
 summary.currentFormalBindings=formal.length;
 summary.historicalFormalAdmissions=949;
 summary.historicalOriginalChecksReplayed=0;
 summary.caution='Current regression: 813 legacy replay fixtures, 949 additional exact formal source bindings, and 1762 explicit guide/feedback bindings. Binding is not replay or successful submitted feedback. Current submitted-evidence checks are reported separately. No historical Check ZIP was replayed.';
 report.splice(0,3,'# 当前题目与数学证据回归（813项现行回放）','',
  '本次不读取或复演历史949项原始Check。来源及当前提交保护另验；历史准入未撤销。不是全量历史证据复核。');
 report[3]='复现：node scripts/audit-learning-evidence.mjs --current；Node 22；先动态装载 B39。';
}else{
 if(nativeA.length!==1762||added.length!==949||
  new Set(added.map(row=>row.sessionId+':'+row.index)).size!==949)
  throw Error('Formal #341 A-E classification did not verify 949 exact original Checks');
 delete summary.classificationScope;
 delete summary.formalStrictAGranted;
 summary.caution=summary.caution.replace(
  /^Explicit injected-registry simulation only; no formal A grant\. /,
  'Formal #341 sources use restored original Check/submitted contracts. ');
 report.splice(0,3,'# 正式数学证据分类：原813 + 新增839（仅原生）','',
  '复用原始完整 Check 记录与准确来源，不代表学生掌握或新增方法标签。');
}
mkdirSync(out,{recursive:true});
write('tasks.json',{schema:summary.schema,rows});
write('types.json',{rows:byType});
write('validator-families.json',{rows:byFamily});
write('uncertain.json',{rows:unknown});
write('cross-course-risks.json',{rows:risk});
write('summary.json',summary);
writeFileSync(resolve(out,'REPORT.md'),report.join('\n')+'\n');
console.log('LEARNING_EVIDENCE_AUDIT '+JSON.stringify(summary));
}
