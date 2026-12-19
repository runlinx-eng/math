// Supplemental checks are separate from native tasks, grades and lesson completion.
// Values are compared as exact ratios of bounded integers, including decimal input.
import {topicFor} from './grade56-topics.js';

function amount(input){
  const s=String(input??'').normalize('NFKC').trim();
  if(s.length>24)return null;
  const pair=s.match(/^(\d{1,9})\s*\/\s*(\d{1,9})$/);
  if(pair)return Number(pair[2])>0?[BigInt(pair[1]),BigInt(pair[2])]:null;
  const dec=s.match(/^(\d{1,9})(?:\.(\d{1,9}))?$/);
  if(!dec)return null;
  return [BigInt(dec[1]+(dec[2]||'')),10n**BigInt(dec[2]?.length||0)];
}
const equal=(a,b)=>a&&b&&a[0]*b[1]===b[0]*a[1];
const number=(label,value,hint,kind='number')=>({label,value:String(value),hint,kind});
const pick=(label,options,value,hint)=>({label,options,value,hint,kind:'choice'});
const unit=value=>pick('选单位',['cm','cm²','cm³'],value,'量一条线、铺满一个面和装满一个立体，用的单位各不相同。');
const round2=value=>(Math.round(value*100)/100).toString();
const gcd=(a,b)=>b?gcd(b,a%b):a;

function land(i){
  const n=i?35:18;
  return {
    prompt:i?'边长 1 千米的正方形农场被均分成 100 块，其中 35 块种小麦。每块的边长是 100 米。':'一块边长 100 米的正方形稻田是 1 公顷。村里有 18 块这样的稻田，互不重叠。',
    diagram:{kind:'land',n},tip:'先把长和宽都换成米，再算面积。图中横、竖各有 10 块。',
    fields:[i?number('整个农场有多少公顷',100,'每块都是边长 100 米的正方形。'):number('1 公顷是多少平方米',10000,'面积要用边长乘边长。'),
      number(i?'小麦田的面积（平方米）':'18 块稻田共多少平方米',n*10000,'每块的面积要乘块数。'),
      number('涂色部分共多少平方千米',n/100,'比较涂色部分与整个大正方形，不要把长度的换算倍数直接拿来换面积。')],
    why:'1 千米是 1 000 米，为什么 1 平方千米却等于 100 公顷？'
  };
}

function surface(i){
  const r=i?4:3,h=i?7:8,bases=i?1:2,c=2*3.14*r;
  return {
    prompt:i?'做一个无盖的圆柱形笔筒，底面直径 8 cm，高 7 cm。忽略厚度和接缝，取 π≈3.14。':'给有盖的圆柱形茶罐包纸，底面半径 3 cm，高 8 cm。上、下底和侧面都包，不计重叠，取 π≈3.14。',
    diagram:{kind:'surface',r,h,bases},tool:'展开看看',tip:'沿高剪开侧面，展开的长方形有一条边正好围住圆底一圈。再数需要几个圆。',
    fields:[pick('需要几个圆面',['0','1','2'],String(bases),'留意有没有盖子。'),
      number('展开后围住圆底的边长（cm）',round2(c),'想想是量圆的一圈，还是铺满一个圆。'),
      number('只算侧面的面积（cm²）',round2(c*h),'展开的长方形还需要哪一个长度？'),
      number('总共需要的材料面积',round2(c*h+bases*3.14*r*r),'把侧面和实际需要的圆面加起来。'),unit('cm²')],
    why:'把圆柱的侧面摊平，长方形的两条邻边分别对应圆柱的什么？'
  };
}

function cone(i){
  const r=i?4:3,h=i?9:10,cylinder=3.14*r*r*h;
  return {
    prompt:'圆锥杯和圆柱杯的底面一样大，高也相同。'+(i?'底面直径 8 cm，高 9 cm。':'底面半径 3 cm，高 10 cm。')+'圆柱杯起初是空的。每次把圆锥杯装满水，再全部倒进圆柱杯，水没有洒出。取 π≈3.14。',
    diagram:{kind:'cone',r,h},tool:'倒入一杯水',tip:'可以先猜，再倒水验证。只有等底等高时，才能这样直接比较。',
    fields:[number('一共倒几杯刚好装满',3,'比较倒一杯后水面的位置和圆柱的总高度。'),
      number('圆柱杯的容积（cm³）',round2(cylinder),'先求圆底面积，再乘高。'),
      number('圆锥杯的容积',round2(cylinder/3),'圆柱杯装了几份同样的水？'),unit('cm³')],
    why:'如果只知道两个杯子一样高，能直接用刚才的倍数关系吗？为什么？'
  };
}

