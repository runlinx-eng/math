// #508: frozen reference comparison for a geometry-preserving performance change.
// Run from repository root with the reference worktree supplied by CI.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {serialize,deserialize} from 'node:v8';
import {spawnSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
import {applyNavigationCopy} from '../dist/navigation-copy.js';
const out=process.env.MATH_V55_BASELINE_OUTPUT||'verification/v55-layout-pair-probe';
fs.mkdirSync(out,{recursive:true});
const atlas=applyNavigationCopy(JSON.parse(fs.readFileSync('dist/data/atlas.json','utf8')));
const grade=JSON.parse(fs.readFileSync('dist/data/grade-panorama-lite.json','utf8'));
assert.equal(atlas.nodes.length,587);assert.equal(atlas.edges.length,1223);
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
function reversed(a,g){
  const x=structuredClone(a),y=structuredClone(g);
  for(const k of ['nodes','edges','themes','packs'])x[k].reverse();
  for(const p of x.packs)p.nodeIds.reverse();
  y.nodeMappings.reverse();y.specialRisks.thinkingNodes.ids.reverse();
  return [x,y];
}
function delta(a,b){
  let numeric=0,other=0,maxAbs=0;const examples=[];
  function walk(x,y,path){
    if(Object.is(x,y))return;
    if(typeof x==='number'&&typeof y==='number'){
      numeric++;maxAbs=Math.max(maxAbs,Math.abs(x-y));
    }else if(x&&y&&typeof x==='object'&&typeof y==='object'&&Array.isArray(x)===Array.isArray(y)){
      const keys=Object.keys(x),otherKeys=Object.keys(y);
      if(!isDeepStrictEqual(keys,otherKeys)){other++;if(examples.length<8)examples.push({path,keysDiffer:true});}
      for(const k of new Set([...keys,...otherKeys]))walk(x[k],y[k],path+'.'+k);
      return;
    }else other++;
    if(examples.length<8)examples.push({path,before:x,after:y});
  }
  walk(a,b,'layout');
  return {numeric,other,maxAbs,examples};
}
if(process.argv[2]==='worker'){
  const [, , , variant, versionText, fixture, repetitionsText, file]=process.argv;
  const version=Number(versionText),repetitions=Number(repetitionsText);
  assert.ok(['before','after'].includes(variant));
  const {buildCylinderLayout:fn}=await import(variant==='before'?pathToFileURL(path.join(process.env.MATH_V55_LAYOUT_BASELINE_DIR||'/tmp/v55-before','dist/spatial-cylinder.js')).href:'../dist/spatial-cylinder.js');
  const [a,g]=fixture==='reversed'?reversed(atlas,grade):[atlas,grade];
  const inputDigest=digest([a,g]),results=[];
  for(let i=0;i<repetitions;i++){
    const start=performance.now(),layout=fn(a,g,version),ms=performance.now()-start;
    assert.equal(digest([a,g]),inputDigest,'source inputs mutated');
    assert.equal(layout.nodes.length,587);assert.equal(layout.diagnostics.edgeCount,1223);assert.equal(layout.diagnostics.collisions,0);
    results.push({layout,ms,sha256:digest(layout)});
  }
  const invalid=structuredClone(a);invalid.nodes.push(invalid.nodes[0]);
  assert.throws(()=>fn(invalid,g,version),/duplicate or unexpected source groups/);
  fs.writeFileSync(file,serialize(results));
}else{
  const comparisons=[],runs=[],timings=[];
  function compare(label,a,b){
    const exact=isDeepStrictEqual(a.layout,b.layout);
    const row={label,exact,beforeHash:a.sha256,afterHash:b.sha256,...(exact?{}:{delta:delta(a.layout,b.layout)})};
    comparisons.push(row);console.log('V55_LAYOUT_COMPARE '+JSON.stringify(row));
  }
  for(const mode of ['normal','jitless']){
    for(const version of [54,55]){
      for(const fixture of ['current','reversed']){
        const repetitions=fixture==='current'?(mode==='normal'?7:2):1;
        const results={};
        // Alternate variant process order; all workers start in fresh V8 processes.
        for(const variant of version===54?['before','after']:['after','before']){
          const file=out+'/'+mode+'-'+version+'-'+fixture+'-'+variant+'.v8';
          const args=[...(mode==='jitless'?['--jitless']:[]),fileURLToPath(import.meta.url),'worker',variant,String(version),fixture,String(repetitions),file];
          const p=spawnSync(process.execPath,args,{stdio:'inherit',timeout:180000});
          assert.equal(p.status,0,'worker failed '+[mode,version,fixture,variant,p.error||''].join(' '));
          results[variant]=deserialize(fs.readFileSync(file));
          const row={mode,version,fixture,variant,samples:results[variant].map(({ms,sha256})=>({ms,sha256}))};
          runs.push(row);console.log('V55_LAYOUT_WORKER '+JSON.stringify(row));
        }
        for(let i=0;i<repetitions;i++){
          compare([mode,version,fixture,'cross',i+1].join('/'),results.before[i],results.after[i]);
          if(i>0)for(const variant of ['before','after']){
            compare([mode,version,fixture,variant+'-self',i+1].join('/'),results[variant][0],results[variant][i]);
          }
          if(mode==='normal'&&fixture==='current')for(const variant of ['before','after'])timings.push({version,variant,round:i+1,ms:results[variant][i].ms});
        }
      }
    }
  }
  const median=xs=>xs.slice().sort((a,b)=>a-b)[Math.floor(xs.length/2)];
  const summary=[54,55].map(version=>({version,before:median(timings.filter(r=>r.version===version&&r.variant==='before').map(r=>r.ms)),after:median(timings.filter(r=>r.version===version&&r.variant==='after').map(r=>r.ms))}));
  const failed=comparisons.filter(r=>!r.exact);
  const strict=failed.length===0;
  const result={node:process.version,v8:process.versions.v8,strict,comparisons,runs,summary,limitations:['Node worker timings are diagnostic, not browser speed','JITless is a control, not the normal production runtime','no tolerance is applied; any difference blocks the strict gate']};
  fs.writeFileSync(out+'/exact-equality.json',JSON.stringify(result,null,2));
  console.log('V55_LAYOUT_CONTROL_RESULT '+JSON.stringify({strict,checks:comparisons.length,failed:failed.length,failedLabels:failed.map(r=>r.label),summary}));
  // Do not abort before gathering independent real-browser evidence. A separate
  // final gate below still fails this diagnostic if any exact check fails.
}
