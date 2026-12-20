// Stage 3 entry points. Supplemental activities use the existing graph and separate records.
import {LESSONS,lessonForTopic} from './learning/catalog.js';
import {BRIDGES,nextRelatedPractice,sourceBridge,sessionTasks} from './learning/bridges.js';
import {currentSubmission,lessonSummary} from './learning/state.js';
import {matchTopic} from './grade56-topics.js';

const terms=new Map([
  ['primeforest',['因数和倍数','分解质因数']],
  ['fractionquotient',['倒数的认识']],
  ['prismFormulas',['梯形的面积','圆柱的体积']],
  ['polyArea',['梯形','梯形面积','梯形的面积']],
  ['crossparts',['圆柱','圆柱截面','圆柱的截面','圆锥','圆锥截面','圆锥的截面']],
  ['scaleMap37',['地图比例尺']],
  ['circleArea',['圆的面积','圆的周长','圆周率']],
  ['decimalproduct',['小数乘法']],
  ['decimaldivide',['小数除法']],
  ['equations35',['等式的性质']],
  ['equivalent',['分数的基本性质']],
  ['ratioNotation37',['比的基本性质']],
  ['ratioLink37',['比值']],
  ['pointstory',['数对','有序数对']],
  ['convertUnits37',['面积单位']],
  ['pctFraction37',['百分率']],
  ['nets',['正方体展开图']]
]);
const entries=new Map([
  ['primeforest',{number:2,title:'最大公因数与最小公倍数'}],
  ['prismFormulas',{number:3,title:'圆柱体积'}],
  ['crossparts',{number:3,title:'圆柱和圆锥的截面'}]
]);
export const practiceEntry=id=>entries.get(id);
export function startingIndex(id,requested,saved,questionId){
  const entry=practiceEntry(id);
  return !saved&&!questionId&&entry&&requested===String(entry.number)?entry.number-1:0;
}

// A late entry never completes skipped tasks. Return to the first unfinished
// task when the next one has already been passed or the end has been reached.
export function practiceProgress(record){
  const {id,index}=record;
  if(!entries.has(id))return null;
  const {cases,completed}=lessonSummary(record);
  if(completed&&index<cases.length-1)return {finish:true,label:'整理这次发现 →'};
  if(!entries.has(id)||!cases[index]?.complete||cases[index+1]?.complete===false)return null;
  const next=cases.findIndex(c=>!c.complete);
  return next<0?null:{index:next,label:'接着做第 '+(next+1)+' 题 →'};
}

const normalize=text=>text.normalize('NFKC').toLowerCase().trim();
export function searchKnowledge(objects,query,displayTitle,{supplements=true}={}){
  const q=normalize(query),hits=[];
  for(const object of objects){
    const id=object.kind==='node'?lessonForTopic(object.id):null,lesson=LESSONS[id];
    const fields=[object.title,object.name,object.id,displayTitle(object),lesson?.title,lesson?.formal,...(terms.get(id)||[])];
    const topic=supplements&&matchTopic(id,q);
    if(!topic&&!fields.some(field=>field&&normalize(field).includes(q)))continue;
    const entry=practiceEntry(id);
    let note=lesson?.formal||'',priority=0;
    if(entry&&normalize(entry.title).includes(q.replace('的',''))){
      note='第 '+entry.number+' 题 · '+entry.title;
      priority=id==='crossparts'?1:2;
    }
    if((id==='prismFormulas'||id==='polyArea')&&q.includes('梯形'))note='第 1 题 · 梯形面积';
    if(id==='fractionquotient'&&q.includes('倒数')){note='分数除法与倒数 · 0 没有倒数';priority=2;}
    if(id==='scaleMap37'&&q.includes('比例尺')){note='主线 · 房间图和地图比例尺';priority=3;}
    if(topic){
      if(!entry||!priority)note='五六年级 · '+topic.title;
      priority=4;
    }
    hits.push({object,note,priority,practice:topic?.id});
  }
  return hits.sort((a,b)=>b.priority-a.priority);
}

const circle=LESSONS.circleArea.topicId,solid=LESSONS.prismFormulas.topicId;
// Keep source geometry intact. The original edge concerns composite figures.
// It is not an instruction to calculate a cylinder before learning circle area.
export function lessonLinks(id,before,after){
  if(id===circle)return {before:before.filter(p=>p!==solid),after,related:solid,label:'用圆面积求圆柱体积 · 第 3 题'};
  if(id===solid)return {before,after:after.filter(p=>p!==circle),related:circle,label:'第 3 题用到圆面积，先看看怎样算圆形底面'};
  if(id===LESSONS.axisrules.topicId&&before.includes(LESSONS.signedpoints.topicId)){
    const related=LESSONS.signedpoints.topicId;
    return {before:before.filter(p=>p!==related),after,related,label:'延伸 · 用负数描述位置'};
  }
  return {before,after};
}

// The general bridge registry, task indices and saved bridge sessions stay unchanged.
export function nextPractice(id,atlas,completed){
  const first='link-circleparts-circleArea';
  if(id==='circleArea'&&sessionTasks(first)?.length&&sourceBridge(first,atlas)&&!completed(first))return BRIDGES[first];
  return nextRelatedPractice(id,atlas,completed);
}

function relevantLessons(record){
  const {id,index,models}=record,board=models[index].board;
  if(id==='circleArea')return ['circleparts'];
  if(id==='prismFormulas'&&index===2)return ['circleArea'];
  if(id==='fractionquotient')return board?.normalized?['productfractions','sharesmallpart']:['sharesmallpart','productfractions'];
  if(id==='scaleMap37'){
    const units=index===0&&[1,2].includes(board?.index)||index===2&&board?.index===1;
    return units?['convertUnits37']:['ratioNotation37','rateWords37'];
  }
  if(id==='piepieces')return index===1||index===3?['anglearound']:['pctCalculate37'];
  return null;
}

export function reviewTarget(id,record,before,after,available,completed){
  if(!record||record.id!==lessonForTopic(id)||record.view!=='task'||!record.models?.[record.index]||
     !record.cases?.[record.index]?.attempts?.length||currentSubmission(record).status!=='revise')return null;
  const links=lessonLinks(id,before,after);
  const direct=new Set(links.before);
  if(id===solid&&record.index===2&&after.includes(circle))direct.add(circle);
  const choices=relevantLessons(record)?.map(key=>LESSONS[key].topicId)??links.before;
  return choices.find(p=>direct.has(p)&&available.has(p)&&!completed.has(p))||null;
}

// Keep feedback optional and local to the current, checked workpiece.
// No guess when an exercise has no specific review mapping.
export function reviewLesson(record,lessons){
  if(record?.view!=='task'||!record.models?.[record.index])return null;
  const choices=relevantLessons(record);
  if(!choices||currentSubmission(record).status!=='revise')return null;
  const key=choices.find(key=>!lessonSummary(lessons?.[key]).completed);
  return LESSONS[key]||null;
}
