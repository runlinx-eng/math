// #508: former guide-only entry point now runs the retirement and compatibility contract.
const fs=require('node:fs'),path=require('node:path'),{chromium}=require(process.env.MATH_PLAYWRIGHT_MODULE||'playwright');
const {checkGuideRetirement}=require('./helpers/guide-retirement-browser.cjs');
const out=path.resolve(__dirname,'../verification/spatial-guide-walk');
const checks=[],errors=[],check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label);};
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({headless:true,executablePath:process.env.MATH_BROWSER_EXECUTABLE,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  await checkGuideRetirement(browser,{base:process.env.MATH_OVERVIEW_BASE||'http://127.0.0.1:43827/',out,check,errors,layouts:[53],detailed:false});
  check(errors.length===0,'no uncaught browser errors');
  fs.writeFileSync(path.join(out,'guide-results.json'),JSON.stringify({checks,errors,childTrial:false,retired:true},null,2));
  console.log(JSON.stringify({passed:checks.length,errors}));
 }catch(error){fs.writeFileSync(path.join(out,'guide-results.json'),JSON.stringify({checks,errors,failed:String(error),childTrial:false},null,2));console.error(error.stack);process.exitCode=1;}
 finally{await browser.close();}
})().catch(error=>{console.error(error.stack);process.exitCode=1;});
