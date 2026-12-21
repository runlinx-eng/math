import test from 'node:test';
import assert from 'node:assert/strict';
import {TASKS,PRACTICE,BRIDGES} from '../dist/learning/phase5/b21.js';
import * as M from '../dist/learning/phase5/b21-model.js';
import * as V from '../dist/learning/phase5/b21-view.js';
import {b06PresentationPrompt,b21PresentationSummary,b21PresentationReflection} from '../dist/learning/phase5/b06-view.js';
import {LESSONS,REFLECTIONS} from '../dist/learning/catalog.js';

// Keep the pre-choice form covered with its original unselected v2 fields.
const legacyBlank=t=>({...M.initial(t),...M.fields(t)});

// Active #378 regression; deliberately independent of the historical Phase 5 suite.
test('B21 statbrief presentation and Check guidance follow the actual saved report',()=>{
 const positions=[...Object.entries(TASKS).flatMap(([id,ts])=>ts.map((t,index)=>({kind:'native',id,index,t}))),...Object.entries(PRACTICE).map(([id,t])=>({kind:'practice',id,index:-1,t})),...BRIDGES.flatMap(b=>b.tasks.map((t,index)=>({kind:'bridge',id:b.from+'-'+b.to,index,t})))].filter(x=>x.t.type==='x-statbrief');
 assert.deepEqual(positions.filter(x=>x.kind==='native').map(x=>x.id+':'+x.index),['datasummary:0','datasummary:1','datasummary:2']);
 assert.deepEqual(positions.filter(x=>x.kind==='practice').map(x=>x.id),['datasummary']);
 assert.ok(positions.some(x=>x.kind==='bridge'),'associated summary positions must not be silently omitted');
 for(const {t} of positions){
  const blank=legacyBlank(t);assert.equal(M.inspect(t,blank).correct,false);assert.match(M.inspect(t,blank).feedback,/把它们拼成一段摘要/);
  const m=M.example(t),positive=M.inspect(t,m);assert.equal(positive.correct,true);
  const initialHistory=structuredClone(m.history);
  m.unit='none';M.act(t,m,'b21-report');
  assert.equal(m.board.saved.unit,'none');assert.equal(m.history.at(-1).f.unit,'none');
  const old=JSON.parse(JSON.stringify(m)),before=structuredClone(old);
  assert.ok(M.valid(t,old));assert.equal(M.inspect(t,old).correct,false);
  assert.match(M.inspect(t,old).feedback,/先核对「使用的单位」/);
  assert.doesNotMatch(M.inspect(t,old).feedback,/平均14|平均是14/);
  const card=V.visual(t,old).split('你拼出的摘要')[1];
  assert.ok(card);assert.match(card,/没有单位/);assert.doesNotMatch(card,/\bnone\b/);
  assert.deepEqual(old,before,'render and Check inspection do not rewrite stored model/history');
  m.unit=t.unit;assert.equal(M.inspect(t,m).correct,false);assert.match(M.inspect(t,m).feedback,/重新点「把它们拼成一段摘要」/);
  M.act(t,m,'b21-report');assert.ok(M.inspect(t,m).correct);
  assert.equal(M.inspect(t,m).feedback,positive.feedback);
  assert.deepEqual(m.history.slice(0,initialHistory.length),initialHistory);
  assert.equal(m.history.at(-2).f.unit,'none');assert.equal(m.history.at(-1).f.unit,t.unit);
  assert.ok(M.valid(t,JSON.parse(JSON.stringify(m))));
  assert.doesNotMatch(V.visual(t,m).split('你拼出的摘要')[1],/没有单位|单位待核对/);
 }
 const t=TASKS.datasummary[1],m=M.example(t);
 m.answers[0]='always';assert.equal(M.inspect(t,m).correct,false);
 assert.doesNotMatch(M.inspect(t,m).feedback,/平均14|平均是14/);
});

