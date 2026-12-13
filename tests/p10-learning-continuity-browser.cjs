// P10 real browser: actual mathematical controls + persisted localStorage + SW.
// Results are technical evidence, not Mac, child or independent teaching review.
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.MATH_PLAYWRIGHT_MODULE||'playwright');
const out=path.resolve(__dirname,'../verification/p10-learning-continuity');
const base='http://127.0.0.1:43827/';
const checks=[],errors=[];
const check=(yes,label)=>{if(!yes)throw Error(label);checks.push(label);};
const read=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('math-explorer-v2')));
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce',serviceWorkers:'allow'});
 const page=await ctx.newPage();
 page.on('pageerror',e=>errors.push(String(e)));
 const waitLesson=async(id='equivalent')=>page.waitForFunction(id=>window.mathLesson?.snapshot()?.id===id,id);
 const picture=async name=>page.screenshot({path:path.join(out,name+'.png')});
 try{
  await page.goto(base+'learn.html#equivalent');
  await page.evaluate(()=>localStorage.removeItem('math-explorer-v2'));
  await page.reload();await waitLesson();
  // #378: exact unbound non-grid control within the existing real P10 path.
  // Confirm the scope and absence of admission independently of the feedback UI.
  const grade=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../dist/data/grade-panorama-lite.json'),'utf8'));
  const manifest=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../docs/spatial-learning/evidence-review-manifest.json'),'utf8'));
  const unboundSource=await page.evaluate(async()=>{
   const {LESSONS}=await import('./learning/catalog.js');
   const {sessionTaskFor}=await import('./learning/bridges.js');
   const {id,index}=mathLesson.snapshot();
   return {id,index,nodeId:LESSONS[id].topicId,type:sessionTaskFor(id,index).type};
  });
  check(unboundSource.id==='equivalent'&&unboundSource.index===0&&unboundSource.nodeId==='mt_Ep7TDFuYUa'&&unboundSource.type==='equivalent','#378 exact native non-grid source');
  const curriculum=grade.nodeMappings.find(x=>x.nodeId===unboundSource.nodeId)?.curriculum;
  check(curriculum?.primaryStages?.includes('stage-3')&&curriculum.roles?.['stage-3']==='main','#378 stage-3 main scope');
  check(!manifest.tasks.some(x=>x.sessionId===unboundSource.id&&x.index===unboundSource.index),'#378 no reviewed admission for target position');
  const noSourceFeedback=async label=>{
   check(await page.locator('#thinking-guide').count()===0&&await page.locator('#thinking-feedback').count()===0,'#378 unbound source has neither guide nor strict feedback: '+label);
  };
  await noSourceFeedback('blank');
  check(await page.locator('#scene>.learning-region').evaluateAll(els=>JSON.stringify(els.map(e=>e.id))===JSON.stringify(['learning-problem','learning-interaction','learning-check','learning-next'])),'fixed four-region learning layout');
  const other=await ctx.newPage();
  await other.goto(base+'learn.html#equivalent');
  await other.waitForFunction(()=>window.mathLesson?.snapshot()?.id==='equivalent');
  await page.locator('#actions [data-do="check"]').click();
  let state=await read(page);
  check(state.lessons.equivalent.cases[0].attempts.length===1,'first real incorrect submission persisted');
  await noSourceFeedback('wrong Check');
  const before=await page.evaluate(()=>localStorage.getItem('math-explorer-v2'));
  await other.locator('[data-do="row-part"][data-row="0"][data-index="1"]').click();
  check((await other.locator('#storage-warning').innerText()).includes('已停止保存'),'stale learning tab shows a blocking warning');
  check(await page.evaluate(()=>localStorage.getItem('math-explorer-v2'))===before,'stale tab did not overwrite real stored attempt');
  await picture('01-concurrent-save-protected');
  await other.close();

  await page.locator('#actions [data-do="hint"]').click();
  for(const [row,index] of [[0,1],[1,2],[2,3]])
   await page.locator('#work [data-do="row-part"][data-row="'+row+'"][data-index="'+index+'"]').click();
  check(await page.locator('#scene').getAttribute('data-stage')==='recheck','editing removes stale check state');
  await page.reload();await waitLesson();
  check(await page.locator('#scene').getAttribute('data-stage')==='recheck','refresh restores corrected unsubmitted work');
  state=await read(page);
  check(state.lessons.equivalent.cases[0].attempts.length===1&&state.lessons.equivalent.cases[0].support===true,'wrong attempt and hint history survive refresh');
  await noSourceFeedback('corrected but not submitted after reload');
  await page.locator('#actions [data-do="check"]').click();
  check(await page.locator('#scene').getAttribute('data-stage')==='passed','corrected math submission passes original grader');
  check((await read(page)).lessons.equivalent.cases[0].attempts.length===2,'both submissions remain in real storage');
  await picture('02-recheck-passed');
  await noSourceFeedback('correct Check');
  const unboundAttempts=(await read(page)).lessons.equivalent.cases[0].attempts;
  const originalVerdicts=await page.evaluate(async attempts=>{
   const {sessionTaskFor}=await import('./learning/bridges.js');
   const {inspect}=await import('./learning/tasks.js');
   return attempts.map(a=>inspect(sessionTaskFor('equivalent',0),a.value).correct===true);
  },unboundAttempts);
  check(JSON.stringify(originalVerdicts)==='[false,true]','#378 original grader distinguishes wrong and corrected real attempts');
  await page.reload();await waitLesson();
  check((await page.evaluate(()=>mathLesson.snapshot())).index===0&&await page.locator('#scene').getAttribute('data-stage')==='passed','#378 correct unbound Check restored on original task');
  check(JSON.stringify((await read(page)).lessons.equivalent.cases[0].attempts)===JSON.stringify(unboundAttempts),'#378 both original attempts retained unchanged');
  await noSourceFeedback('correct Check after reload');
  check(await page.locator('#actions [data-do="next"]').isEnabled(),'#378 unbound source still allows ordinary Next');
  console.log('CORE_378_UNBOUND_NATIVE_OK '+JSON.stringify({source:unboundSource,originalVerdicts,feedback:false,guide:false,restored:true,nextEnabled:true,childTrial:false}));

  await page.locator('#actions [data-do="next"]').click();
  await page.locator('input[data-field="mark"]').fill('4');
  await page.locator('#actions [data-do="check"]').click();
  check(await page.locator('#scene').getAttribute('data-stage')==='passed','number line second task checked');
  await page.locator('#actions [data-do="next"]').click();
  await page.locator('input[data-field="mark"]').fill('6');
  await page.locator('#actions [data-do="check"]').click();
  await page.locator('#actions [data-do="next"]').click();
  check(await page.locator('#scene').getAttribute('data-stage')==='reflect','all three actual tasks reach reflection');
  await page.locator('#note').fill('观察同一个整体，用不同的等分方法表示同一个位置。');
  await page.locator('[data-do="save-note"]').click();
  state=await read(page);
  check(state.lessons.equivalent.notes.length===1&&state.lessons.equivalent.cases[2].attempts.length===1,'reflection and all task checks persisted');
  await page.reload();await waitLesson();
  check((await page.locator('#scene').getAttribute('data-stage'))==='reflect','completed summary restores after reload');
  check((await page.locator('.saved-note-preview').innerText()).includes('同一个整体'),'saved free explanation survives reload');
  await picture('03-full-lesson-restored');

  // This is a fresh page (simulating a closed browser view), not a mocked state.
  await page.goto(base+'v2.html#trail');
  await page.locator('#import-file').waitFor({state:'attached'});
  await page.locator('[data-lesson-record="equivalent"]').waitFor();
  check((await page.locator('[data-lesson-record="equivalent"]').innerText()).includes('任务 3 / 3'),'completed actual lesson appears in trail with three checked tasks');
  const download=page.waitForEvent('download');
  await page.locator('[data-do="export"]').first().click();
  const dl=await download;const file=await dl.path();
  const payload=fs.readFileSync(file,'utf8');
  check(JSON.parse(payload).state.lessons.equivalent.notes.length===1,'exported real backup contains completed summary');

  // Import into another isolated browser profile via actual file input.
  const imported=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'allow'});
  const importedPage=await imported.newPage();
  await importedPage.goto(base+'v2.html#trail');await importedPage.locator('#import-file').waitFor({state:'attached'});
  await importedPage.locator('#import-file').setInputFiles({name:'p10-learning-backup.json',mimeType:'application/json',buffer:Buffer.from(payload)});
  await importedPage.waitForFunction(()=>JSON.parse(localStorage.getItem('math-explorer-v2')||'{}').lessons?.equivalent?.notes?.length===1);
  check((await read(importedPage)).lessons.equivalent.cases[0].attempts.length===2,'real backup import restores correction history in separate storage');
  await imported.close();

  const damaged=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});
  const damagedPage=await damaged.newPage();
  await damagedPage.goto(base+'v2.html#trail');await damagedPage.locator('#import-file').waitFor({state:'attached'});
  const corrupt='{"schema":2,"lessons":{"unfinished":';
  await damagedPage.evaluate(raw=>localStorage.setItem('math-explorer-v2',raw),corrupt);
  await damagedPage.reload();await damagedPage.locator('#import-file').waitFor({state:'attached'});
  const rescue=damagedPage.waitForEvent('download');
  await damagedPage.locator('[data-do="export"]').first().click();
  const rescueFile=await rescue;
  check(rescueFile.suggestedFilename().includes('原始存储'),'damaged learning data does not produce a misleading v2 backup');
  check(fs.readFileSync(await rescueFile.path(),'utf8')===corrupt,'damaged original storage exported byte-for-byte and preserved');
  check(await damagedPage.evaluate(()=>localStorage.getItem('math-explorer-v2'))===corrupt,'corrupt bytes not overwritten by fresh state');
  await damaged.close();

  // First-load cache is not an installer. Offline is a real network-disconnected context.
  await page.goto(base+'index.html?world=network&layout=55#space');
  await page.waitForFunction(()=>window.mathSpace?.snapshot()?.networkVersion===55&&mathSpace.snapshot().counts.nodes===587);
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(async()=>{
   const keys=await caches.keys();return keys.some(k=>k.startsWith('math-explorer-'));
  });
  await ctx.setOffline(true);
  await page.goto(base+'learn.html#equivalent',{waitUntil:'domcontentloaded'});
  await waitLesson();
  check(await page.locator('#scene').getAttribute('data-stage')==='reflect','completed lesson reopens offline from cached resources');
  for(const layout of [55,53]){
    await page.goto(base+'index.html?world=network&layout='+layout+'#space',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(v=>window.mathSpace?.snapshot()?.networkVersion===v&&mathSpace.snapshot().counts.nodes===587,layout);
    check((await page.evaluate(()=>mathSpace.snapshot().visibleNodes.length))===(layout===55?587:537),'cached V'+layout+' 3D map reopens offline');
  }
  await ctx.setOffline(false);
  await page.goto(base+'v2.html#trail');await page.locator('#import-file').waitFor({state:'attached'});
  check((await read(page)).lessons.equivalent.notes.length===1,'network restoration does not lose written discovery');

  // PR #524: reproduce the reported hidden-step failure using real controls.
  // Only synthetic work in this isolated Chromium profile, not child records.
  await page.goto(base+'learn.html#samenames');await waitLesson('samenames');
  check((await page.locator('#instruction').innerText()).includes('试试上下各加1'),'fraction pilot task explicitly states the comparison');
  const fractionControl=name=>page.locator('#work [data-xfield="'+name+'"]');
  const fractionAction=name=>page.locator('#work [data-x="b17-'+name+'"]');
  const fractionCheck=()=>page.locator('#actions [data-do="check"]').click();
  const fractionFeedback=()=>page.locator('#check-feedback').innerText();
  await fractionControl('factor').fill('2');
  await fractionAction('split').click();
  await fractionControl('fraction').fill('4/6');
  await fractionAction('remember').click();
  await fractionAction('rewind').click();
  await fractionControl('factor').fill('3');
  await fractionAction('split').click();
  await fractionControl('fraction').fill('6/9');
  await fractionAction('remember').click();
  await fractionControl('reason').selectOption('recut');
  await fractionCheck();
  const firstFraction=await fractionFeedback();
  check(firstFraction.includes('4/6、6/9')&&firstFraction.includes('还差一次比较')&&firstFraction.includes('试试上下各加1'),'fraction pilot correct saved names receive specific missing-comparison feedback');
  check(await page.locator('#scene').getAttribute('data-stage')==='revise','fraction pilot incomplete comparison still fails original grader');
  await picture('04-fraction-missing-comparison');
  await page.locator('#actions [data-do="hint"]').click();
  check((await fractionFeedback()).includes('还差一次比较'),'fraction pilot help identifies actual missing action');
  await fractionAction('test-add').click();
  await fractionControl('relation').selectOption('same');
  await fractionCheck();
  const wrongFraction=await fractionFeedback();
  check(wrongFraction.includes('末端是否对齐')&&wrongFraction.includes('3/4')&&wrongFraction!==firstFraction,'fraction pilot wrong comparison receives distinct visual reasoning cue');
  check(await page.locator('#scene').getAttribute('data-stage')==='revise','fraction pilot wrong comparison does not pass');
  await picture('05-fraction-comparison-correction');
  const failedFractionAttempts=(await read(page)).lessons.samenames.cases[0].attempts;
  check(failedFractionAttempts.length===2,'fraction pilot two failed submissions persisted');
  await page.reload();await waitLesson('samenames');
  check(JSON.stringify((await read(page)).lessons.samenames.cases[0].attempts)===JSON.stringify(failedFractionAttempts),'fraction pilot refresh preserves both original attempts');
  await fractionControl('relation').selectOption('changed');
  await fractionCheck();
  check(await page.locator('#scene').getAttribute('data-stage')==='passed','fraction pilot corrected comparison passes original grader');
  const fractionRecord=(await read(page)).lessons.samenames.cases[0];
  check(fractionRecord.support===true&&fractionRecord.attempts.length===3,'fraction pilot records hint and correction history');
  const fractionVerdicts=await page.evaluate(async attempts=>{
   const {sessionTaskFor}=await import('./learning/bridges.js');
   const {inspect}=await import('./learning/tasks.js');
   return attempts.map(a=>inspect(sessionTaskFor('samenames',0),a.value).correct===true);
  },fractionRecord.attempts);
  check(JSON.stringify(fractionVerdicts)==='[false,false,true]','fraction pilot three actual browser attempts retain original mathematical verdicts');
  check(JSON.stringify(fractionRecord.attempts.slice(0,2))===JSON.stringify(failedFractionAttempts),'fraction pilot successful correction never replaces earlier attempts');
  await page.reload();await waitLesson('samenames');
  check(await page.locator('#scene').getAttribute('data-stage')==='passed'&&await page.locator('#actions [data-do="next"]').isEnabled(),'fraction pilot correct submission and Next restore after reload');
  await picture('06-fraction-corrected');
  console.log('FRACTION_PILOT_BROWSER_OK '+JSON.stringify({verdicts:fractionVerdicts,hintRecorded:true,restored:true,childTrial:false}));


  // #521: real controls, separate storage, reload, export and offline entry.
  const feedbackBefore=await page.evaluate(()=>localStorage.getItem('math-explorer-v2'));
  await page.locator('[data-feedback-open="learning"]').click();
  const feedbackDialog=page.locator('#math-feedback-dialog');
  await feedbackDialog.waitFor({state:'visible'});
  check((await page.locator('#math-feedback-context').innerText()).includes('samenames'),'#521 context identifies actual course');
  check((await page.locator('#math-feedback-context').innerText()).includes('第 1 题'),'#521 context identifies actual task index');
  await page.locator('#math-feedback-description').fill('试点反馈：纸带标签 <b>不清楚</b>');
  await page.locator('[data-feedback-save]').click();
  check((await page.locator('#math-feedback-status').innerText()).includes('已保存在本机'),'#521 explicitly confirms local save');
  check(await page.evaluate(()=>localStorage.getItem('math-explorer-v2'))===feedbackBefore,'#521 feedback never changes learning record bytes');
  const feedbackRecords=()=>page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('math-explorer-feedback-v1:')).map(k=>JSON.parse(localStorage.getItem(k))));
  let reports=await feedbackRecords();
  check(reports.length===1&&reports[0].context.sessionId==='samenames'&&reports[0].context.taskIndex===0,'#521 persisted whitelisted context');
  check(reports[0].context.version===await page.evaluate(()=>document.documentElement.dataset.mathRelease),'#521 context identifies loaded entry release');
  await page.locator('[data-feedback-close]').click();
  check(await page.locator('#scene').getAttribute('data-stage')==='passed','#521 return to unchanged checked task');
  await page.reload();await waitLesson('samenames');
  await page.locator('[data-feedback-open="learning"]').click();
  await page.locator('#math-feedback-history summary').click();
  await page.locator('#math-feedback-list article').first().waitFor();
  check((await page.locator('#math-feedback-list article').first().innerText()).includes('<b>不清楚</b>'),'#521 saved text survives reload and renders literally');
  check(await page.locator('#math-feedback-list article b').count()===0,'#521 authored text cannot become markup');
  // Existing lesson entry updates exactly two timestamps on reload:
  // working.updatedAt and daily.continuation.at (rememberSession).
  // Keep the original save-feedback byte check, then verify the entire
  // restored record except those two timestamps before measuring handoff.
  const handoffBefore=await page.evaluate(()=>localStorage.getItem('math-explorer-v2'));
  const normalizedReload=raw=>{
   const restored=JSON.parse(raw);
   delete restored.lessons.samenames.updatedAt;
   delete restored.daily.continuation.at;
   return restored;
  };
  const earlier=JSON.parse(feedbackBefore),later=JSON.parse(handoffBefore);
  check(Date.parse(later.lessons.samenames.updatedAt)>=Date.parse(earlier.lessons.samenames.updatedAt)&&
   Date.parse(later.daily.continuation.at)>=Date.parse(earlier.daily.continuation.at),'#521 existing lesson and continuation timestamps remain valid after reload');
  check(require('node:util').isDeepStrictEqual(normalizedReload(handoffBefore),normalizedReload(feedbackBefore)),'#521 reload preserves full learning state except two existing entry timestamps');
  // #521 handoff: prepare editable draft without a network request or storing edits.
  const firstFeedback=page.locator('#math-feedback-list article').first();
  const handoff=firstFeedback.locator('[data-feedback-handoff]');
  let githubRequests=0;
  const blankIssue='https://github.com/runlinx-eng/math/issues/new';
  await ctx.route('https://github.com/**',route=>{
   githubRequests++;
   return route.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Isolated issue form</title>'});
  });
  await handoff.locator('summary').click();
  const draft=handoff.locator('[data-feedback-issue-text]');await draft.waitFor();
  const issueLink=handoff.locator('[data-feedback-issue-link]');
  const issueDraft=await draft.inputValue();
  check((await handoff.innerText()).includes('公开的'),'#521 explicit public repository warning');
  check(issueDraft.includes('反馈编号：math-feedback-'+reports[0].id)&&issueDraft.includes('课程 ID：samenames')&&issueDraft.includes('第 1 题（索引 0）'),'#521 draft contains stable ID and actual selected context');
  check(issueDraft.includes('    试点反馈：纸带标签 <b>不清楚</b>'),'#521 report remains literal in issue Markdown');
  check(await issueLink.getAttribute('href')===blankIssue&&await issueLink.getAttribute('rel')==='noopener noreferrer','#521 blank fixed link carries no report or credentials');
  check(githubRequests===0,'#521 preparing issue draft makes no GitHub request');
  const redacted=issueDraft.replace('纸带标签 <b>不清楚</b>','纸带标签已删去隐私内容');
  await draft.fill(redacted);
  await ctx.grantPermissions(['clipboard-read','clipboard-write']);
  await handoff.locator('[data-feedback-copy]').click();
  await handoff.locator('[role="status"]').getByText('已复制。尚未发送',{exact:false}).waitFor();
  check(await page.evaluate(()=>navigator.clipboard.readText())===redacted,'#521 copy uses user-redacted draft, not original report');
  check(githubRequests===0,'#521 copying a draft does not send anything to GitHub');
  check(JSON.stringify(await feedbackRecords())===JSON.stringify(reports),'#521 redaction never rewrites saved feedback');
  await draft.fill('missing feedback ID');
  await handoff.locator('[data-feedback-copy]').click();
  check((await handoff.locator('[role="status"]').innerText()).includes('请保留原反馈编号'),'#521 missing traceability marker prevents automatic copy');
  await draft.fill(redacted);
  const popupPromise=page.waitForEvent('popup');
  await issueLink.click();
  const issuePopup=await popupPromise;await issuePopup.waitForLoadState();
  check(issuePopup.url()===blankIssue&&githubRequests===1,'#521 explicit click alone opens only the blank issue form');
  await issuePopup.close();await ctx.unroute('https://github.com/**');
  check(await page.evaluate(()=>localStorage.getItem('math-explorer-v2'))===handoffBefore,'#521 handoff preserves learning record bytes');
  await handoff.locator('summary').click();
  const feedbackDownload=page.waitForEvent('download');
  await page.locator('#math-feedback-list').getByRole('button',{name:'导出这条',exact:true}).click();
  const feedbackFile=await feedbackDownload;
  const feedbackPayload=JSON.parse(fs.readFileSync(await feedbackFile.path(),'utf8'));
  check(feedbackPayload.kind==='math-explorer-problem-feedback'&&feedbackPayload.records.length===1&&feedbackPayload.records[0].id===reports[0].id&&!('state' in feedbackPayload),'#521 export contains only selected feedback, not learning backup');
  await page.locator('[data-feedback-close]').click();
  await page.goto(base+'index.html?world=network&layout=55#space');
  await page.waitForFunction(()=>window.mathSpace?.snapshot()?.networkVersion===55);
  await page.locator('[data-action="menu"]').click();
  await page.locator('[data-feedback-open="map"]').click();
  check((await page.locator('#math-feedback-context').innerText()).includes('地图 V55'),'#521 map feedback entry has current map version');
  await page.locator('#math-feedback-attach').uncheck();
  await page.locator('#math-feedback-description').fill('地图问题：不附带定位');
  await page.locator('[data-feedback-save]').click();
  reports=await feedbackRecords();
  check(reports.length===2&&reports.some(r=>r.context===null),'#521 user can omit all location context');
  await page.locator('[data-feedback-close]').click();
  await ctx.setOffline(true);
  await page.goto(base+'learn.html#samenames',{waitUntil:'domcontentloaded'});
  await waitLesson('samenames');
  const offlineLearning=await page.evaluate(()=>localStorage.getItem('math-explorer-v2'));
  await page.locator('[data-feedback-open="learning"]').click();
  await page.locator('#math-feedback-description').fill('断网时的反馈');
  await page.locator('[data-feedback-save]').click();
  check((await page.locator('#math-feedback-status').innerText()).includes('已保存在本机'),'#521 real offline feedback saves locally');
  reports=await feedbackRecords();
  check(reports.length===3&&reports.some(r=>r.description==='断网时的反馈'),'#521 three independent reports survive cross-page and offline use');
  check(await page.evaluate(()=>localStorage.getItem('math-explorer-v2'))===offlineLearning,'#521 offline feedback preserves learning bytes');
  await page.locator('#math-feedback-history summary').click();
  const reportToDelete=page.locator('#math-feedback-list article').filter({hasText:'断网时的反馈'});
  await reportToDelete.waitFor();
  const offlineHandoff=reportToDelete.locator('[data-feedback-handoff]');
  await offlineHandoff.locator('summary').click();
  check((await offlineHandoff.locator('[data-feedback-issue-text]').inputValue()).includes('断网时的反馈'),'#521 prepare handoff draft while offline');
  await offlineHandoff.locator('summary').click();
  page.once('dialog',d=>d.accept());
  await reportToDelete.getByRole('button',{name:'删除',exact:true}).click();
  check((await feedbackRecords()).length===2,'#521 explicit deletion removes only selected feedback');
  check(await page.evaluate(()=>localStorage.getItem('math-explorer-v2'))===offlineLearning,'#521 deletion preserves learning bytes');
  await page.locator('[data-feedback-close]').click();
  await ctx.setOffline(false);
  console.log('LOCAL_FEEDBACK_BROWSER_OK '+JSON.stringify({records:2,contextOptional:true,learningBytesUnchanged:true,manualExport:true,manualHandoff:true,offline:true,childTrial:false}));

  check(errors.length===0,'no uncaught browser page errors');
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks,errors,offlineMode:'real Chromium context offline',tests:'equivalent and B17 fraction pilot, local feedback and explicit public issue handoff, import/export and concurrent tabs',mac:false,child:false,pedagogy:false},null,2));
  console.log('P10 continuity Chromium '+checks.length+' checks passed');
 }catch(e){fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,errors,error:String(e),stack:e.stack},null,2));await page.screenshot({path:path.join(out,'failure.png')}).catch(()=>{});console.error(e.stack||e);process.exitCode=1;}
 finally{await browser.close();}
})().catch(e=>{console.error(e.stack||e);process.exitCode=1});