function decimal(id,i){
  if(id==='product'){
    const [a,b]=i?['1.8','1.2']:['1.2','0.7'];
    return {prompt:'一块长方形花坛长 '+a+' 米，宽 '+b+' 米。想一想，再算算面积。',
      diagram:{kind:'rectangle',a,b},tip:'把宽与 1 米比较。也可以先把两条边换成厘米，算完后再换回平方米。',
      fields:[pick('与同样长、宽 1 米的花坛比',['更大','一样大','更小'],i?'更大':'更小','长没有变。宽与 1 米相比，面积会怎样变？'),
        number('实际面积（平方米）',i?'2.16':'0.84','数一数两个因数一共有几位小数，检查积的小数点。')],
      why:'乘一个'+(i?'大':'小')+'于 1 的正数，原来的正数会怎样变化？'};
  }
  const transfer=id==='quotient';
  const [a,b,q]=transfer?(i?['3.6','0.24',15]:['1.2','0.3',4]):(i?['3.15','0.45',7]:['4.8','0.6',8]);
  const hint='被除数和除数要同时乘或除以同一个非零数。';
  return {prompt:transfer?'把 '+a+' ÷ '+b+' 改写成两个正整数相除，保持商不变。可以有不同的写法。':
    (i?'有 '+a+' 千克果干，每袋装 '+b+' 千克。':'有 '+a+' 米彩带，每段长 '+b+' 米。')+'先把两个量都换成'+(i?'克':'厘米')+'，再做除法。',
    diagram:{kind:'division',a,b},tip:hint,
    fields:[...(transfer?[number('改写后的被除数',null,hint,'integer'),number('改写后的除数',null,hint,'integer')]:
      [number(i?'一共有多少克':'彩带一共有多少厘米',i?3150:480,'先想一想一个大单位里有几个小单位。','integer'),
        number(i?'每袋有多少克':'每段有多少厘米',i?450:60,'每份的量也要换成同样的单位。','integer')]),
      number(transfer?'商':i?'能装几袋':'能剪几段',q,'把每份的量与份数相乘，能回到总量吗？')],
    ratio:transfer?q:null,why:'为什么两个数一起改变，商却不变？可以换一种改写方法验证吗？'};
}

function factors(id,i){
  if(id==='meet'){
    const [a,b]=i?[6,8]:[4,6],first=a*b/gcd(a,b);
    return {prompt:i?'甲灯每 6 秒闪一次，乙灯每 8 秒闪一次。现在同时闪。':'甲每 4 分钟跑一圈，乙每 6 分钟跑一圈。两人同时从起点出发，速度不变。',
      diagram:{kind:'rhythm',a,b},tip:'把两列时间依次写下去，找开始以后第一次重合的时刻。',
      fields:[number(i?'再过几秒第一次一起闪':'再过几分钟第一次一起回到起点',first,'找正的公倍数里最小的那个，出发时的 0 不算。'),
        number(i?'这段时间甲又闪了几次':'甲跑了几圈',first/a,'用经过的时间除以甲每次所需的时间。'),
        number(i?'这段时间乙又闪了几次':'乙跑了几圈',first/b,'两者用的总时间相同。')],
      why:'再等同样长的一段时间，还会不会同时发生？'};
  }
  const [a,b]=i?[16,20]:[12,18],d=gcd(a,b);
  return {prompt:i?'把 16 张红卡和 20 张蓝卡分成材料包。每包的红卡一样多，每包的蓝卡也一样多，全部分完。':'把 12 个苹果和 18 个梨装进果篮。每篮的苹果一样多，每篮的梨也一样多，全部分完。',
    diagram:{kind:'group',a,b},tip:'先试能把两种东西都分完的份数，再检查有没有更大的份数。',
    fields:[number('最多分成几份',d,'找两个数都能被它整除的最大正整数。'),
      number(i?'每份红卡的张数':'每篮苹果的个数',a/d,'用第一种的总数除以份数。'),number(i?'每份蓝卡的张数':'每篮梨的个数',b/d,'再核对第二种能否恰好分完。')],
    why:'你怎么知道不能再多分一份？'};
}

function fraction(i){
  return {prompt:i?'有 5/6 米绳子，每 3/8 米剪一段。剪出尽可能多的整段。':'有 7/8 升果汁，每瓶能装 1/4 升。先尽量装满整瓶。',
    diagram:{kind:'fraction',parts:i?24:8,used:i?20:7,size:i?9:2,unit:i?'米':'升'},tool:'画出每一份的分界线',
    tip:'先用相同大小的小格表示总量和每一份。余下的量要跟一整份比较。',
    fields:[number(i?'能剪出几整段':'能装满几瓶',i?2:3,'先看能取出几个完整的每份量。'),
      number(i?'还剩多少米（写分数）':'还剩多少升（写分数）',i?'1/12':'1/8','从总量中减去已经用掉的量。','fraction'),
      number(i?'余下的是一整段的几分之几':'余下的是一瓶的几分之几',i?'2/9':'1/2','单位变了，把余下的量和每份的量相比。','fraction')],
    why:i?'算余下的绳子占一段的几分之几时，要拿余下的长度和什么比？':'算余下的果汁占一瓶的几分之几时，要拿余下的量和什么比？'};
}

