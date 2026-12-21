'use strict';
// A learner opened the old form before the upgrade but had not answered yet.
// No selected values, attempts, history, lesson progress or solved positions.
async function resumeBlankForms(context,base,ids){
 const {fresh}=await import('../../dist/exploration-core.js');
 const {freshLesson}=await import('../../dist/learning/state.js');
 const {TASKS,defaultModel}=await import('../../dist/learning/tasks.js');
 const state=fresh();
 for(const id of ids){
  const lesson=state.lessons[id]=freshLesson(id);
  for(const i of id==='datasummary'?[0,1]:[0]){
   const m=lesson.models[i]=defaultModel(TASKS[id][i]);
   if(id==='datavocab')delete m.chartLayout;
   else Object.assign(m,{report:'',who:'',attribute:'',unit:'',method:'',n:''});
  }
 }
 await context.addInitScript(({origin,raw})=>{
  if(location.origin===origin&&localStorage.getItem('math-explorer-v2')===null)
   localStorage.setItem('math-explorer-v2',raw);
 },{origin:new URL(base).origin,raw:JSON.stringify(state)});
}
module.exports={resumeBlankForms};
