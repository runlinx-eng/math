// Practice evidence is local, additive and separate from course completion and v2 backups.
import {readStored,writeStored} from './storage.js';
import {topicFor} from './grade56-topics.js';
import {problem,checkProblem} from './grade56-problems.js';

export const practiceKey='math-grade56-practice-v1';
export function validPracticeEvent(e){
  if(!e||!topicFor(e.id)||![0,1].includes(e.index)||!['查找','节点','练习内切换'].includes(e.via)||
    !['open','hint','tool','check'].includes(e.kind)||typeof e.at!=='string'||!Number.isFinite(Date.parse(e.at)))return false;
  if(e.kind!=='check')return !('answers' in e)&&(e.kind!=='tool'||!!problem(e.id,e.index).tool);
  const t=problem(e.id,e.index);
  return Array.isArray(e.answers)&&e.answers.length===t.fields.length&&t.fields.every((f,j)=>{
    const a=e.answers[j];
    return typeof a==='string'&&a.length<=24&&!!a.trim()&&(f.options?f.options.includes(a):/^[0-9./ ]+$/.test(a));
  });
}
export function practiceHistory(storage){
  const raw=readStored(practiceKey,storage);
  const rows=raw===null?[]:JSON.parse(raw);
  if(!Array.isArray(rows)||!rows.every(validPracticeEvent))throw Error('练习记录无法读取，已保留原数据。');
  return rows;
}

export function recordPractice(event,storage){
  const row={...event,at:new Date().toISOString()};
  if(!validPracticeEvent(row))throw Error('没有保存无效输入。');
  const rows=practiceHistory(storage);
  rows.push(row);
  writeStored(practiceKey,JSON.stringify(rows),storage);
  return rows;
}

export function summarize(rows,id,index){
  const events=rows.filter(e=>e.id===id&&e.index===index);
  const checks=events.filter(e=>e.kind==='check'),first=checks[0],last=checks.at(-1);
  const passed=e=>e&&checkProblem(id,index,e.answers).ok;
  const opened=events.find(e=>e.kind==='open');
  const support=e=>e.kind==='hint'||e.kind==='tool';
  const helped=events.some(support);
  const firstHelp=first&&events.slice(0,events.indexOf(first)).some(support);
  return {count:checks.length,entry:opened?'首次打开方式 · '+opened.via:'',first:!first?'还没检查':passed(first)?'首次填对':'首次未通过',
    support:!first?(helped?'看过提示或演示':'未用提示'):firstHelp?'首次检查前用过提示或演示':helped?'首次检查后用过提示或演示':'未用提示',
    last:!last?'':passed(last)?'最近一次填对':'最近一次未通过'};
}

export function practiceReport(rows,id){
  const lines=['五六年级 · '+topicFor(id).title,'只记录在这台设备上发生的操作。是否独立完成、能否解释原因，需要另行观察。'];
  for(const index of [0,1]){
    const t=problem(id,index),info=summarize(rows,id,index);
    lines.push('',(index?'换个情境':'试一试')+'　'+t.prompt,[info.entry,info.first,info.support,info.last].filter(Boolean).join(' · '));
    for(const e of rows.filter(e=>e.id===id&&e.index===index)){
      const result=e.kind==='open'?'打开题目':e.kind==='hint'?'查看提示':e.kind==='tool'?'使用演示':(checkProblem(id,index,e.answers).ok?'填对':'未通过')+'　'+e.answers.map((a,j)=>t.fields[j].label+' = '+a).join('，');
      lines.push([new Date(e.at).toLocaleString('zh-CN'),e.via,result].join('　'));
    }
    lines.push('请口头说明　'+t.why,'解释情况（由陪学者记录）________________');
  }
  return lines.join('\n');
}
