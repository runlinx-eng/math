import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {applyNavigationCopy} from '../dist/navigation-copy.js';
import {buildCylinderSpace} from '../dist/spatial-cylinder-view.js';
import {makeKnowledgeNames} from '../dist/spatial-names.js';
import {gradeMapSelection} from '../dist/grade-node-filter.js';
import {buildRelativeNavigation,relativeLabelPresentation} from '../dist/spatial-focus-filter.js';
import {lessonLinks,nextPractice,practiceProgress,reviewTarget,reviewLesson,searchKnowledge,startingIndex} from '../dist/grade56-navigation.js';
import {topics} from '../dist/grade56-topics.js';
import {LESSONS,topicIds} from '../dist/learning/catalog.js';
import {sessionTasks} from '../dist/learning/bridges.js';
import {freshLesson,modelForLesson,submitLesson,lessonSummary} from '../dist/learning/state.js';
import {example as fraction} from '../dist/learning/phase5/b18-model.js';
import {example,inspect} from '../dist/learning/phase5/b30-model.js';

const data=file=>JSON.parse(readFileSync(new URL('../dist/data/'+file+'.json',import.meta.url)));
const atlas=applyNavigationCopy(data('atlas')),grade=data('grade-panorama-lite');
const space=buildCylinderSpace(atlas,grade,55),names=makeKnowledgeNames(atlas);
const display=o=>o.kind==='node'?names.get(o.id)||o.title:o.title;
const ids=gradeMapSelection(grade,'stage-3').nodeIds;
const topic=id=>LESSONS[id].topicId,available=new Set(topicIds),height=id=>space.cylinderById.get(id)?.y??0;
function nav(record,completed=new Set(),canLearn=available){
  return buildRelativeNavigation(atlas,completed,canLearn,height,{ids,review:(id,b,a,can,done)=>reviewTarget(id,record,b,a,can,done)});
}
function wrong(key,index=0){
  const record=freshLesson(key);
  record.index=index;
  modelForLesson(record);
  assert.equal(submitLesson(record).correct,false);
  return record;
}

test('Stage 3 opens the current lesson across all 119 main and 136 additional topics without changing real graph distances',()=>{
  const original=buildRelativeNavigation(atlas,new Set(),available,height),empty=nav();
  const main=grade.nodeMappings.filter(r=>r.curriculum.roles['stage-3']==='main').map(r=>r.nodeId);
  assert.equal(main.length,119);
  assert.equal(main.filter(id=>original.selection(id).preferred===topic('countonce')).length,82);
  assert.equal(ids.size,255);
  assert.deepEqual(empty.entries,original.entries);
  for(const id of ids){
    const s=empty.selection(id);
    assert.equal(s.tryHere,true);
    assert.equal(s.preferred,null,id);
    assert.deepEqual(s.steps,original.selection(id).steps);
  }
  const other='mt_PgsHGYJMH-';
  assert.equal(empty.selection(other).tryHere,false);
  assert.equal(empty.selection(other).preferred,original.selection(other).preferred);
  const q=empty.selection(topic('fractionquotient'));
  assert.equal(q.ancestors.length,34);
  assert.deepEqual(q.ancestors.filter(x=>q.steps.get(x)===-1),[topic('productfractions'),topic('sharesmallpart')]);
});

test('A review link needs a current incorrect submission and a direct, learnable, unfinished target',()=>{
  const key='fractionquotient',id=topic(key),unit=topic('sharesmallpart'),product=topic('productfractions');
  const record=wrong(key),copy=structuredClone(record);
  const selected=nav(record).selection(id);
  assert.equal(selected.preferred,unit);
  assert.match(relativeLabelPresentation(selected,unit,'selected','单位分数').text,/可以复习/);
  assert.equal(reviewLesson(record,{}).topicId,unit);
  assert.equal(nav(null,new Set([unit])).selection(id).preferred,null);
  assert.equal(nav(record,new Set([unit])).selection(id).preferred,product);
  assert.equal(nav(record,new Set([unit,product])).selection(id).preferred,null);
  assert.equal(nav(record,new Set(),new Set([topic('countonce')])).selection(id).preferred,null);
  assert.deepEqual(record,copy);
  record.models[0]=fraction(sessionTasks(key)[0]);
  assert.equal(nav(record).selection(id).preferred,null);
  assert.equal(reviewLesson(record,{}),null);
  assert.equal(submitLesson(record).correct,true);
  assert.equal(nav(record).selection(id).preferred,null);
  record.models[0].inverse='0';
  assert.equal(submitLesson(record).correct,false);
  assert.equal(nav(record).selection(id).preferred,product);
  assert.equal(nav(wrong('scaleMap37')).selection(topic('scaleMap37')).preferred,topic('ratioNotation37'));
  assert.equal(nav(wrong('piepieces')).selection(topic('piepieces')).preferred,topic('pctCalculate37'));
});

