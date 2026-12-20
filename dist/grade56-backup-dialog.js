import {exportPracticeBackup,practiceCount,previewPracticeImport} from './grade56-backup.js';

const totals=s=>s.groups+' 组练习，'+s.checks+' 次检查，共 '+s.events+' 条记录';

export function openPracticeBackup({onRestore,returnTo}={}){
  if(document.querySelector('dialog.g56-backup'))return;
  const dlg=document.createElement('dialog');
  dlg.className='g56 g56-backup';
  dlg.setAttribute('aria-labelledby','practice-backup-title');
  dlg.innerHTML=`<header>
    <div><span class="g56-meta">五六年级 · 仅在本机处理</span><h2 id="practice-backup-title">补充练习备份</h2></div>
    <button type="button" data-backup="close" aria-label="关闭备份窗口">关闭 ×</button></header>
    <p>保存全部补充练习的作答、提示和演示记录。主课进度和问题反馈需分别导出。</p>
    <section class="g56-backup-panel">
      <strong>本机记录</strong><p data-backup="local"></p>
      <button type="button" data-backup="export">下载全部补充练习备份</button>
    </section>
    <section class="g56-backup-panel">
      <strong>从备份恢复</strong>
      <p>只选择同一位学习者的补充练习 JSON 文件。先核对记录，再决定是否合并。</p>
      <input type="file" accept=".json,application/json" data-backup="file" aria-label="补充练习备份文件" hidden>
      <button type="button" data-backup="choose">选择备份文件</button>
      <div data-backup="preview" hidden>
        <p data-backup="source"></p><p data-backup="delta"></p>
        <div class="g56-restore-actions">
          <button type="button" data-backup="cancel">取消</button>
          <button type="button" data-backup="confirm">确认合并</button>
        </div>
      </div>
    </section>
    <p class="g56-backup-status" data-backup="status" role="status" aria-live="polite"></p>`;
  const el=name=>dlg.querySelector('[data-backup="'+name+'"]');
  let pending=null;
  function status(text,error=false){
    el('status').textContent=text;
    el('status').dataset.error=String(error);
  }
  function reset(){
    pending=null;
    el('file').value='';
    el('preview').hidden=true;
    el('source').textContent='';
    el('delta').textContent='';
    el('confirm').disabled=true;
  }
  function refresh(){
    try{
      const local=practiceCount();
      el('local').textContent=totals(local);
      el('export').disabled=!local.events;
      el('choose').disabled=false;
    }catch{
      el('local').textContent='本机记录无法读取。请保留站点数据，暂时不要清理浏览器。';
      el('export').disabled=true;
      el('choose').disabled=true;
    }
  }
  function busy(){
    el('choose').disabled=true;
    el('export').disabled=true;
  }
  el('export').onclick=async()=>{
    busy();
    status('正在准备备份…');
    try{
      const text=await exportPracticeBackup();
      if(!dlg.open)return;
      const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
      const link=document.createElement('a');
      link.href=url;
      link.download='数学探索-补充练习-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';
      link.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      status('已请求下载。请确认文件已保存，里面含有作答记录，请妥善保管。');
    }catch(error){status(error.message||'下载失败，请保留本机记录。',true);}
    finally{refresh();}
  };
  el('choose').onclick=()=>{
    reset();
    status('');
    el('file').click();
  };
  el('file').onchange=async()=>{
    const file=el('file').files[0];
    reset();
    if(!file)return;
    busy();
    status('正在核对文件和本机记录…');
    try{
      const plan=await previewPracticeImport(file);
      if(!dlg.open)return;
      if(!plan.added){
        status('文件中的 '+plan.duplicates+' 条记录已在本机，无需重复导入。');
        return;
      }
      pending=plan;
      el('source').textContent=file.name+' · '+new Date(plan.exportedAt).toLocaleString('zh-CN')+' · '+totals(plan.file);
      el('delta').textContent='将新增 '+plan.added+' 条，跳过重复的 '+plan.duplicates+' 条。合并后有 '+totals(plan.result)+'。';
      el('preview').hidden=false;
      el('confirm').disabled=false;
      status('尚未写入。本机已有记录会保留。');
      el('cancel').focus();
    }catch(error){status(error.message||'文件无法验证，未写入。',true);}
    finally{refresh();}
  };
  el('cancel').onclick=()=>{
    reset();
    status('已取消，本机记录未变。');
    el('choose').focus();
  };
  el('confirm').onclick=()=>{
    if(!pending)return;
    const plan=pending;
    reset();
    try{
      const added=plan.confirm();
      status('已合并，新增 '+added+' 条记录。主课成绩和问题反馈保持不变。');
      onRestore?.();
    }catch(error){status(error.message||'导入失败，请重新选择文件。',true);}
    refresh();
    el('choose').focus({preventScroll:true});
    el('status').scrollIntoView({block:'nearest'});
  };
  el('close').onclick=()=>dlg.close();
  dlg.addEventListener('close',()=>{
    reset();
    dlg.remove();
    if(returnTo?.isConnected)returnTo.focus({preventScroll:true});
  },{once:true});
  document.body.append(dlg);
  reset();
  refresh();
  dlg.showModal();
}
