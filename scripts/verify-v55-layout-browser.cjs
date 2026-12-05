// #508: actual V54/V55 geometry equality, not a screenshot approximation.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {isDeepStrictEqual}=require('node:util'),{createHash}=require('node:crypto');
const {chromium}=require('playwright');
const {newDesktopContext}=require('../tests/helpers/standard-desktop-viewport.cjs');
const out=process.env.MATH_V55_BASELINE_OUTPUT||'verification/v55-layout-pair-probe';
fs.mkdirSync(out,{recursive:true});
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
(async()=>{
  const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const result=[];
  try{
    for(const version of [54,55]){
      const groups={fresh:{before:[],after:[]},reload:{before:[],after:[]}};
      for(let round=1;round<=3;round++){
        const order=round%2?[['before',43828],['after',43827]]:[['after',43827],['before',43828]];
        for(const [variant,port] of order){
          const ctx=await newDesktopContext(browser,{serviceWorkers:'block',reducedMotion:'reduce'});
          try{
            const page=await ctx.newPage(),errors=[];
            page.on('pageerror',e=>errors.push(String(e)));
            for(const scenario of ['fresh','reload']){
              const response=scenario==='fresh'?await page.goto('http://127.0.0.1:'+port+'/?world=network&layout='+version+'#space'):await page.reload();
              assert.ok(response?.ok());
              await page.waitForFunction(v=>document.querySelector('#space-app.ready')&&window.mathSpace?.snapshot()?.networkVersion===v,version,{timeout:90000});
              const snap=await page.evaluate(()=>{
                const s=window.mathSpace.snapshot(),c=window.mathSpace.cylinder(),n=window.mathSpace.relativeNavigation();
                return {version:s.networkVersion,positions:s.positions,counts:s.counts,sectors:c.sectors,spines:c.spines,bridges:c.bridges,thinking:c.thinking,domainCounts:c.domainCounts,milestones:c.milestones,entries:n?.entries??null,ready:n?.ready??null};
              });
              assert.equal(snap.counts.nodes,587);assert.equal(snap.counts.edges,1223);assert.deepEqual(errors,[]);
              groups[scenario][variant].push(snap);
            }
          }finally{await ctx.close();}
        }
      }
      fs.writeFileSync(out+'/browser-'+version+'-snapshots.json',JSON.stringify(groups,null,2));
      for(const [scenario,group] of Object.entries(groups)){
        const compare=(label,a,b)=>{
          const exact=isDeepStrictEqual(a,b);
          let maxCoordinateDelta=0,changedObjects=0;
          if(!exact&&a.positions.length===b.positions.length){
            for(let i=0;i<a.positions.length;i++){
              const p=a.positions[i],q=b.positions[i];
              if(!isDeepStrictEqual(p,q))changedObjects++;
              if(p.key===q.key&&p.position.length===q.position.length)for(let j=0;j<p.position.length;j++)maxCoordinateDelta=Math.max(maxCoordinateDelta,Math.abs(p.position[j]-q.position[j]));
            }
          }
          const row={version,scenario,label,objects:a.positions.length,counts:a.counts,exact,beforeHash:digest(a),afterHash:digest(b),changedObjects,maxCoordinateDelta};
          result.push(row);console.log('V55_LAYOUT_BROWSER_COMPARE '+JSON.stringify(row));
        };
        for(let i=0;i<3;i++){
          compare('cross-'+(i+1),group.before[i],group.after[i]);
          if(i)for(const variant of ['before','after'])compare(variant+'-self-'+(i+1),group[variant][0],group[variant][i]);
        }
      }
    }
    const strict=result.every(r=>r.exact);
    fs.writeFileSync(out+'/browser-equivalence.json',JSON.stringify({strict,result},null,2));
    console.log('V55_LAYOUT_BROWSER_RESULT '+JSON.stringify({strict,checks:result.length,failed:result.filter(r=>!r.exact)}));
    assert.ok(strict,'actual browser map differs; no A/B or product promotion');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