test('Circle entry distinguishes the preserved source edge from the order of the activities',()=>{
  const c=topic('circleArea'),p=topic('prismFormulas'),r=topic('circleparts');
  const s=nav(wrong('circleArea')).selection(c);
  assert.equal(s.steps.get(p),-1);
  const before=s.ancestors.filter(id=>s.steps.get(id)===-1);
  assert.deepEqual(lessonLinks(c,before,s.successors).before,[r]);
  assert.equal(s.preferred,r);
  assert.equal(nav(wrong('circleArea'),new Set([r])).selection(c).preferred,null);
  const cylinder=nav(wrong('prismFormulas',2)).selection(p);
  assert.equal(cylinder.preferred,c);
  assert.equal(cylinder.steps.get(c),1);
  assert.ok(!lessonLinks(p,[],cylinder.successors).after.includes(c));
  assert.equal(nextPractice('circleArea',atlas,()=>false).id,'link-circleparts-circleArea');
  assert.equal(nextPractice('circleArea',atlas,id=>id==='link-circleparts-circleArea').id,'link-prismFormulas-circleArea');
  assert.equal(nextPractice('circleArea',{edges:[]},()=>false),null);
  assert.equal(nextPractice('circleArea',atlas,()=>true),null);
  const task=sessionTasks('circleArea')[0],m=example(task);
  assert.equal(task.radius,3);
  assert.deepEqual([m.diameter,m.perimeter,m.unit,m.area,m.areaUnit],['6','18.84','cm','28.26','cm²']);
  assert.ok(inspect(task,m).correct);
  for(const change of [{area:m.perimeter,perimeter:m.area},{unit:'cm²'},{areaUnit:'cm'}]){
    assert.equal(inspect(task,{...m,...change}).correct,false);
  }
  const solid=sessionTasks('prismFormulas')[2],answer=example(solid);
  assert.equal(inspect(solid,{...answer,base:''}).correct,false);
  assert.equal(inspect(solid,answer).correct,true);
});

test('Only explicit fresh shortcuts jump to a real task. No skipped pass or dead end after the last task',()=>{
  for(const [id,n] of [['primeforest',2],['prismFormulas',3],['crossparts',3]]){
    assert.equal(startingIndex(id,String(n)),n-1);
    assert.ok(sessionTasks(id)[n-1]);
    for(const requested of ['0','01','-1','2x','999',null])assert.equal(startingIndex(id,requested),0);
    assert.equal(startingIndex(id,String(n),freshLesson(id)),0);
    assert.equal(startingIndex(id,String(n),null,'pending'),0);
  }
  assert.equal(startingIndex('circleArea','2'),0);
  const r=freshLesson('prismFormulas');
  for(const [done,index] of [2,0,1].entries()){
    r.index=index;
    r.models[index]=example(sessionTasks(r.id)[index]);
    assert.equal(submitLesson(r).correct,true);
    const summary=lessonSummary(r);
    assert.equal(summary.done,done+1);
    assert.equal(summary.completed,done===2);
    if(!done){assert.equal(practiceProgress(r).index,0);assert.equal(r.cases[0],undefined);}
    if(done===2)assert.equal(practiceProgress(r).finish,true);
  }
});

const find=(q,objects=space.objects)=>searchKnowledge(objects,q,display);
const findNative=q=>searchKnowledge(space.objects,q,display,{supplements:false});
test('Textbook words find real tasks, keep pack scope, and distinguish unsupported curriculum',()=>{
  for(const [query,key,hint] of [
    ['最大公因数','primeforest','第 2 题'],['最小公倍数','primeforest','第 2 题'],
    ['倒数','fractionquotient','0 没有倒数'],['圆柱的体积','prismFormulas','第 3 题'],
    ['圆柱','prismFormulas','第 3 题'],['圆锥','crossparts','截面'],['比例尺','scaleMap37','主线']
  ]){
    const hits=find(query);
    assert.equal(hits[0].object.id,topic(key),query);
    assert.ok(hits[0].note.includes(hint));
    assert.equal(hits.length,new Set(hits.map(h=>h.object.key)).size);
  }
  assert.ok(find('比例尺').some(h=>display(h.object).includes('比例尺与相似图形')));
  assert.deepEqual(new Set(find('梯形面积').map(h=>h.object.id)),new Set([topic('prismFormulas'),topic('polyArea')]));
  const prime=space.nodes.get(topic('primeforest'));
  assert.equal(find(prime.id.toUpperCase())[0].object,prime);
  assert.ok(find(prime.name).some(h=>h.object===prime));
  assert.deepEqual(find('倒数',[prime]),[]);
  for(const q of ['圆锥体积','圆柱表面积'])assert.deepEqual(findNative(q),[]);
});