function chart(i){
  const [a,b,percent]=i?[45,30,20]:[24,36,25];
  return {prompt:'两个班都统计了最喜欢'+(i?'游泳':'足球')+'的人数。图中蓝色的扇形代表喜欢这项运动的同学。',
    diagram:{kind:'chart',a,b,percent},tip:'两个整圆各代表自己班的总人数。先看占比，再分别算出人数。',
    fields:[number('甲班喜欢这项运动的有几人',a*percent/100,'用甲班的总人数乘蓝色所占的比例。'),
      number('乙班喜欢这项运动的有几人',b*percent/100,'先看乙班总共有几人。'),
      pick('哪个班喜欢的人更多',['甲班','乙班','一样多'],a>b?'甲班':'乙班','占比相同不一定人数相同，还要看总人数。')],
    why:'两个扇形明明一样大，为什么人数还可能不同？'};
}

function triangle(i){
  const sets=i?[[4,6,9],[3,6,10],[4,5,9]]:[[3,4,8],[3,4,7],[3,5,7]];
  const options=['能围成三角形','只能拉成直线','两条短边够不到'];
  return {prompt:'有三组小棒，每组都用三根。把最长的一根当作底边，另外两根从底边两端往中间靠。',
    diagram:{kind:'triangle',sets},tip:'比较两条短边的长度之和与最长边。刚好碰到时，三个端点在什么位置？',
    fields:sets.map(([a,b,c])=>pick([a,b,c].join('、')+' 厘米',options,options[a+b>c?0:a+b===c?1:2],'把两条短边接起来，再和最长的一根比一比。')),
    why:'两条短边之和恰好等于最长边时，为什么围不出一块有面积的地方？'};
}

function grid(kind,i){
  const shape=i?[[5,1],[7,1],[5,3]]:[[1,2],[3,2],[1,3]];
  const [dx,dy]=i?[-3,2]:[3,1],pivot=[4,4],axis=i?'y':'x';
  const map=([x,y])=>kind==='move'?[x+dx,y+dy]:kind==='mirror'?(axis==='x'?[8-x,y]:[x,8-y]):i?[y,8-x]:[8-y,x];
  const direction=kind==='move'?(i?'向左平移 3 格，再向上平移 2 格':'向右平移 3 格，再向上平移 1 格'):
    kind==='mirror'?'沿虚线翻折':'绕红点'+(i?'顺时针':'逆时针')+'旋转 90°';
  const prompts={move:'每个顶点移动的方向和格数要相同。',mirror:'对称点在虚线另一边，离虚线的格数保持不变。',turn:'从红点指向原来的点，把这条线段按指定方向转四分之一圈，长度不变。'};
  return {prompt:'把三角形 ABC '+direction+'。依次找出 A、B、C 的新位置。可以点方格的交点，也可以在下面填数对。',diagram:{kind,shape,axis,pivot},
    tip:prompts[kind],fields:shape.flatMap((point,j)=>map(point).map((value,k)=>number('ABC'[j]+'′ 的'+(k?'第二个数':'第一个数'),value,'先横着数，再竖着数。'+prompts[kind],'grid'))),
    why:'选一条边，比较变化前后的长度。你怎么验证它没有变？'};
}

const builders={land,surface,cone,product:i=>decimal('product',i),division:i=>decimal('division',i),quotient:i=>decimal('quotient',i),
  group:i=>factors('group',i),meet:i=>factors('meet',i),fraction,chart,triangle,move:i=>grid('move',i),mirror:i=>grid('mirror',i),turn:i=>grid('turn',i)};
export function problem(id,index){
  const topic=topicFor(id);
  if(!topic||![0,1].includes(index))throw Error('练习不存在');
  return {...topic,index,...builders[id](index)};
}
export function checkProblem(id,index,answers){
  const t=problem(id,index),fail=(at,feedback)=>({ok:false,at,feedback});
  if(!Array.isArray(answers)||answers.length!==t.fields.length)return fail(0,'请把每一项都填好。');
  for(const [j,f] of t.fields.entries()){
    const raw=answers[j];
    if(typeof raw!=='string'||!raw.trim())return fail(j,'请先完成这一项。');
    if(f.kind==='choice'){
      if(raw!==f.value)return fail(j,f.hint);
      continue;
    }
    const s=raw.normalize('NFKC').trim(),value=amount(s);
    if(!value)return fail(j,'请用数字填写。写分数时请用斜线，分母不能是 0。');
    if(f.kind==='integer'){
      if(!/^\d+$/.test(s)||value[0]<=0n)return fail(j,'这里需要一个大于 0 的整数。');
      if(!t.ratio&&!equal(value,amount(f.value)))return fail(j,f.hint);
    }else if(!equal(value,amount(f.value)))return fail(j,f.hint);
    if(f.kind==='fraction'&&!s.includes('/'))return fail(j,'数值对了，这次请换成分数写法。');
    if(f.kind==='grid'&&!/^\d+$/.test(s))return fail(j,'格点的位置请用自然数填写。');
  }
  if(t.ratio&&amount(answers[0])[0]!==amount(answers[1])[0]*BigInt(t.ratio))return fail(0,'商改变了。请检查被除数和除数是否同时扩大或缩小了相同的倍数。');
  return {ok:true,feedback:'这次填写的各项都对了。'};
}
