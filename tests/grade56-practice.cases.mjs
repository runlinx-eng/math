import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import expected from './helpers/grade56-answers.cjs';
import {topics} from '../dist/grade56-topics.js';
import {problem,checkProblem} from '../dist/grade56-problems.js';
import {diagram} from '../dist/grade56-diagrams.js';
import {practiceKey,practiceHistory,recordPractice,summarize,practiceReport} from '../dist/grade56-records.js';

test('28 independent answer sets, all individual errors, fresh challenges and bounded diagrams',()=>{
  assert.equal(topics.length,14);
  assert.deepEqual(topics.map(t=>t.id),Object.keys(expected));
  assert.equal(new Set(topics.map(t=>t.lesson)).size,12);
  for(const [id,pair] of Object.entries(expected)){
    assert.notDeepEqual(pair[0],pair[1]);
    for(const [index,answers] of pair.entries()){
      const t=problem(id,index);
      assert.equal(answers.length,t.fields.length);
      assert.ok(checkProblem(id,index,answers).ok,id+' '+index);
      assert.ok(!checkProblem(id,index,answers.slice(1)).ok);
      for(const [j,f] of t.fields.entries()){
        const bad=t.fields[j].options?.filter(v=>v!==answers[j])||['999','0/0','x','-1','1e0'];
        for(const v of [...bad,'',null]){
          const copy=[...answers];copy[j]=v;
          const result=checkProblem(id,index,copy);
          assert.equal(result.ok,false,[id,index,j,v].join(' '));
          assert.ok(result.feedback);
        }
      }
      assert.ok(t.why.endsWith('？'));
      for(const step of [0,...(t.tool?[1]:[])]){
        const svg=diagram(t.diagram,step,answers);
        assert.match(svg,/^<svg .*aria-label=".+"/);
        assert.doesNotMatch(svg,/NaN|undefined|Infinity/);
        if(t.fields[0].kind==='grid'){
          assert.ok(answers.every(n=>/^[0-8]$/.test(n)));
          assert.equal(svg.match(/data-grid-point=/g).length,81);
          assert.equal(svg.match(/<polygon/g).length,2);
          assert.doesNotMatch(diagram(t.diagram,0,['<script>','1']),/<script>/);
        }
      }
    }
  }
  assert.throws(()=>problem('missing',0));
  assert.throws(()=>problem('land',2));
  for(const name of ['topics','problems','workshop','records','diagrams']){
    assert.ok(readFileSync(new URL('../dist/sw.js',import.meta.url),'utf8').includes("'./grade56-"+name+".js'"));
  }
});

test('Units, alternative correct rewrites, false equalities and the difference between remainder and portion',()=>{
  const ok=(id,i,...v)=>checkProblem(id,i,v).ok;
  assert.ok(ok('fraction',0,'３',' 2 / 16 ','４／８'));
  assert.ok(ok('fraction',1,'2','2/24','4/18'));
  assert.ok(!ok('fraction',1,'2','2/9','1/12'));
  assert.match(checkProblem('fraction',0,['3','0.125','1/2']).feedback,/分数写法/);
  assert.ok(ok('quotient',0,'400','100','4'));
  assert.ok(ok('quotient',1,'15','1','15'));
  for(const pair of [['36','24'],['0','0'],['3.6','0.24'],['360','0'],['30/1','2']]){
    assert.ok(!ok('quotient',1,...pair,'15'));
  }
  assert.ok(!ok('division',0,'48','6','8')); // asked for centimetres
  assert.ok(ok('land',0,'10000','180000','0.180000'));
  assert.ok(!ok('land',0,'10000','180000','0.180000001'));
  assert.ok(!ok('surface',1,'1','25.12','175.84','276.32','cm²'));
  assert.equal(checkProblem('surface',0,['2','18.84','150.72','207.24','cm³']).at,4);
  assert.ok(!ok('cone',0,'3','282.6','94.2','cm²'));
  assert.ok(!ok('meet',0,'0','0','0'));
  assert.ok(!ok('turn',0,'6.0',...expected.turn[0].slice(1)));
  assert.match(diagram(problem('surface',1).diagram,1),/1个圆面/);
  for(const pours of [1,2,3])assert.match(diagram(problem('cone',0).diagram,pours),pours===3?/刚好到杯口/:/还未满/);
});

function memory(){
  const data=new Map([['math-explorer-v2','untouched']]);
  return {data,getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
}
test('First attempt, help, later corrections and challenge remain independent. No automatic mastery',()=>{
  const m=memory(),id='fraction',via='查找';
  const save=(kind,index,answers)=>recordPractice({id,via,kind,index,...(answers?{answers}:{})},m);
  save('open',0);
  save('hint',0);
  save('check',0,['3','1/8','1/8']);
  save('tool',0);
  save('check',0,expected.fraction[0]);
  save('check',1,expected.fraction[1]);
  save('hint',1);
  recordPractice({id:'group',via:'节点',index:0,kind:'hint'},m);
  const rows=practiceHistory(m);
  assert.equal(rows.length,8);
  assert.deepEqual(summarize(rows,id,0),{count:2,entry:'首次打开方式 · 查找',first:'首次未通过',support:'首次检查前用过提示或演示',last:'最近一次填对'});
  assert.equal(summarize(rows,id,1).first,'首次填对');
  assert.match(summarize(rows,id,1).support,/检查后/);
  assert.equal(summarize(rows,'group',0).count,0);
  assert.equal(summarize(rows,'group',1).first,'还没检查');
  const opened=recordPractice({id:'land',via:'节点',kind:'open',index:0},m);
  const summary=summarize(opened,'land',0);
  assert.equal(summary.entry,'首次打开方式 · 节点');
  assert.equal(summary.support,'未用提示');
  assert.equal(summary.count,0);
  const report=practiceReport(rows,id);
  for(const term of ['查找','打开题目','使用演示','查看提示','余下','未通过','填对','1/12','2/9','换个情境','陪学者'])assert.ok(report.includes(term),term);
  assert.doesNotMatch(report,/已掌握|已独立|最大公因数/);
  assert.equal(m.getItem('math-explorer-v2'),'untouched');
  assert.deepEqual([...m.data.keys()],['math-explorer-v2',practiceKey]);
});
test('Unreadable or full local storage stays untouched and never reports a successful check',()=>{
  const m=memory(),event={id:'land',index:0,kind:'hint',via:'节点'};
  for(const raw of ['invalid','null','[{}]',JSON.stringify([{...event,at:1}])]){
    m.setItem(practiceKey,raw);
    assert.throws(()=>recordPractice(event,m));
    assert.equal(m.getItem(practiceKey),raw);
  }
  m.setItem(practiceKey,'[]');
  assert.throws(()=>recordPractice({...event,kind:'check',answers:['1','2','姓名']},m));
  assert.throws(()=>recordPractice({...event,kind:'tool'},m));
  m.setItem=()=>{throw Error('quota');};
  assert.throws(()=>recordPractice(event,m),/quota/);
  assert.equal(m.getItem(practiceKey),'[]');
});
