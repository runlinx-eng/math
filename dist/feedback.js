// #521: user-authored problem reports, independent of State-v2 and its backups.
// No automatic network transmission, learning-record access, screenshots or device data.
// Explicit handoff copies a reviewed text locally and links to a blank public issue form.
export const FEEDBACK_PREFIX='math-explorer-feedback-v1:';
export const MAX_FEEDBACK_LENGTH=2000;
export const FEEDBACK_ISSUE_URL='https://github.com/runlinx-eng/math/issues/new';
const idOk=value=>typeof value==='string'&&/^[a-f0-9]{32}$/.test(value);
const identifier=value=>typeof value==='string'&&/^[A-Za-z0-9_:.@-]{1,160}$/.test(value)?value:null;
const index=value=>Number.isInteger(value)&&value>=0&&value<=10000?value:null;
const releaseId=value=>typeof value==='string'&&/^math-explorer-[a-z0-9-]{4,120}$/.test(value)?value:null;
export function feedbackContext(page,snapshot,version=null){
 const out={version:releaseId(version),page:page==='learning'?'learning':'map'};
 if(out.page==='learning'){
  const sessionId=identifier(snapshot?.id);
  if(sessionId)out.sessionId=sessionId;
  if(sessionId&&index(snapshot?.index)!==null&&snapshot?.view==='task')out.taskIndex=snapshot.index;
  if(['play','task','summary'].includes(snapshot?.view))out.view=snapshot.view;
 }else{
  const selection=identifier(snapshot?.selected);
  if(selection)out.selection=selection;
  if(index(snapshot?.networkVersion)!==null)out.mapVersion=snapshot.networkVersion;
 }
 return out;
}
export function createFeedback({id,at,description,context=null}){
 if(!idOk(id))throw Error('反馈编号无效。');
 if(typeof at!=='string'||!Number.isFinite(Date.parse(at)))throw Error('反馈时间无效。');
 if(typeof description!=='string'||!description.trim())throw Error('请先写下遇到的问题。');
 const text=description.trim();
 if(text.length>MAX_FEEDBACK_LENGTH)throw Error('反馈最多 2000 字。');
 if(context!==null){
  if(!context||!['map','learning'].includes(context.page)||context.version!==null&&releaseId(context.version)===null)
   throw Error('反馈定位信息无效。');
  // Copy only whitelisted fields, never a complete application snapshot.
  context=feedbackContext(context.page,context.page==='learning'?
   {id:context.sessionId,index:context.taskIndex,view:context.view}:
   {selected:context.selection,networkVersion:context.mapVersion},context.version);
 }
 return {schema:1,id,at:new Date(at).toISOString(),description:text,context};
}
export function storeFeedback(storage,record){
 const clean=createFeedback(record),key=FEEDBACK_PREFIX+clean.id;
 if(storage.getItem(key)!==null)throw Error('此反馈编号已存在，请勿重复保存。');
 const raw=JSON.stringify(clean);
 storage.setItem(key,raw);
 if(storage.getItem(key)!==raw)throw Error('未能确认反馈已保存。');
 return clean;
}
function storedFeedback(key,raw){
 // Old feedback release identities remain readable after software upgrades.
 const record=JSON.parse(raw);
 if(record?.schema!==1||!idOk(record.id)||key!==FEEDBACK_PREFIX+record.id||
  typeof record.at!=='string'||!Number.isFinite(Date.parse(record.at))||
  typeof record.description!=='string'||!record.description.trim()||record.description.length>MAX_FEEDBACK_LENGTH)
  throw Error('记录无效');
 let context=null;
 if(record.context!==null){
  const c=record.context;
  if(!c||!['learning','map'].includes(c.page)||c.version!==null&&releaseId(c.version)===null)throw Error('定位信息无效');
  context=feedbackContext(c.page,c.page==='learning'?
   {id:c.sessionId,index:c.taskIndex,view:c.view}:{selected:c.selection,networkVersion:c.mapVersion},c.version);
 }
 return {schema:1,id:record.id,at:record.at,description:record.description,context};
}
export function listFeedback(storage){
 const records=[],unreadable=[];
 // One immutable key per report avoids a shared array overwriting another tab.
 for(let i=0;i<storage.length;i++){
  const key=storage.key(i);
  if(!key?.startsWith(FEEDBACK_PREFIX))continue;
  try{records.push(storedFeedback(key,storage.getItem(key)));}
  catch{unreadable.push(key);}
 }
 records.sort((a,b)=>b.at.localeCompare(a.at)||a.id.localeCompare(b.id));
 return {records,unreadable};
}
export function removeFeedback(storage,id){
 if(!idOk(id))throw Error('反馈编号无效。');
 storage.removeItem(FEEDBACK_PREFIX+id);
}
function contextLabel(context){
 if(!context)return '不附带定位信息';
 const place=context.page==='learning'?'学习':'知识地图';
 const parts=[place];
 if(context.sessionId)parts.push('课程 '+context.sessionId);
 if(context.taskIndex!==undefined)parts.push('第 '+(context.taskIndex+1)+' 题');
 if(context.selection)parts.push('选中 '+context.selection);
 if(context.mapVersion!==undefined)parts.push('地图 V'+context.mapVersion);
 parts.push('程序版本 '+(context.version??'暂时无法识别'));
 return parts.join(' · ');
}
// Keep user-authored text literal (including Markdown, HTML or mentions).
// The saved record remains unchanged; the user may redact this draft before copying.
export function feedbackIssueText(record){
 const clean=createFeedback(record);
 const lines=['## 问题描述','',...clean.description.split(/\r\n|\r|\n/).map(line=>'    '+line),'','## 定位信息',''];
 if(clean.context){
  const c=clean.context;
  lines.push('- 页面：'+(c.page==='learning'?'学习':'知识地图'));
  lines.push('- 程序版本：'+(c.version??'未识别'));
  if(c.sessionId)lines.push('- 课程 ID：'+c.sessionId);
  if(c.taskIndex!==undefined)lines.push('- 题目：第 '+(c.taskIndex+1)+' 题（索引 '+c.taskIndex+'）');
  if(c.view)lines.push('- 学习视图：'+c.view);
  if(c.selection)lines.push('- 地图选中对象：'+c.selection);
  if(c.mapVersion!==undefined)lines.push('- 地图版本：V'+c.mapVersion);
 }else lines.push('用户未附带定位信息。');
 lines.push('','反馈编号：math-feedback-'+clean.id);
 return lines.join('\n')+'\n';
}
function newId(){
 const bytes=new Uint8Array(16);
 crypto.getRandomValues(bytes);
 return Array.from(bytes,v=>v.toString(16).padStart(2,'0')).join('');
}
function downloadFeedback(records){
 const blob=new Blob([JSON.stringify({schema:1,kind:'math-explorer-problem-feedback',records},null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob);
 const link=document.createElement('a');
 link.href=url;
 link.download='math-feedback-'+new Date().toISOString().slice(0,10)+'.json';
 document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function mountFeedback(){
 const entries=[...document.querySelectorAll('[data-feedback-open]')];
 if(!entries.length||typeof HTMLDialogElement==='undefined'||!HTMLDialogElement.prototype.showModal)return;
 const dialog=document.createElement('dialog');
 dialog.id='math-feedback-dialog';
 dialog.setAttribute('aria-labelledby','math-feedback-title');
 dialog.innerHTML='<form id="math-feedback-form"><div class="feedback-heading"><h2 id="math-feedback-title">问题反馈</h2><button type="button" data-feedback-close aria-label="关闭问题反馈">关闭</button></div><label for="math-feedback-description">遇到了什么问题？</label><textarea id="math-feedback-description" rows="4" maxlength="2000" placeholder="例如：题目看不懂，纸带操作后无法继续……" required></textarea><label class="feedback-attach"><input type="checkbox" id="math-feedback-attach" checked>附带当前题目或地图定位和程序版本</label><p id="math-feedback-context" class="feedback-muted"></p><p class="feedback-muted">只保存在当前浏览器的本机存储，不会自动发送。请勿填写姓名、联系方式等个人信息。</p><div class="feedback-actions"><button type="submit" data-feedback-save>保存反馈</button></div><p id="math-feedback-status" role="status" aria-live="polite"></p><details id="math-feedback-history"><summary>已保存的反馈</summary><div id="math-feedback-list"></div></details></form>';
 document.body.append(dialog);
 const form=dialog.querySelector('form'),description=dialog.querySelector('textarea'),attach=dialog.querySelector('#math-feedback-attach'),
  contextText=dialog.querySelector('#math-feedback-context'),status=dialog.querySelector('#math-feedback-status'),history=dialog.querySelector('details'),
  list=dialog.querySelector('#math-feedback-list');
 let context=null;
 const say=message=>{status.textContent=message;};
 const showContext=()=>{contextText.textContent=contextLabel(attach.checked?context:null);};
 const button=(label,action)=>{
  const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',action);return b;
 };
 const handoffFor=record=>{
  const panel=document.createElement('details');
  panel.className='feedback-handoff';panel.dataset.feedbackHandoff='';
  const heading=document.createElement('summary');heading.textContent='提交到开发待办（可选）';
  panel.append(heading);
  // Construct only on demand, with a draft that is separate from stored feedback.
  panel.addEventListener('toggle',()=>{
   if(!panel.open||panel.querySelector('textarea'))return;
   const warning=document.createElement('p');
   warning.className='feedback-public-warning';
   warning.textContent='GitHub 仓库是公开的。请先删去姓名、联系方式、学生作答或其他个人信息；保留反馈编号便于去重。你也可以只导出本机文件，私下交给开发者。';
   const preview=document.createElement('textarea');preview.rows=8;preview.spellcheck=false;
   preview.dataset.feedbackIssueText='';preview.setAttribute('aria-label','提交内容，可先删去个人信息');preview.value=feedbackIssueText(record);
   const hint=document.createElement('p');hint.className='feedback-muted';
   hint.textContent='复制内容后打开 GitHub，填写简短标题，粘贴并确认提交。复制或打开链接都不会创建 Issue。';
   const buttons=document.createElement('div');buttons.className='feedback-actions';
   const copied=document.createElement('p');copied.className='feedback-muted';copied.setAttribute('role','status');copied.setAttribute('aria-live','polite');
   const copy=button('复制反馈',async()=>{
    const marker='反馈编号：math-feedback-'+record.id;
    if(!preview.value.includes(marker)){copied.textContent='请保留原反馈编号，再复制；这样可以避免重复登记。';preview.focus();return;}
    try{await navigator.clipboard.writeText(preview.value);copied.textContent='已复制。尚未发送，请在 GitHub 确认后提交。';}
    catch{preview.focus();preview.select();copied.textContent='无法自动复制，已选中文本。请使用系统复制，再到 GitHub 粘贴。';}
   });copy.dataset.feedbackCopy='';
   const link=document.createElement('a');link.href=FEEDBACK_ISSUE_URL;link.target='_blank';link.rel='noopener noreferrer';
   link.dataset.feedbackIssueLink='';link.textContent='打开 GitHub 新建 Issue';
   buttons.append(copy,link);panel.append(warning,preview,hint,buttons,copied);
  });
  return panel;
 };
 const refresh=()=>{
  list.replaceChildren();
  try{
   const {records,unreadable}=listFeedback(localStorage);
   if(unreadable.length){const p=document.createElement('p');p.textContent='有 '+unreadable.length+' 条记录暂时无法读取，原数据未删除。';list.append(p);}
   if(!records.length){const p=document.createElement('p');p.textContent='还没有保存的反馈。';list.append(p);return;}
   list.append(button('导出全部可读取的反馈',()=>{try{downloadFeedback(records);say('已发起本机文件下载，尚未发送给开发者。');}catch{say('导出失败，原记录仍保留。');}}));
   for(const record of records){
    const article=document.createElement('article'),text=document.createElement('p'),meta=document.createElement('small'),actions=document.createElement('div');
    text.textContent=record.description;meta.textContent=record.at.slice(0,16).replace('T',' ')+' UTC · '+contextLabel(record.context);
    actions.className='feedback-actions';
    actions.append(button('导出这条',()=>{try{downloadFeedback([record]);say('已发起本机文件下载，尚未发送给开发者。');}catch{say('导出失败，原记录仍保留。');}}),
     button('删除',()=>{if(!window.confirm('删除这条本机反馈？此操作无法撤销。'))return;try{removeFeedback(localStorage,record.id);refresh();say('已删除该反馈。');}catch{say('删除失败。');}}));
    article.append(text,meta,actions,handoffFor(record));list.append(article);
   }
  }catch{const p=document.createElement('p');p.textContent='暂时无法读取本机反馈，学习记录不受影响。';list.append(p);}
 };
 for(const entry of entries){
  entry.hidden=false;
  entry.addEventListener('click',()=>{
   if(dialog.open)return;
   if(!description.value.trim()){
    const page=entry.dataset.feedbackOpen==='learning'?'learning':'map';
    let snapshot=null;
    try{snapshot=page==='learning'?window.mathLesson?.snapshot():window.mathSpace?.snapshot();}catch{}
    context=feedbackContext(page,snapshot,document.documentElement.dataset.mathRelease??null);
    attach.checked=true;
   }
   showContext();say('');history.open=false;dialog.showModal();description.focus();
  });
 }
 attach.addEventListener('change',showContext);
 history.addEventListener('toggle',()=>{if(history.open)refresh();});
 dialog.querySelector('[data-feedback-close]').addEventListener('click',()=>dialog.close());
 form.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   const record=createFeedback({id:newId(),at:new Date().toISOString(),description:description.value,context:attach.checked?context:null});
   storeFeedback(localStorage,record);
   description.value='';say('已保存在本机。可以关闭反馈框，继续学习。');
   if(history.open)refresh();
  }catch(error){say(error?.message==='请先写下遇到的问题。'?error.message:'保存失败，文字已保留。请检查本机存储空间后重试。');}
 });
}
if(typeof document!=='undefined')mountFeedback();