test('reaction-time summary offers full and local views before the original fields without changing work',()=>{
 const t=TASKS.datasummary[0],m=legacyBlank(t),before=structuredClone(m),taskBefore=structuredClone(t);
 const html=V.render(t,m);
 assert.match(html,/先看看发生了什么/);
 assert.match(html,/0～5秒/);
 assert.match(html,/0\.20～0\.50秒/);
 assert.match(html,/两图刻度不同/);
 assert.match(html,/能只凭这些时间知道/);
 const points=(s,key)=>{const part=s.split('data-b21-reaction-'+key+'>')[1]?.split('</div>')[0];assert.ok(part);return [...part.matchAll(/<circle [^>]*><title>([^<]+)<\/title>/g)].map(x=>x[1]);};
 assert.deepEqual(points(html,'all'),t.values.map(n=>String(n)+' 秒'));
 assert.deepEqual(points(html,'near'),t.values.filter(n=>n>=.2&&n<=.5).map(n=>String(n)+' 秒'));
 assert.ok(html.indexOf('把发现说清楚')<html.indexOf('data-xfield="who"'));
 assert.doesNotMatch(html,/你拼出的摘要/);
 assert.deepEqual(m,before);assert.deepEqual(t,taskBefore);
 assert.equal(M.inspect(t,m).correct,false);
 const good=M.example(t);assert.equal(M.inspect(t,good).correct,true);
 assert.match(V.visual(t,good),/你拼出的摘要/);
 for(const other of TASKS.datasummary.slice(1))assert.doesNotMatch(V.visual(other,M.initial(other)),/data-b21-reaction-guide/);
 assert.doesNotMatch(V.visual(PRACTICE.datasummary,M.initial(PRACTICE.datasummary)),/data-b21-reaction-guide/);
});


test('commute-time summary guides observation and interpretation using only the original records',()=>{
 const t=TASKS.datasummary[1],m=legacyBlank(t),before=structuredClone(m),taskBefore=structuredClone(t),html=V.render(t,m);
 assert.match(html,/data-b21-commute-guide/);
 const section=html.split('data-b21-commute-guide>')[1].split('</section>')[0];
 assert.match(section,/单程通勤时间/);
 assert.match(section,/每个点代表一份记录/);
 assert.match(section,/两图刻度不同/);
 assert.match(section,/仅凭这些记录，能知道为什么/);
 assert.match(section,/70分钟会怎样影响平均数/);
 assert.match(section,/比较平均数与中位数/);
 assert.match(section,/把发现说清楚/);
 assert.match(section,/摘要表单没有单独填写这份记录的地方/);
 assert.match(section,/用自己的话留下发现（可选）/);
 assert.match(section,/这段原话会保存，但不参与自动判题/);
 assert.match(html,/<summary>用自己的话留下发现（可选）<\/summary>/);
 assert.match(html,/data-xfield="prose"/);
 assert.doesNotMatch(html,/data-xfield="outlier"/);
 const points=key=>[...section.split('data-b21-commute-'+key+'>')[1].split('</div>')[0].matchAll(/<circle [^>]*><title>([^<]+)<\/title>/g)].map(x=>x[1]);
 assert.deepEqual(points('all'),t.values.map(n=>String(n)+' 分钟'));
 assert.deepEqual(points('near'),t.values.filter(n=>n>=0&&n<=30).map(n=>String(n)+' 分钟'));
 assert.equal(points('all').length,11);
 assert.equal(points('near').length,10);
 assert.ok(html.indexOf('把发现说清楚')<html.indexOf('data-xfield="who"'));
 assert.doesNotMatch(html,/你拼出的摘要/);
 assert.deepEqual(m,before);assert.deepEqual(t,taskBefore);
 assert.equal(M.inspect(t,m).correct,false);
 const good=M.example(t),savedBefore=structuredClone(good);
 assert.equal(M.inspect(t,good).correct,true);
 assert.match(V.visual(t,good),/你拼出的摘要/);
 assert.deepEqual(good,savedBefore);
 for(const other of [TASKS.datasummary[0],TASKS.datasummary[2],PRACTICE.datasummary])assert.doesNotMatch(V.visual(other,M.initial(other)),/data-b21-commute-guide/);
 const associated=BRIDGES.flatMap(b=>b.tasks).filter(x=>x.type==='x-statbrief'&&x.values.join(',')===t.values.join(','));
 assert.equal(associated.length,2);
 for(const copy of associated)assert.match(V.visual(copy,M.initial(copy)),/data-b21-commute-guide/);
});

