import {topics,topicFor} from './grade56-topics.js';
import {problem,checkProblem} from './grade56-problems.js';
import {diagram} from './grade56-diagrams.js';
import {practiceHistory,recordPractice,summarize,practiceReport} from './grade56-records.js';

const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stepName=i=>i?'换个情境':'试一试';
const button=(cmd,text,attrs='')=>`<button type="button" data-practice="${cmd}" ${attrs}>${text}</button>`;
const key=t=>t.id+'-'+t.index;

function field(f,i){
  const attrs=`name="v${i}" data-answer="${i}" autocomplete="off" aria-label="${escape(f.label)}"`;
  const control=f.options?`<select ${attrs}><option value="">请选择</option>${f.options.map(v=>`<option>${escape(v)}</option>`).join('')}</select>`:
    `<input ${attrs} maxlength="24" inputmode="${f.kind==='fraction'?'text':'decimal'}" placeholder="${f.kind==='fraction'?'分子/分母':'填写数字'}">`;
  return `<label class="g56-field"><span>${escape(f.label)}</span>${control}</label>`;
}

function content(t){
  const grid=t.fields[0].kind==='grid';
  return `<header><div><span class="g56-meta">五六年级 · 补充练习</span><h2 id="g56-title">${t.title}</h2></div>
    ${button('close','关闭 ×','aria-label="关闭补充练习"')}</header>
    <nav aria-label="练习题目">${[0,1].map(i=>button('stage',stepName(i),`aria-pressed="${i===t.index}" data-index="${i}"`)).join('')}
    <select aria-label="切换练习" data-topic>${topics.map(o=>`<option value="${o.id}" ${t.id===o.id?'selected':''}>${o.title}</option>`).join('')}</select></nav>
    <p class="g56-question">${t.prompt}</p>
    <form novalidate>
      <div class="g56-work">
        <div class="g56-board"><div data-diagram></div>
          ${t.tool?button('tool',t.tool):''}
          ${grid?'<span class="g56-coordinate" aria-live="polite"></span>':''}
          <span class="g56-tool-status" role="status"></span>
        </div>
        <div class="g56-fields${grid?' g56-grid':''}">${t.fields.map(field).join('')}</div>
      </div>
      <aside class="g56-tip" hidden></aside>
      <div class="g56-feedback" tabindex="-1" role="status" aria-live="polite" hidden></div>
      <div class="g56-actions">${button('hint','给我一点提示')}${button('transfer','再试一道 →','hidden')}<button type="submit">检查这题</button></div>
    </form>
    <div class="g56-save" role="status"></div>
    <details class="g56-log"><summary>查看本机练习记录</summary><div data-summary></div>
      <p>原课备份不含补充练习。想回看这组内容可下载文字记录，换设备时请选择全部备份。</p>
      ${button('download','下载这组记录（文字）')}
      ${button('backup','全部备份与恢复','aria-haspopup="dialog"')}</details>`;
}