test('Repeat the 55 audit probes. Five original gaps now lead to exercises in V55 only',()=>{
  const keys=['圆柱','圆锥','公顷','梯形','最大公因数','最小公倍数','比例尺','倒数','圆的周长','平方千米','圆的面积','圆周率','正方体','小数乘法','小数除法','比值','体积单位','百分率','正比例','扇形统计图','用字母表示数','分数除法','按比分配','通分','约分','公因数','公倍数','反比例','分数乘法','三角形','圆心','半径','直径','因数','因数和倍数','质数','奇数与偶数','商不变','等式的性质','有序数对','数对','可能性','扇形','比的基本性质','小数乘小数','小数除以小数','平均数','分数的基本性质','折线统计图','分数加法','面积单位','合数','质因数','质因数分解','倒数的认识'];
  assert.equal(keys.length,55);
  assert.deepEqual(keys.filter(q=>!find(q).length),[]);
  assert.deepEqual(keys.filter(q=>!findNative(q).length),['公顷','平方千米','商不变','小数乘小数','小数除以小数']);
});

test('Fourteen textbook queries find existing lessons within the current search scope',()=>{
  const queries=[
    ['三角形的面积','triArea'],['三角形面积','triArea'],
    ['长方体的表面积','netSurface'],['长方体表面积','netSurface'],
    ['圆的半径','circleparts'],['圆的直径','circleparts'],
    ['化简比','ratioNotation37'],['比的化简','ratioNotation37'],['最简整数比','ratioNotation37'],
    ['按比例分配','ratioDivide37'],['求比值','ratioLink37'],
    ['异分母分数加减法','unlikeparts'],['分数减法','relatedparts','unlikeparts'],
    ['整数乘分数','repeatfraction']
  ];
  assert.equal(queries.length,14);
  for(const [word,...lessons] of queries){
    const expected=lessons.map(topic).sort();
    for(const hits of [find('　'+word+' '),findNative(word)]){
      assert.deepEqual(hits.map(h=>h.object.id).sort(),expected,word);
      assert.ok(hits.every(h=>ids.has(h.object.id)&&!h.practice&&h.note),word);
    }
    assert.deepEqual(find(word,[space.nodes.get(topic('circleArea'))]),[],word);
  }
  assert.match(find('三角形面积')[0].note,/第 2、3 题/);
  assert.match(find('长方体表面积')[0].note,/第 1、3 题/);
  assert.match(find('化简比')[0].note,/第 2、3 题/);
  assert.deepEqual(find('分数减法',[space.nodes.get(topic('unlikeparts'))]).map(h=>h.object.id),[topic('unlikeparts')]);
});

test('成数 leads to the related percent activity without matching 生成数列',()=>{
  const hits=find('成数');
  assert.deepEqual(hits.map(h=>h.object.id),[topic('portionoperator')]);
  assert.match(hits[0].note,/相关练习.*百分数/);
  assert.equal(hits[0].practice,undefined);
  const sequences=find('生成数列').map(h=>h.object);
  assert.ok(sequences.length>=3);
  assert.deepEqual(find('成数',sequences),[]);
  assert.ok(find('数列').some(h=>h.object.id===topic('generate34')));
});

test('Each supplemental search resolves to its real node. Limit results to objects in scope',()=>{
  for(const item of topics){
    const node=topic(item.lesson);
    assert.ok(ids.has(node)||item.lesson==='trianglepossible');
    for(const word of item.terms){
      const hit=find(word)[0];
      assert.equal(hit?.object.id,node,word);
      assert.equal(hit?.practice,item.id,word);
      assert.ok(!find(word,[space.nodes.get(topic('circleArea'))]).some(h=>h.practice));
    }
  }
  assert.equal(find('圆锥')[0].practice,undefined);
  assert.equal(find('圆锥的体积')[0].practice,'cone');
  assert.equal(find('圆柱的表面积')[0].practice,'surface');
  assert.ok(!ids.has(topic('trianglepossible')));
  const signed=topic('signedpoints'),mirror=topic('axisrules'),source=nav().selection(mirror);
  assert.equal(source.steps.get(signed),-1);
  const before=source.ancestors.filter(k=>source.steps.get(k)===-1);
  const links=lessonLinks(mirror,before,source.successors);
  assert.deepEqual(links.before,before.filter(k=>k!==signed));
  assert.equal(links.related,signed);
  assert.match(links.label,/延伸/);
});