test('B21 summary names precise measures and supports deriving them from actual ordered records',()=>{
 for(const t of TASKS.datasummary){
  const m=legacyBlank(t),before=structuredClone(m),original=structuredClone(t);
  const html=V.render(t,m),ordered=[...t.values].sort((a,b)=>a-b),h=Math.floor(ordered.length/2);
  const records=[...html.matchAll(/data-b21-rank="(\d+)" data-b21-source-value="([^"]+)"/g)].map(x=>[Number(x[1]),Number(x[2])]);
  assert.deepEqual(records,ordered.map((value,i)=>[i+1,value]));
  const ranks=(name)=>[...html.split('data-b21-quartile-group="'+name+'">')[1].split('</div><small>')[0].matchAll(/data-b21-rank="(\d+)" data-b21-source-value="[^"]+" class="middle"/g)].map(x=>Number(x[1]));
  const expected=(length,start)=>[...new Set([Math.floor((length-1)/2),Math.floor(length/2)])].map(i=>start+i+1);
  assert.deepEqual(ranks('下半组'),expected(h,0));
  assert.deepEqual(ranks('上半组'),expected(h,ordered.length-h));
  if(ordered.length%2)assert.deepEqual(ranks('整体中间'),[h+1]);
  assert.match(html,/四分位距（IQR）= Q3 − Q1/);
  assert.match(html,/平均绝对离差（MAD）/);
  assert.match(html,/data-b21-quartile-ruler/);
  assert.match(html,/data-b21-stat-label="median">四分位距（IQR）/);
  assert.match(html,/data-b21-stat-label="mean">平均绝对离差（MAD）/);
  assert.doesNotMatch(html,/散开程度是多少/);
  assert.doesNotMatch(b06PresentationPrompt(t),/散开程度|位置与散开/);
  assert.deepEqual(m,before);assert.deepEqual(t,original);
  assert.equal(M.inspect(t,m).correct,false);
  for(const pair of t.allowedPairs||[t.pair]){
   const good=M.example(t),stats=M.stats(t.values);
   good.pair=pair;good.reason=t.allowedPairs?(pair==='median'?'middle':'all'):good.reason;
   good.center=String(pair==='median'?stats.median:stats.mean);
   good.spread=String(pair==='median'?stats.iqr:stats.mad);
   M.act(t,good,'b21-report');assert.ok(M.inspect(t,good).correct);
   const name=pair==='median'?'四分位距（IQR）':'平均绝对离差（MAD）';
   for(const wrong of ['',String(Number(good.spread)+1)]){
    const bad=structuredClone(good);bad.spread=wrong;M.act(t,bad,'b21-report');
    assert.equal(M.inspect(t,bad).correct,false);
    assert.ok(M.inspect(t,bad).feedback.includes('「'+name+'」'));
    assert.ok(M.valid(t,JSON.parse(JSON.stringify(bad))));
   }
   const badCenter=structuredClone(good);badCenter.center='';M.act(t,badCenter,'b21-report');
   assert.equal(M.inspect(t,badCenter).correct,false);
   assert.ok(M.inspect(t,badCenter).feedback.includes(pair==='median'?'「中位数」':'「平均数」'));
  }
 }
 assert.equal(b06PresentationPrompt({type:'x-counttrail',recount:true,prompt:'old'}),'先数一次。换个起点或顺序再数，比较两次总数。');
 assert.equal(b06PresentationPrompt({type:'other',prompt:'散开程度'}),'散开程度');
});

test('summary prioritizes interpretation; reference and calculation are optional and do not alter answers',()=>{
 for(const t of TASKS.datasummary){
  const m=legacyBlank(t),before=structuredClone(m),html=V.render(t,m),s=M.stats(t.values);
  assert.match(html,/本题要说明为什么选择这组统计量/);
  assert.match(html,/<details class="b21-card b21-calculation" data-b21-stat-reference>/);
  assert.match(html,/<details class="b21-card b21-calculation" data-b21-method-view="median">/);
  assert.match(html,/<details class="b21-card b21-calculation" data-b21-method-view="mean">/);
  assert.doesNotMatch(html,/<details open[^>]*data-b21-(stat-reference|method-view)/);
  const ref=html.split('data-b21-stat-reference>')[1].split('</details>')[0];
  for(const x of [s.median,s.iqr,s.mean,s.mad])assert.ok(ref.includes(String(Math.round(x*1e8)/1e8)+' '+t.unit));
  assert.match(ref,/不是你已填写或独立计算的结果/);
  assert.equal(m.center,'');assert.equal(m.spread,'');assert.deepEqual(m,before);
  assert.equal(M.inspect(t,m).correct,false);
  assert.equal(M.inspect(t,M.example(t)).correct,true);
 }
 // The frozen lesson catalog remains unchanged; the optional lesson summary is adapted only at presentation.
});


test('B21 closeout treats the quoted average as an unverified claim and preserves source and grading',()=>{
 const t=TASKS.datasummary[2],original=structuredClone(t),model=legacyBlank(t),before=structuredClone(model),stats=M.stats(t.values);
 assert.equal(t.prompt,"“平均是14”还不够。按给定记录补出谁、多少份、哪种中间、单位和中间一半。");
 assert.equal(t.values.length,30);
 assert.equal(t.values.reduce((a,b)=>a+b,0),488);
 assert.equal(stats.median,14);assert.notEqual(stats.mean,14);
 assert.equal(b06PresentationPrompt(t),"有人把这组记录简写成“平均是14”（这个说法尚未核对）。按给定记录补全摘要：说明记录对象、份数、中心统计量、单位和离散程度统计量。");
 assert.doesNotMatch(b06PresentationPrompt(t),/中位数是14|平均数是16/);
 for(const x of BRIDGES.flatMap(b=>b.tasks).filter(x=>x.type==='x-statbrief'&&x.prompt===t.prompt))assert.equal(b06PresentationPrompt(x),b06PresentationPrompt(t));
 assert.equal(b06PresentationPrompt({type:'other',prompt:t.prompt}),t.prompt);
 assert.equal(LESSONS.datasummary.summary,"摘要要交代几份、量什么、怎样量、单位，以及中心和匹配的散开程度。平均数配MAD，中位数配IQR；长尾时后一组通常更稳健。");
 assert.equal(REFLECTIONS.datasummary,"只写“平均是14”，别人还缺哪些信息？");
 assert.equal(b21PresentationSummary('datasummary',LESSONS.datasummary.summary),"摘要要交代几份、量什么、怎样量、单位，以及中心位置和与之匹配的离散程度统计量。平均数配平均绝对离差（MAD），中位数配四分位距（IQR）；长尾时后一组通常更稳健。");
 assert.equal(b21PresentationReflection('datasummary',REFLECTIONS.datasummary),"只写“平均是14”（说法待核对），要让摘要准确、清楚，还需要核对或补充哪些信息？");
 for(const [id,lesson] of Object.entries(LESSONS))if(id!=='datasummary'){
  assert.equal(b21PresentationSummary(id,lesson.summary),lesson.summary);
  assert.equal(b21PresentationReflection(id,REFLECTIONS[id]),id==='ratioDivide37'
   ?'试一试，把12:18化成最简整数比。为什么两项可以同时除以同一个非零数？'
   :REFLECTIONS[id]);
 }
 assert.equal(b21PresentationSummary('datasummary','另一个说明'),'另一个说明');
 assert.equal(b21PresentationReflection('datasummary',undefined),undefined);
 assert.deepEqual(t,original);assert.deepEqual(model,before);
 assert.equal(M.inspect(t,model).correct,false);assert.equal(M.inspect(t,M.example(t)).correct,true);
});

test('reaction summary distinguishes missing and incorrect remote values and reasons without giving the answer',()=>{
 const t=TASKS.datasummary[0];
 for(const [field,value,pattern] of [
  ['outlier','',/请填写「还要提到哪个远处记录」/],
  ['outlier','  ',/请填写「还要提到哪个远处记录」/],
  ['outlier','0.42',/请核对「还要提到哪个远处记录」/],
  ['reason','',/请选择「这对统计量侧重什么」/],
  ['reason','all',/请核对「这对统计量侧重什么」/]
 ]){
  const m=M.example(t);
  m[field]=value;
  M.act(t,m,'b21-report');
  const before=structuredClone(m),r=M.inspect(t,m);
  assert.equal(r.correct,false);
  assert.equal(r.feedbackField,field);
  assert.match(r.feedback,pattern);
  assert.match(r.feedback,/重新.*摘要/);
  assert.doesNotMatch(r.feedback,/4\.2|4\.20/);
  const preview=V.visual(t,m).split('你拼出的摘要')[1];
  if(field==='outlier'&&!value.trim()){
   assert.match(preview,/远处记录还没填/);
   assert.doesNotMatch(preview,/远处记录\s*秒|4\.2/);
  }
  assert.deepEqual(m,before);
  m[field]=field==='outlier'?'4.20':'middle';
  assert.match(M.inspect(t,m).feedback,/重新点「把它们拼成一段摘要」/);
  M.act(t,m,'b21-report');
  assert.ok(M.inspect(t,m).correct);
  assert.equal(M.inspect(t,m).feedbackField,undefined);
  assert.ok(M.valid(t,m));
 }
 const mean=M.example(t);
 Object.assign(mean,{pair:'mean',center:'0.478',spread:'0.29792',reason:'middle'});
 M.act(t,mean,'b21-report');
 assert.match(M.inspect(t,mean).feedback,/请核对「这对统计量侧重什么」.*平均数/);
 mean.reason='all';M.act(t,mean,'b21-report');
 assert.ok(M.inspect(t,mean).correct);
});

test('commute summary requests only the follow-up reason when the saved report is right',()=>{
 const t=TASKS.datasummary[1],m=M.example(t),saved=structuredClone(m.board.saved),history=structuredClone(m.history);
 for(const [answer,pattern] of [['',/还没选/],['always',/再想想/]]){
  m.answers[0]=answer;
  const r=M.inspect(t,m);
  assert.equal(r.correct,false);
  assert.equal(r.feedbackField,'answers.0');
  assert.match(r.feedback,pattern);
  assert.match(r.feedback,/「选这对量的理由」/);
  assert.match(r.feedback,/直接.*检查/);
  assert.doesNotMatch(r.feedback,/重新.*摘要|长尾会拉动均分位置/);
 }
 m.answers[0]='tail';
 assert.equal(M.inspect(t,m).correct,true);
 assert.deepEqual(m.board.saved,saved);
 assert.deepEqual(m.history,history);
 m.answers[0]='';
 m.n='10';
 assert.match(M.inspect(t,m).feedback,/重新点「把它们拼成一段摘要」/);
 M.act(t,m,'b21-report');
 assert.doesNotMatch(M.inspect(t,m).feedback,/直接.*检查|摘要已正确/);
 assert.equal(M.inspect(t,m).feedbackField,undefined);
});

import {setField} from '../dist/learning/phase4/ui.js';
import {freshLesson,modelForLesson,submitLesson,currentSubmission,validateLesson} from '../dist/learning/state.js';
import {submittedP081StatBriefEvidence} from '../dist/learning/p081-stat-brief-evidence.js';

function choose(t,m,values){
 for(const [name,value] of Object.entries(values)){
  setField(m,name,value);
  M.field(t,m,name);
 }
}
const fieldsIn=html=>[...html.matchAll(/data-xfield="([^"]+)"/g)].map(hit=>hit[1]).filter(k=>k!=='prose');
test('new native briefs ask for six and three responses, preserving old drafts, calculation aids and other tasks',()=>{
 for(const [i,expected] of [['participants','measurement','pair','reason','outlier','scope'],['pair','answers.0','scope']].entries()){
  const t=TASKS.datasummary[i],m=M.initial(t),before=structuredClone(m),html=V.render(t,m);
  assert.deepEqual(fieldsIn(html),expected);
  assert.match(html,/data-brief-preview/);
  assert.doesNotMatch(html,/b21-report|把它们拼成一段摘要/);
  assert.match(html,/data-b21-stat-reference/);
  assert.match(html,/data-b21-quartile-ruler/);
  assert.equal(m.center,'');assert.equal(m.spread,'');
  assert.deepEqual(m,before);
  const old=legacyBlank(t);
  Object.assign(old,{unit:'none',n:'12',center:'3.1',prose:'以前的草稿'});
  const saved=structuredClone(old);
  assert.match(V.controls(t,old),/data-x="b21-report"/);
  assert.match(V.controls(t,old),/以前的草稿/);
  assert.deepEqual(saved,old);
 }
 for(const t of [TASKS.datasummary[2],PRACTICE.datasummary,...BRIDGES.flatMap(b=>b.tasks)].filter(t=>t.type==='x-statbrief')){
  assert.match(V.controls(t,M.initial(t)),/data-x="b21-report"/);
 }
});
test('all 666 choice combinations preserve the intended pairing, reason, outlier, source and scope',()=>{
 let checked=0,accepted=0;
 for(const [i,t] of TASKS.datasummary.slice(0,2).entries()){
  for(const participants of i?[null]:['local','near','all'])
  for(const measurement of i?[null]:['timed','unitless','unknown','unspecified'])
  for(const pair of ['median','mean'])
  for(const why of i?['','tail','always']:['','middle','all'])
  for(const scope of ['','records','everyone'])
  for(const outlier of i?[null]:['4.2','0.42','']){
   const m=M.initial(t);
   choose(t,m,i?{pair,scope,'answers.0':why}:{participants,measurement,pair,reason:why,scope,outlier});
   assert.equal(m.history.length,0);
   M.snapshotBrief(t,m);
   assert.ok(M.valid(t,m));
   const expected=scope==='records'&&(i?pair==='median'&&why==='tail':
    participants==='local'&&measurement==='timed'&&why===(pair==='mean'?'all':'middle')&&outlier==='4.2');
   assert.equal(M.inspect(t,m).correct,expected);
   checked++;if(expected)accepted++;
  }
 }
 assert.equal(checked,666);assert.equal(accepted,3);
});
test('only Check commits a new preview, exact submitted choices survive a v2 round trip',()=>{
 for(const [i,t] of TASKS.datasummary.slice(0,2).entries()){
  const a=freshLesson('datasummary');a.index=i;
  const m=modelForLesson(a);
  choose(t,m,i?{pair:'mean',scope:'records','answers.0':'tail'}:
   {participants:'local',measurement:'timed',pair:'mean',scope:'records',reason:'middle',outlier:'4.2'});
  assert.equal(submitLesson(a).correct,false);
  const previous=structuredClone(a.cases[i].attempts);
  choose(t,m,i?{pair:'median'}:{reason:'all'});
  assert.equal(currentSubmission(a).status,'modified');
  assert.equal(m.history.length,1);
  assert.equal(submittedP081StatBriefEvidence(t,m,a.cases[i],{sessionId:a.id,index:i}),null);
  const result=submitLesson(a);
  assert.ok(result.correct);
  assert.equal(result.evidence.independentCalculationAssessed,false);
  assert.deepEqual(result.evidence.providedFields,i?['who','n','attribute','method','unit','center','spread']:['center','spread']);
  assert.deepEqual(a.cases[i].attempts.slice(0,1),previous);
  assert.ok(submittedP081StatBriefEvidence(t,m,a.cases[i],{sessionId:a.id,index:i}));
  assert.deepEqual(validateLesson(JSON.parse(JSON.stringify(a)),a.id),a);
  choose(t,m,{pair:''});
  assert.equal(m.center,'');assert.equal(m.spread,'');
  assert.equal(submitLesson(a).correct,false);
  assert.equal(currentSubmission(a).result.feedbackField,'pair');
 }
});

test('blank Check stores the failed attempt without manufacturing a report from provided values',()=>{
 for(const index of [0,1]){
  const a=freshLesson('datasummary');a.index=index;
  const m=modelForLesson(a),before=structuredClone(m);
  assert.equal(submitLesson(a).correct,false);
  assert.deepEqual(m,before);
  assert.deepEqual(a.cases[index].attempts[0].value,before);
  assert.equal(m.board.saved,null);
  assert.equal(m.history.length,0);
 }
});