export function openWorkshop(initialId,entry='节点'){
  if(!topicFor(initialId)||document.querySelector('dialog.g56'))return;
  const dlg=document.createElement('dialog');
  dlg.className='g56';
  dlg.setAttribute('aria-labelledby','g56-title');
  const el=selector=>dlg.querySelector(selector),drafts=new Map();
  let task,state,grid,activePoint=0,via=entry;
  const fields=()=>[...dlg.querySelectorAll('[data-answer]')];
  const answers=()=>fields().map(f=>f.tagName==='SELECT'?f.value:f.value.normalize('NFKC').trim());
  const show=(target,text)=>{target.textContent=text;target.hidden=!text;};
  function logSummary(){
    const box=el('[data-summary]');
    try{
      const rows=practiceHistory();
      box.replaceChildren(...[0,1].map(i=>{
        const item=document.createElement('p'),v=summarize(rows,task.id,i);
        item.textContent=[stepName(i),v.entry,v.first,v.support,v.last].filter(Boolean).join(' · ');
        return item;
      }));
      el('[data-practice="download"]').disabled=!rows.some(row=>row.id===task.id);
    }catch{
      show(box,'本机练习记录无法读取，原数据未修改。');
      el('[data-practice="download"]').disabled=true;
    }
  }
  function save(kind){
    try{
      recordPractice({id:task.id,index:task.index,kind,via,...(kind==='check'?{answers:answers()}:{})});
      show(el('.g56-save'),kind==='open'?'仅在本机记录 · 不计入原课成绩':'已记录在本机 · 不计入原课成绩');
      logSummary();
    }catch{
      logSummary();
      show(el('.g56-save'),'这一步未能保存到本机。可以继续做题，请检查本机记录和存储空间。');
    }
  }
  function draw(){
    el('[data-diagram]').innerHTML=diagram(task.diagram,state.step,answers());
    if(grid)el('.g56-coordinate').textContent='点一下交点，标出 '+('ABC'[activePoint])+'′';
    const btn=el('[data-practice="tool"]');
    if(!btn)return;
    btn.textContent=task.id==='cone'?(state.step===3?'倒空再试':task.tool):state.step?'收起演示':task.tool;
    if(task.id==='cone')el('.g56-tool-status').textContent=state.step===3?'水面刚好到杯口。':state.step?'水面还没有到杯口。':'';
  }
  function feedback(text,ok=false){
    const out=el('.g56-feedback');
    out.dataset.state=ok?'correct':'revise';
    show(out,text);
    el('[data-practice="transfer"]').hidden=!ok||task.index===1;
    el('[type="submit"]').hidden=ok;
  }
  function render(id,index){
    if(task){
      state.answers=answers();
      drafts.set(key(task),state);
    }
    task=problem(id,index);
    state=drafts.get(key(task))||{answers:[],step:0,tip:false};
    activePoint=0;
    grid=task.fields[0].kind==='grid';
    dlg.innerHTML=content(task);
    fields().forEach((f,i)=>{f.value=state.answers[i]||'';});
    if(state.tip)show(el('.g56-tip'),task.tip);
    draw();
    if(state.feedback)feedback(state.feedback,state.ok);
    if(!state.opened){
      state.opened=true;
      save('open');
    }else logSummary();
    dlg.scrollTop=0;
    if(dlg.open)el('[aria-pressed="true"]').focus({preventScroll:true});
  }
  function changed(){
    if(state.feedback)feedback('已修改，请重新检查。');
    state.feedback='';state.ok=false;
    for(const f of fields())f.removeAttribute('aria-invalid');
    if(grid)draw();
  }
  dlg.addEventListener('keydown',e=>e.stopPropagation());
  dlg.addEventListener('close',()=>dlg.remove(),{once:true});
  dlg.addEventListener('input',e=>{if(e.target.matches('[data-answer]'))changed();});
  dlg.addEventListener('focusin',e=>{
    if(grid&&e.target.matches('[data-answer]')){
      activePoint=Math.floor(Number(e.target.dataset.answer)/2);
      draw();
    }
  });
  dlg.addEventListener('change',e=>{
    if(e.target.matches('[data-topic]')&&topicFor(e.target.value)){
      via='练习内切换';
      render(e.target.value,0);
    }
  });
  dlg.addEventListener('click',e=>{
    const point=e.target.closest('[data-grid-point]');
    if(grid&&point){
      const k=Number(point.dataset.gridPoint),inputs=fields();
      inputs[activePoint*2].value=String(k%9);
      inputs[activePoint*2+1].value=String(Math.floor(k/9));
      activePoint=(activePoint+1)%3;
      changed();
      return;
    }
    const b=e.target.closest('[data-practice]');
    if(!b)return;
    switch(b.dataset.practice){
      case 'close':dlg.close();break;
      case 'stage':if(Number(b.dataset.index)!==task.index){via='练习内切换';render(task.id,Number(b.dataset.index));}break;
      case 'transfer':via='练习内切换';render(task.id,1);break;
      case 'hint':
        if(!state.tip)save('hint');
        state.tip=true;
        show(el('.g56-tip'),task.tip);
        break;
      case 'tool':
        if(state.step===0)save('tool');
        state.step=(state.step+1)%(task.id==='cone'?4:2);
        draw();break;
      case 'backup':
        import('./grade56-backup-dialog.js').then(({openPracticeBackup})=>{
          if(dlg.open)openPracticeBackup({onRestore:logSummary,returnTo:b});
        }).catch(()=>show(el('.g56-save'),'备份窗口暂时无法打开，请刷新后再试。'));
        break;
      case 'download':{
        try{
          const report=practiceReport(practiceHistory(),task.id);
          const url=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));
          const link=document.createElement('a');
          link.download='数学练习-'+task.title+'.txt';link.href=url;link.click();
          setTimeout(()=>URL.revokeObjectURL(url),30000);
        }catch{show(el('.g56-save'),'下载没有完成，原记录仍保留在本机。');}
        break;
      }
    }
  });
  dlg.addEventListener('submit',e=>{
    e.preventDefault();
    const values=answers(),invalid=values.findIndex((v,i)=>!v||(!task.fields[i].options&&!/^[0-9./ ]{1,24}$/.test(v)));
    const result=invalid<0?checkProblem(task.id,task.index,values):{ok:false,at:invalid,feedback:'请先填好这一项。分数可以用斜线表示。'};
    if(invalid<0)save('check');
    state.ok=result.ok;
    state.feedback=result.feedback+(result.ok?' 请讲给别人听，'+task.why:'');
    feedback(state.feedback,result.ok);
    if(!result.ok){
      const f=fields()[result.at];f.setAttribute('aria-invalid','true');f.focus();
    }else{
      const resultBox=el('.g56-feedback');
      resultBox.focus({preventScroll:true});
      resultBox.scrollIntoView({block:'nearest'});
    }
  });
  render(initialId,0);
  document.body.append(dlg);
  dlg.showModal();
}
