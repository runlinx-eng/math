// Read-only inventory for #378: actual registered task positions, not UI acceptance.
// Run from a complete checkout: node scripts/teaching-tool-inventory.mjs
// The JSON goes to stdout; no production modules, source data or records are written.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {execFileSync} from 'node:child_process';

const root=fileURLToPath(new URL('../',import.meta.url));
const keyOf=(type,op,mode)=>[type,op,mode].filter(Boolean).join(' | ');
const str=x=>typeof x==='string'?x:'';
const scopes=['stage3-main','stage3-extension','lower-primary','thinking-unmapped','outside-primary','unmapped'];
export function inventory({lessons,tasks,practice,bridges,gradeData,thinkingIds=[]}){
  const mappings=new Map(gradeData.nodeMappings.map(x=>[x.nodeId,x.curriculum]));
  if(mappings.size!==gradeData.nodeMappings.length)throw Error('Duplicate grade mapping');
  const thinking=new Set(thinkingIds);
  function scope(id){
    const m=mappings.get(id);
    if(!m)return thinking.has(id)?'thinking-unmapped':'unmapped';
    if(m.primaryStages?.includes('stage-3')){
      const role=m.roles?.['stage-3'];
      if(role==='main')return 'stage3-main';
      if(role==='extension')return 'stage3-extension';
      throw Error('Unrecognized stage-3 role: '+id);
    }
    return m.primaryStages?.length?'lower-primary':'outside-primary';
  }
  const native=[],practiceRows=[],bridgeRows=[],keys=new Set();
  function row(kind,sessionId,index,nodeId,t,fromNodeId=null){
    const key=kind+':'+sessionId+':'+index;
    if(keys.has(key)||!t||typeof t.type!=='string'||!t.type)throw Error('Invalid or duplicate task position: '+key);
    keys.add(key);
    return {key,kind,sessionId,index,nodeId,scope:scope(nodeId),...(fromNodeId?{fromNodeId,fromScope:scope(fromNodeId)}:{}),type:t.type,op:str(t.op),mode:str(t.mode),variant:keyOf(t.type,str(t.op),str(t.mode))};
  }
  for(const [id,l] of Object.entries(lessons)){
    if(!l.topicId||!Array.isArray(tasks[id])||!tasks[id].length)throw Error('Missing native registration: '+id);
    tasks[id].forEach((t,i)=>native.push(row('native',id,i,l.topicId,t)));
    if(practice[id])practiceRows.push(row('practice',id,-1,l.topicId,practice[id]));
  }
  for(const id of Object.keys(tasks))if(!lessons[id])throw Error('Orphan native tasks: '+id);
  for(const id of Object.keys(practice))if(!lessons[id])throw Error('Orphan practice: '+id);
  for(const [id,b] of Object.entries(bridges)){
    if(!b.fromTopicId||!b.topicId||!Array.isArray(b.tasks)||!b.tasks.length)throw Error('Missing bridge registration: '+id);
    b.tasks.forEach((t,i)=>bridgeRows.push(row('bridge',id,i,b.topicId,t,b.fromTopicId)));
  }
  function counts(rows,field){
    const out=new Map();
    for(const r of rows){
      const k=r[field];
      const v=out.get(k)||{[field]:k,total:0,...Object.fromEntries(scopes.map(s=>[s,0]))};
      v.total++;v[r.scope]++;out.set(k,v);
    }
    return [...out.values()].sort((a,b)=>b.total-a.total||a[field].localeCompare(b[field]));
  }
  const nativeByType=counts(native,'type');
  return {
    schema:'math-teaching-tool-inventory/1',
    counts:{nodes:Object.keys(lessons).length,native:native.length,practice:practiceRows.length,bridgeSessions:Object.keys(bridges).length,bridge:bridgeRows.length,scope:Object.fromEntries(scopes.map(s=>[s,native.filter(r=>r.scope===s).length]))},
    nativeByType,
    coreByType:nativeByType.filter(r=>r['stage3-main']).sort((a,b)=>b['stage3-main']-a['stage3-main']||a.type.localeCompare(b.type)),
    nativeByVariant:counts(native,'variant'),
    practiceByType:counts(practiceRows,'type'),
    bridgeByType:counts(bridgeRows,'type'),
    native,practice:practiceRows,bridges:bridgeRows,
    limits:'Counts are exact registered positions, not template compatibility. Bridge scope uses target only for display; fromScope is separate. Practice clones and bridge reuse never add to native totals. No fourth-tier attribution, grade changes, migration, or quality verdict.'
  };
}
async function main(){
  const [{LESSONS},{TASKS,PRACTICE},{BRIDGES},{ensureB39Ready}]=await Promise.all([
    import('../dist/learning/catalog.js'),import('../dist/learning/tasks.js'),
    import('../dist/learning/bridges.js'),import('../dist/learning/phase4/async-batches.js')
  ]);
  await ensureB39Ready();
  const gradeData=JSON.parse(readFileSync(resolve(root,'dist/data/grade-panorama-lite.json'),'utf8'));
  const thinkingIds=gradeData.specialRisks?.thinkingNodes?.ids||[];
  const result=inventory({lessons:LESSONS,tasks:TASKS,practice:PRACTICE,bridges:BRIDGES,gradeData,thinkingIds});
  const sha=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
  const status=execFileSync('git',['status','--porcelain'],{cwd:root,encoding:'utf8'}).trim();
  // Keep historic baseline totals explicit; a mismatch demands investigation.
  const expected={nodes:587,native:1996,bridgeSessions:776,bridge:1552};
  for(const [k,v] of Object.entries(expected))if(result.counts[k]!==v)throw Error('Baseline differs: '+k+' '+result.counts[k]+' != '+v);
  console.log(JSON.stringify({...result,checkoutSha:sha,dirty:!!status},null,2));
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await main();
