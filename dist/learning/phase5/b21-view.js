import{esc,input,select,button}from'../phase4/ui.js';
import{usesBriefChoices,briefChoices,selectedChoice,stats,population,round1,number,heights,sampleFormula,issueForDisplay}from'./b21-model.js';
const f=(k,l,v)=>input(k,l,v).replace('maxlength="2000"','maxlength="1500"'),sel=(k,l,v,o)=>select(k,l,v,o),btn=(a,l,x='')=>button('b21-'+a,l,x),fmt=n=>Number.isFinite(n)?String(Math.round(n*1e5)/1e5):'—';
const note=s=>`<p class="b21-note">${s}</p>`,card=s=>`<div class="b21-card">${s}</div>`,grid=s=>`<div class="b21-fields">${s}</div>`;
const table=(heads,rows)=>`<table class="b21-table"><thead><tr>${heads.map(s=>`<th>${esc(s)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(s=>`<td>${esc(s)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const svg=(h,s,label)=>`<svg class="b21-graph" viewBox="0 0 720 ${h}" role="img" aria-label="${esc(label)}">${s}</svg>`;
const text=(x,y,s,attrs='')=>`<text x="${x}" y="${y}" ${attrs}>${esc(s)}</text>`;
const line=(x1,y1,x2,y2,c='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${c}/>`;
const cA='#718db4',cB='#b88a60';
const metricLabels={mean:'总量均分后每份',median:'排队的中间位置',mode:'出现最多的值（并列都写，用逗号分开；没有则留空）',range:'最大与最小相差',q1:'下半队的中间',q3:'上半队的中间',iqr:'上下半队中间相差',total:'应有的总量',missing:'缺的那份'};
function dots(a,b,unit='',opts={}){
 const all=[...a,...(b||[])],lo=opts.domain?.[0]??Math.min(...all),hi=opts.domain?.[1]??Math.max(...all),span=hi-lo||1,x=n=>72+578*(n-lo)/span;
 const stackMax=v=>Math.max(...[...new Set(v)].map(n=>v.filter(k=>k===n).length),1),ma=stackMax(a),mb=stackMax(b||[]),ya=70+18*ma,yb=opts.back?ya:ya+100+18*mb,h=opts.back?ya+18*mb+85:(b?yb:ya)+65;
 let s='';
 const axis=(y,labelsY)=>{let z=line(65,y,665,y);for(let i=0;i<=5;i++){const n=lo+span*i/5;z+=line(x(n),y,x(n),y+5)+text(x(n),labelsY,fmt(n),'text-anchor="middle"');}return z;};
 const row=(values,y,color,label,dir=-1)=>{let z=text(18,dir<0?y-8:y+25,label),seen=new Map();values.forEach(n=>{let k=seen.get(n)||0;seen.set(n,k+1);z+=`<circle cx="${x(n)}" cy="${y+dir*(12+k*18)}" r="6" fill="${color}"><title>${fmt(n)} ${esc(unit)}</title></circle>`;});if(!opts.back)z+=axis(y,y+23);return z;};
 s+=row(a,ya,cA,opts.labels?.[0]||'甲');if(b)s+=row(b,yb,cB,opts.labels?.[1]||'乙',opts.back?1:-1);if(opts.back)s+=axis(ya,ya+18*mb+24);
 if(opts.bounds){for(const[z,y,c]of[[opts.bounds.slice(0,2),opts.back?ya+18*mb+40:ya+35,cA],...(b?[[opts.bounds.slice(2,4),opts.back?ya+18*mb+52:yb+35,cB]]:[])])if(z.every(Number.isFinite)&&z[0]<=z[1])s+=line(x(z[0]),y,x(z[1]),y,`style="stroke:${c};stroke-width:5"`);}
 if(opts.center){for(const[v,y]of[[a,ya],...(b?[[b,yb]]:[])]){const mean=stats(v).mean,labelY=y-18*stackMax(v)-24;s+=line(x(mean),labelY+8,x(mean),y+5,'class="b21-center"')+text(x(mean),labelY,'均分 '+fmt(mean),'text-anchor="middle"');}}
 s+=text(650,h-10,unit,'text-anchor="end"');return svg(h,s,opts.ariaLabel||`共同数轴${lo}到${hi}${unit}，甲${a.length}条${b?'、乙'+b.length+'条':''}`);
}
// Observation before terminology, only for the existing reaction-time configuration.
function reactionSummaryGuide(t){
 const near=t.values.filter(n=>n>=.2&&n<=.5);
 if(t.type!=='x-statbrief'||t.unit!=='秒'||t.who!=='25位模拟参与者'||t.attribute!=='看到信号到按键的时间'||t.values.length!==25||t.unusual!==4.2||near.length!==24||!t.values.includes(t.unusual))return null;
 return '<section class="b21-card" data-b21-reaction-guide><b>先看看发生了什么</b><p>想象屏幕亮起信号，25位模拟参与者看见后就按键。每人用同一计时程序记录一次。每个点代表一位参与者的一次反应时间；点越靠右，反应时间越长。</p>'
 +'<p><b>1. 观察全部记录（0～5秒）</b>：哪些点靠在一起，哪一个离其他点很远？</p><div data-b21-reaction-all>'+dots(t.values,null,t.unit,{domain:[0,5],labels:['记录'],ariaLabel:'全部反应时间记录，0至5秒'})+'</div>'
 +'<p><b>2. 放大近处（0.20～0.50秒）</b>：这只是同一批记录的一部分，其他点仍在上面的完整图中；两图刻度不同。大多数反应时间集中在哪里？</p><div data-b21-reaction-near>'+dots(near,null,t.unit,{domain:[.2,.5],labels:['记录'],ariaLabel:'近处局部反应时间记录，0.20至0.50秒，不包括范围外的点'})+'</div>'
 +'<p><b>3. 比一比</b>：最远的点说明什么？能只凭这些时间知道那位参与者为什么反应慢吗？想描述大多数人的反应时间时，平均数和中位数哪一个更容易受这个远值影响？</p>'
 +'<p><b>4. 把发现说清楚</b>：假如别人没看过这两张图，你怎样说明记录来自哪里、典型反应时间是多少、数据有多分散，以及还有一个特别远的记录？本题重点是选择统计量并表达观察结果；需要具体数值时，可以查阅下方的统计量参考值。</p></section>';
}
// The same observation-first approach for the existing commute-time summary.
// Match the exact source configuration (including its associated copies), not all minute-based tasks.
function commuteSummaryGuide(t,compact){
 if(t.type!=='x-statbrief'||t.unit!=='分钟'||t.who!=='这组参与者'||t.attribute!=='单程用时'||t.method!=='同一计时器，从出发到到达'||t.values.join(',')!=='5,6,7,8,9,10,12,14,18,30,70')return null;
 const near=t.values.filter(n=>n>=0&&n<=30);
 return '<section class="b21-card" data-b21-commute-guide><b>先看看发生了什么</b><p>这组参与者各记录一次单程通勤时间：用同一计时器，从出发计到到达。每个点代表一份记录；点越靠右，花的时间越长。</p>'
 +'<p><b>1. 观察全部记录（0～75分钟）</b>：一共有多少份？哪些点靠得比较近，哪一个点离其他点很远？</p><div data-b21-commute-all>'+dots(t.values,null,t.unit,{domain:[0,75],labels:['记录'],ariaLabel:'全部通勤时间记录，0至75分钟'})+'</div>'
 +'<p><b>2. 放大近处（0～30分钟）</b>：大多数人的通勤时间集中在哪个范围？这个局部图没有画出70分钟那一份，它仍在上面的完整图中；两图刻度不同。</p><div data-b21-commute-near>'+dots(near,null,t.unit,{domain:[0,30],labels:['记录'],ariaLabel:'通勤时间局部图，0至30分钟，不包括70分钟的记录'})+'</div>'
 +'<p><b>3. 比较远处的记录</b>：70分钟说明这次通勤用时特别长。仅凭这些记录，能知道为什么用了这么久吗？如果把全部用时相加再平分，70分钟会怎样影响平均数？原记录仍要保留。</p>'
 +'<p><b>4. 选择统计量</b>：把时间从短到长排好，比较平均数与中位数，哪一个更适合描述这组人的典型通勤时间？再想想怎样说明中间一半记录的分布。</p>'
 +(compact?'<p><b>5. 把发现说清楚</b>：选一组统计量，说说理由，再想想这份摘要能描述谁。想补充对70分钟那份记录的发现，可以在下方写下自己的话。</p></section>'
 :'<p><b>5. 把发现说清楚</b>：先用下方的表单介绍记录来自哪里、共有几份、通常要多久、数据有多分散，再点「把它们拼成一段摘要」。需要具体数值时，可以查阅统计量参考值。</p><p>想补充70分钟这份记录的发现吗？摘要表单没有单独填写这份记录的地方。可以在页面底部展开「用自己的话留下发现（可选）」，写下你观察到的现象，以及仅凭这些时间还不能知道什么。这段原话会保存，但不参与自动判题。</p></section>');
}
// Display-only calculation aids. Use the same lower/upper-half convention as five().
function statBriefField(key,value,medianLabel,meanLabel){
 const label='<span data-b21-stat-label="fallback">'+(key==='center'?'中位数或平均数（按所选统计量）':'四分位距或平均绝对离差（按所选统计量）')+'</span><span data-b21-stat-label="median">'+medianLabel+'</span><span data-b21-stat-label="mean">'+meanLabel+'</span>';
 return f(key,'',value).replace('<label class="field">','<label class="field">'+label).replace(' aria-label=""','');
}
// Summary is interpretation of the recorded data, not a second calculation lesson.
function statBriefReference(t){
 const s=stats(t.values),value=n=>String(Math.round(n*1e8)/1e8)+' '+t.unit;
 return '<details class="b21-card b21-calculation" data-b21-stat-reference><summary><b>查看本组统计量参考值（可选）</b></summary><p>系统根据全部'+t.values.length+'份原记录计算，包含远值；这些是供核对的参考值，不是你已填写或独立计算的结果。非整数统计量最多保留八位小数。</p>'
 +table(['统计量组合','中心位置','离散程度'],[['中位数与四分位距','中位数：'+value(s.median),'四分位距：'+value(s.iqr)],['平均数与平均绝对离差','平均数：'+value(s.mean),'平均绝对离差：'+value(s.mad)]])
 +'<p>中位数和四分位距侧重数据的中间位置和中间一半；平均数和平均绝对离差考虑全部数据。结合图形判断哪一组更适合表达你的发现。需要了解数值怎样算出时，再展开下面的计算方法。</p></details>';
}
function statBriefCalculation(t){
 const ordered=[...t.values].sort((a,b)=>a-b),h=Math.floor(ordered.length/2),odd=ordered.length%2;
 const group=(name,values,start)=>{
  const mid=[Math.floor((values.length-1)/2),Math.floor(values.length/2)];
  return '<div class="b21-quartile-group" data-b21-quartile-group="'+name+'"><b>'+name+' · '+values.length+'份</b><div class="b21-quartile-values">'+values.map((n,i)=>'<span data-b21-rank="'+(start+i+1)+'" data-b21-source-value="'+esc(n)+'"'+(mid.includes(i)?' class="middle" data-b21-middle="true"':'')+'><small>第'+(start+i+1)+'位</small>'+fmt(n)+'</span>').join('')+'</div><small>'+(mid[0]===mid[1]?'框出的中间值':'框出的两个中间值取平均')+'</small></div>';
 };
 const ss=stats(ordered),local=t.unit==='秒'&&ordered.length===25&&t.unusual===4.2&&ss.q1>=.2&&ss.q3<=.5;
 const lo=local?.2:ordered[0],hi=local?.5:ordered.at(-1),span=hi-lo||1,x=n=>72+578*(n-lo)/span;
 let ruler=line(72,69,650,69);
 for(let i=0;i<=6;i++){const value=lo+span*i/6;ruler+=line(x(value),69,x(value),75)+text(x(value),95,fmt(value),'text-anchor="middle"');}
 ruler+=line(x(ss.q1),39,x(ss.q3),39,'class="b21-quartile-distance"')+line(x(ss.q1),34,x(ss.q1),69)+line(x(ss.q3),34,x(ss.q3),69)+text(x(ss.q1),25,'Q1','text-anchor="middle"')+text(x(ss.q3),25,'Q3','text-anchor="middle"')+text(650,117,t.unit,'text-anchor="end"');
 const medianGuide='<details class="b21-card b21-calculation" data-b21-method-view="median"><summary><b>查阅计算方法：中位数与四分位距（可选）</b></summary><p>下方是全部原记录按从小到大排列，单位：'+esc(t.unit)+'。'+(odd?'整体中间一份不重复放入上下半组。':'整体中间在两个值之间，取它们的平均；上下半组各占一半。')+'</p>'
 +group('下半组',ordered.slice(0,h),0)
 +(odd?group('整体中间',ordered.slice(h,h+1),h):'<p>整体中位数：第'+h+'位和第'+(h+1)+'位取平均。</p>')
 +group('上半组',ordered.slice(-h),ordered.length-h)
 +'<p>下半组的中位数叫下四分位数 Q1；上半组的中位数叫上四分位数 Q3。分别用框出的原始记录求这两个值。</p><div data-b21-quartile-ruler>'+svg(125,ruler,(local?'局部刻度0.20至0.50秒，仅展示四分位位置；完整记录见排序及上图。':'原记录数轴。')+'Q1到Q3的距离为四分位距')+'</div><p>'+(local?'数轴为近处局部刻度，远处记录仍保留在全图与排序中。':'数轴使用原记录的最小值到最大值。')+'线段表示 Q1 到 Q3 的距离；<b>四分位距（IQR）= Q3 − Q1</b>。从排序求出两个四分位数，再算差值，填入下方。</p></details>';
 const meanGuide='<details class="b21-card b21-calculation" data-b21-method-view="mean"><summary><b>查阅计算方法：平均数与平均绝对离差（可选）</b></summary><p>单位：'+esc(t.unit)+'；全部'+ordered.length+'份记录（包括远值）：</p><div class="b21-quartile-values">'+ordered.map((n,i)=>'<span data-b21-mean-rank="'+(i+1)+'"><small>第'+(i+1)+'位</small>'+fmt(n)+'</span>').join('')+'</div><p>先把所有数相加，再除以份数，得到平均数。逐个计算原记录与平均数的绝对差（不分正负，差为0也要计入），将全部绝对差相加，再除以份数，这就是相对于平均数的平均绝对离差。</p><p>两种统计量的单位均与原记录相同；不要删掉远处记录。</p></details>';
 return medianGuide+meanGuide;
}
function bars(t,values,baseline=0){const labels=t.labels||['第一次','第二次'],groups=t.labels?2:1,L=labels.length,top=t.mode==='ordinal'?100:Math.max(...values.filter(Number.isFinite),...(t.values||[]),1),y=n=>245-195*(n-baseline)/(top-baseline||1);let s='';for(let i=0;i<=4;i++){let n=baseline+(top-baseline)*i/4;s+=line(55,y(n),680,y(n),'class="grid"')+text(46,y(n)+5,fmt(n),'text-anchor="end"');}for(let i=0;i<L;i++){let cx=85+(i+.5)*560/L;for(let g=0;g<groups;g++){const n=values[g*L+i];if(Number.isFinite(n)){const x=cx+(g?5:-35),w=groups===2?29:50;s+=`<rect x="${x}" y="${Math.min(y(n),245)}" width="${w}" height="${Math.abs(245-y(n))}" fill="${g?cB:cA}" rx="3"/>`+text(x+w/2,y(n)-9,fmt(n),'text-anchor="middle"');}}s+=text(cx,273,labels[i],'text-anchor="middle"');}s+=line(55,245,680,245)+text(65,22,groups===2?`甲（蓝） / 乙（橙） · ${t.unit}`:`起点 ${baseline} · 原数量`);return svg(300,s,'同尺柱图，起点'+baseline);}
const fold=(s,complete)=>complete?`<details class="b21-fold"><summary>查看或修改刚才的操作</summary>${s}</details>`:s;
const questions=(t,m)=>(t.questions||[]).map((q,i)=>q.options?sel('answers.'+i,q.label,m.answers[i],q.options):f('answers.'+i,q.label,m.answers[i])).join('');
const raw=(values,unit)=>`<details class="b21-fold"><summary>查看原记录（${values.length}份）</summary><p>${values.map(fmt).join('，')} ${esc(unit||'')}</p></details>`;
function sampleView(t,b){
 const ps=population(t),r=b.pending,last=b.runs.at(-1),unit=t.mode==='proportion'?'%':t.profile==='sleep'?'小时':'小时/周',nr=b.runs.length;
 // Only the existing fair-sampling imbalance question needs A/B counts
 // in its main view. Keep all identities and group data in the raw records.
 const showGroups=t.mode==='proportion'&&t.questions?.some(q=>(Array.isArray(q.value)?q.value.includes('frame'):q.value==='frame'));
 const showClub=t.profile==='exercise'&&t.methods.includes('club');
 const groupA=ps.filter(p=>p.group==='A').length,club=ps.filter(p=>p.club).length;
 const context=t.profile==='exercise'?('运动社团 '+club+'人，其余 '+(t.N-club)+'人。这里只是人为设定的总体。'):t.profile==='sleep'?'每个人的睡眠时间各有不同。':showGroups?'甲、乙两组各一半；每个人还记录了“是否步行”。':'每人记录是否步行。我们想观察抽样得到的步行比例。';
 let s=card(`<b>同一个模拟总体 · ${t.N}份记录</b><p>${context}</p>${showGroups?`<div class="b21-population" data-b21-group-summary><span>甲 ${groupA}</span><span>乙 ${t.N-groupA}</span></div>`:''}<small>从完整名单抽：人人都有机会。同一次不重复抽同一编号；下一次先全部放回。</small>`);
 if(r){
  const sum=r.values.reduce((s,n)=>s+n,0),a=r.ids.filter(id=>ps[id-1].group==='A').length,c=r.ids.filter(id=>ps[id-1].club).length;
  const groups=`甲组 ${a}份 · 乙组 ${r.n-a}份`;
  s+=card(`<b>第${nr+1}次 · ${r.method==='club'?'只从社团名单':'完整名单随机'} · 抽了${r.n}份</b>${showGroups?`<p data-b21-group-summary>${groups}</p>`:showClub?`<p data-b21-club-summary>社团 ${c}人 · 其余 ${r.n-c}人</p>`:''}<p data-b21-sample-value>${t.mode==='proportion'?`步行 ${sum}人 / ${r.n}人`:`记录总量 ${sum}${unit} / ${r.n}人`}</p><small data-b21-sample-formula>${sampleFormula(t)}；保留一位小数。</small>`)+`<details class="b21-fold" data-b21-raw-sample><summary>查看这次实际抽到的编号和记录</summary>${showGroups?'':`<p>总体：甲 ${groupA}人 · 乙 ${t.N-groupA}人；本次：${groups}</p>`}${table(['编号','来自','记录'],r.ids.map((id,i)=>[id,t.profile==='exercise'?(ps[id-1].club?'社团':'其余'):(ps[id-1].group==='A'?'甲组':'乙组'),r.values[i]]))}</details>`;
 }

 if(nr){const log=table(['第几次','抽法 / 份数','我的记录'+unit],b.runs.map((r,i)=>[i+1,(r.method==='club'?'社团':'全体')+' / '+r.n,fmt(r.estimate)]));s+=nr===t.runs?`<details class="b21-fold"><summary>查看这${nr}次的完整记录</summary>${log}</details>`:log;const runValues=b.runs.map(r=>r.estimate),domain=t.mode==='proportion'?[0,100]:t.profile==='sleep'?[6,11]:[0,8];s+=note('每个点是一整份样本得出的数，不是一个人的数。');if(t.compareSizes&&nr>5)s+=dots(runValues.slice(0,5),runValues.slice(5),unit,{domain,labels:['20份','60份']});else if(t.methods.includes('club')&&b.runs.some(r=>r.method==='all'))s+=dots(b.runs.filter(r=>r.method==='club').map(r=>r.estimate),b.runs.filter(r=>r.method==='all').map(r=>r.estimate),unit,{domain,labels:['社团','全体']});else s+=dots(runValues,null,unit,{domain,labels:['估计']});if(t.profile==='sleep')s+=note('再看个体记录：下面每个点才是一个人，两幅图使用相同的6到11小时刻度。')+dots((r||last).values,null,'小时',{domain:[6,11]});}
 return s;
}
export function visual(t,m){const b=m.board;let s='';
 if(t.type==='x-statcentre'){
  if(t.mode==='level'){const max=Math.max(...t.values),mean=stats(t.values).mean;s=svg(250,b.piles.map((n,i)=>`<rect x="${85+i*110}" y="${200-n/max*150}" width="65" height="${n/max*150}" fill="${cA}" rx="5"/>`+text(117+i*110,190-n/max*150,fmt(n),'text-anchor="middle"')+text(117+i*110,225,(i+1)+'号','text-anchor="middle"')).join('')+line(60,200-mean/max*150,650,200-mean/max*150,'class="b21-center"'),'同一总量的五堆')+note(`总量 ${fmt(b.piles.reduce((s,n)=>s+n,0))}${t.unit} · ${b.piles.length}份；虚线表示平分后的位置。`);}
  else if(['sort','quartile'].includes(t.mode)){s=card(`<b>把卡片从小到大排成队</b><div class="b21-cards">${b.order.length?b.order.map((id,i)=>`<span class="${t.mode==='quartile'&&i===Math.floor(t.values.length/2)&&t.values.length%2?'middle':''}">${fmt(t.values[id])}</span>`).join(''):'<span class="empty">从下面挑第一张</span>'}</div>`);if(t.mode==='quartile'&&b.order.length===t.values.length){const sorted=b.order.map(i=>t.values[i]),half=Math.floor(sorted.length/2);s+=table(['下半队','全队中间','上半队'],[[sorted.slice(0,half).join('，'),sorted.length%2?sorted[half]:sorted.slice(half-1,half+1).join('与'),sorted.slice(-half).join('，')]])+note('奇数个时，中间一张不再放进两半；偶数个时，两半各占一半。');}}
  else if(t.mode==='missing')s=card(`<b>${t.targetCount}份，每份平分后${t.targetMean}</b><p>已知 ${t.values.join('、')}，还有一份空着。</p><p>你搭出的总量：${fmt(b.total)}；补上的一份：${b.values.length>t.values.length?fmt(b.values.at(-1)):'待补'}</p>`);
  else s=table(['原来的记录','现在的记录'],[[t.values.join('，'),b.values.join('，')]])+dots(b.values,null,t.unit)+note(`原来 ${t.values.length}份、总量${fmt(stats(t.values).sum)}；现在 ${b.values.length}份、总量${fmt(stats(b.values).sum)}。${t.mode==='append'?'新增的0也是一份真实记录。':'这是暂时修改作对照，原记录仍保留。'}`);
 }
 if(t.type==='x-meandistance'){s=dots(t.values,null,t.unit,{center:b.anchor!==null});if(b.anchor!==null){const max=Math.max(...t.values.map(n=>Math.abs(n-b.anchor)),1);s+=svg(55+t.values.length*36,t.values.map((n,i)=>text(25,32+i*36,fmt(n))+(b.distances[i]===null?text(110,32+i*36,'还没量'):line(100,27+i*36,100+460*b.distances[i]/max,27+i*36,'style="stroke:#718db4;stroke-width:8"')+text(575,32+i*36,fmt(b.distances[i])))).join('')+text(100,45+t.values.length*36,'从共同位置出发，距离0也算一份'),'逐条距离，同一刻度');}s+=note(`现在量第${b.cursor+1}份：${t.values[b.cursor]}${t.unit}。共同位置：${fmt(b.anchor)}。`);}
 if(t.type==='x-distribution'){s=dots(b.a,b.b,t.unit,{back:t.backToBack,center:t.showMad,bounds:b.marked?[b.marked.lowA,b.marked.highA,b.marked.lowB,b.marked.highB]:null});if(t.showMad)s+=table(['记录','均分位置','离均分位置的平均距离'],[["甲",fmt(stats(b.a).mean),fmt(stats(b.a).mad)],["乙",fmt(stats(b.b).mean),fmt(stats(b.b).mad)]]);if(t.mode==='cluster')s+=raw(b.a,t.unit)+note('全图保留0.21到4.2秒的真实间距。近处挤在一起时，可展开原记录核对；没有把空隙偷偷压短。');else s+=raw(b.a,t.unit)+raw(b.b,t.unit);if(t.repeats)s+=card('同一总体重复抽样，中间位置：'+t.repeats.join('、')+'。');if(t.swap&&b.swapped)s+=note('已换成新形状：中心之差和平均距离保持不变，再看共同覆盖的区间。');}
 if(t.type==='x-statbrief'){s=(reactionSummaryGuide(t)||commuteSummaryGuide(t,usesBriefChoices(t,m))||dots(t.values,null,t.unit))+card(`<b>这份记录从哪里来</b><p>${esc(t.who)} · ${esc(t.attribute)} · ${esc(t.method)} · 单位${esc(t.unit)}</p>`)+raw(t.values,t.unit);if(b.saved&&!usesBriefChoices(t,m)){const p=b.saved,unitLabel=p.unit==='none'?'（没有单位）':p.unit||'（单位待核对）';s+=card(`<b>你拼出的摘要</b><p>${p.who==='who'?esc(t.who):'对象待核对'}，共${esc(p.n)}份；${p.attribute==='attribute'?esc(t.attribute):'测量内容待核对'}。${p.method==='method'?esc(t.method):'方法待核对'}。</p><p>${p.pair==='median'?'中位数 / 四分位距（IQR）':p.pair==='mean'?'平均数 / 平均绝对离差（MAD）':'统计量待选择'}：${esc(p.center)} / ${esc(p.spread)} ${esc(unitLabel)}。${t.unusual?(p.outlier.trim()?'另有远处记录'+esc(p.outlier)+esc(unitLabel)+'，需要核对背景。':'远处记录还没填。'):''}</p><small>${p.scope==='records'?'这份摘要只描述这些记录。':'结论范围待核对。'}</small>`);}}
 if(t.type==='x-digitalsets')s=table(['原人数','甲','乙'],t.labels.map((l,i)=>[l,t.a[i],t.b[i]]))+bars(t,b.heights||Array(t.a.length*2).fill(null))+note(t.mode==='ordinal'?'甲20人，乙40人。图用百分比；等级有顺序，不代表相邻感受差一样大。':'同类别两根柱子用相同的零点和刻度。');
 if(t.type==='x-mediarepair'){
  if(t.mode==='axis')s=bars(t,t.values,b.axis)+note(b.axis===90?'这张柱图从90开始，零到90没有画出。':'现在从0开始，原数据仍是94和96。');
  else if(t.mode==='context'){const r=t.records[Math.min(b.cursor,t.records.length-1)];s=card(`<b>原记录：${esc(r.raw)}</b><p>查到的证据：${esc(r.proof)}</p><small>已处理 ${b.cursor}/${t.records.length} 张原卡片</small>`);}
  else{s=card(`<b>原调查</b><p>${esc(t.who)}；${t.n}人中${t.k}人${t.claimKind==='fitness'?'达到这次体能标准':'选择喜欢X'}。</p>`);if(b.saved)s+=card(`<b>你修改后的说法</b><p>${b.saved.scope==='sample'?esc(t.who):'所有人'}中，${esc(b.saved.n)}人里有${esc(b.saved.k)}人${t.claimKind==='fitness'?'达到这次标准':'选择喜欢X'}。</p><small>${b.saved.headline==='bounded'&&b.saved.precision==='limited'?'这次选择参与者的方法有局限，不能直接代表全体。':'标题和结论范围还需要核对。'}</small>`);}
 }
 if(t.type==='x-samplelab')s=sampleView(t,b);
 if(t.type==='x-estimate'){s=card(`<b>${t.mode==='count'?`${t.n}人中${t.k}人步行`:`抽${t.n}人，平均${t.mean}${t.unit}`}</b><p>想了解的是全体${t.N}人${t.mode==='count'?'有多少人步行':'的平均阅读时间'}。</p>${t.validSample===false?'<p>这份样本只来自同一小组，选择方法可能偏。</p>':'<small>来自完整名单的一次随机抽样。</small>'}`);if(t.mode==='count')s+=`<div class="b21-tiles">${Array.from({length:t.N/t.n},(_,i)=>`<div class="${i<b.parts?'filled':''}">${i<b.parts?`${t.n}人<br>约${t.k}人步行`:'待铺'}</div>`).join('')}</div>`+note(`已铺到 ${b.parts*t.n}/${t.N}人，比例外推 ${b.total??0}人步行。${t.validSample===false?'这只是算式结果，不能据此放心估计总体。':'这是大约数，不是实际清点。'}`);}
 return`<div class="b21-world">${note('模拟记录 · 动一动，看看结论怎样改变')}${s}</div>`;
}
const focusOptions=[['middle','侧重中间一半，受远值影响较小'],['all','把全部记录算进去，远值会影响平均数']];
const scopeOptions=[['records','只描述这组记录'],['everyone','可以代表所有人']];
const labelOf=(rows,id)=>rows.find(([key])=>key===id)?.[1];
function briefPreview(t,m){
 const choices=briefChoices(t);
 const parts=t.unusual?[
  selectedChoice(choices.participants,m)?.[1]||'待选择记录对象和份数',
  selectedChoice(choices.measurement,m)?.[1]||'待选择测量说明'
 ]:[t.who+'的 '+t.values.length+' 份'+t.attribute+'记录，'+t.method+'，单位是'+t.unit];
 const pair=selectedChoice(choices.pair,m);
 parts.push(pair?pair[1]+'（'+t.unit+'）':'待选择统计量');
 const reason=t.unusual?labelOf(focusOptions,m.reason):labelOf(t.questions[0].options,m.answers[0]);
 parts.push(reason||'待选择理由');
 if(t.unusual)parts.push(m.outlier.trim()?'远处记录为 '+m.outlier+' 秒，原因还要核实':'待填写远处记录');
 parts.push(labelOf(scopeOptions,m.scope)||'待选择描述范围');
 return parts.join('。')+'。';
}
function briefControls(t,m){
 const options=briefChoices(t);
 const choice=(key,label)=>sel(key,label,selectedChoice(options[key],m)?.[0]||'',options[key]);
 const source=t.unusual?choice('participants','谁的记录，共有几份')+choice('measurement','量了什么，怎样量，用什么单位'):'';
 const reason=t.unusual?sel('reason','这对统计量侧重什么',m.reason,focusOptions):questions(t,m);
 const fields=source+choice('pair','选一组统计量（'+t.unit+'）')+reason+
  (t.unusual?f('outlier','还要提到哪个远处记录（秒）',m.outlier):'')+
  sel('scope','这份摘要能描述谁',m.scope,scopeOptions);
 return '<section class="b21-summary-fields" data-brief-choices>'+
  note((t.unusual?'':'这组记录的来历和份数已给出。')+'两组数值已算好。选出适合这组记录的统计量，再说明理由。')+
  grid(fields)+'<div class="b21-card"><b>我的摘要预览</b><p aria-live="polite" data-brief-preview>'+esc(briefPreview(t,m))+'</p></div>'+
  statBriefReference(t)+statBriefCalculation(t)+'</section>';
}
export function controls(t,m){const b=m.board;let s='',ready=true;
 if(t.type==='x-statcentre'){
  if(['sort','quartile'].includes(t.mode)){s+=fold(`<div class="b21-pick">${t.values.map((n,i)=>btn('put',fmt(n),`data-index="${i}" ${b.order.includes(i)?'disabled':''}`)).join('')}</div>${btn('undo','退回最后一张')}`,b.order.length===t.values.length);ready=b.order.length===t.values.length;}
  if(t.mode==='level')s+=grid(sel('from','从哪堆拿出',m.from,t.values.map((_,i)=>[String(i),(i+1)+'号']))+sel('to','放进哪堆',m.to,t.values.map((_,i)=>[String(i),(i+1)+'号']))+f('amount','搬多少分',m.amount))+btn('transfer','搬过去，总分不变');
  if(t.mode==='change'||t.mode==='append'){s+=!b.started?sel('guess','先猜均分位置会怎样',m.guess,[['up','升高'],['down','降低'],['same','不变'],['unknown','还不确定']])+btn('start','保留猜想，试试看'):btn('change',t.mode==='append'?'加上这份0':'移动最远的值',b.changed?'disabled':'');ready=b.changed;}
  if(t.mode==='missing')s+=grid(f('total','先拼出应有总量',m.total)+f('value','缺的那份是多少',m.value))+btn('whole','搭好总量')+btn('missing','补回这一份');
  if(ready)s+=grid((t.metrics||[]).map((k,i)=>f('metrics.'+i,metricLabels[k],m.metrics[i])).join(''));
 }
 if(t.type==='x-meandistance'){s=b.anchor===null?f('anchor','先找所有记录的平均位置',m.anchor)+btn('anchor','定下共同位置'):f('distance',`第${b.cursor+1}份离共同位置多远`,m.distance)+btn('distance','放好这段距离')+`<details class="b21-fold"><summary>回看或修改某一条</summary>${t.values.map((n,i)=>btn('row',`${i+1}号：${n}`,`data-index="${i}"`)).join('')}</details>`;ready=b.distances.every(n=>n!==null);if(ready)s+=f('value','把所有距离平均，每份多少',m.value);}
 if(t.type==='x-distribution'){if(t.swap)s+=btn('swap','换一种形状',b.swapped?'disabled':'');s+=grid(f('lowA',t.mode==='cluster'?'主要一簇左端':'甲最小值',m.lowA)+f('highA',t.mode==='cluster'?'主要一簇右端':'甲最大值',m.highA)+(b.b?f('lowB','乙最小值',m.lowB)+f('highB','乙最大值',m.highB):f('outlier','特别远的那份',m.outlier)))+btn('mark','在尺上标出范围');ready=!!b.marked;}
 if(usesBriefChoices(t,m)){s+=briefControls(t,m);ready=false;}
 else if(t.type==='x-statbrief')s+='<div class="b21-summary-fields">'+grid(sel('who','是谁的记录',m.who,[['who',t.who],['all','所有人']])+f('n','一共有几份',m.n)+sel('attribute','量的是什么',m.attribute,[['attribute',t.attribute],['unrelated','没说量了什么']])+sel('method','怎样量的',m.method,[['method',t.method],['unknown','不知道来源']])+sel('unit','使用的单位',m.unit,[[t.unit,t.unit],['none','没有单位']])+sel('pair','选择中心位置和离散程度的统计量',m.pair,[['median','中位数 + 四分位距（IQR）'],['mean','平均数 + 平均绝对离差（MAD）']])+(t.allowedPairs?sel('reason','这对统计量侧重什么',m.reason,[['middle','描述中位数和中间一半，少受远值影响'],['all','把全部值算进去，也说明远点会影响平均数']]):''))+'<p class="b21-note">本题要说明为什么选择这组统计量，以及它们怎样描述这组记录。不必先重做四分位数或平均绝对离差的计算练习。</p>'+statBriefReference(t)+statBriefCalculation(t)+grid(statBriefField('center',m.center,'中位数','平均数')+statBriefField('spread',m.spread,'四分位距（IQR）','平均绝对离差（MAD）')+(t.unusual?f('outlier','还要提到哪个远处记录',m.outlier):'')+sel('scope','这份摘要能描述谁',m.scope,[['records','这些记录'],['everyone','所有人']]))+btn('report','把它们拼成一段摘要')+'</div>';
 if(t.type==='x-digitalsets'){s+=fold(sel('axis','两组的刻度',m.axis,[['same','相同的0和刻度'],['different','各自放大到一样高']])+(t.mode==='ordinal'?sel('choice','类别怎样排',m.choice,[['ordered','从不→有时→经常→总是'],['size','各自按人数大小排']]):'')+grid(t.labels.map((l,i)=>f('heights.'+i,'甲 · '+l+'（'+t.unit+'）',m.heights[i])+f('heights.'+(t.labels.length+i),'乙 · '+l+'（'+t.unit+'）',m.heights[t.labels.length+i])).join(''))+btn('build','按这些数搭出两组柱子'),!!b.heights&&b.heights.every((n,i)=>n===heights(t)[i]));}
 if(t.type==='x-mediarepair'){
  if(t.mode==='axis')s+=sel('axis','把柱图的起点换成',m.axis,[['0','0'],['90','90']])+btn('axis','换起点，看差别');
  else if(t.mode==='context')s+=sel('choice','根据这张原卡怎么处理',m.choice,[['correct','按原文件改为0.42'],['keep','保留4.2并说明背景'],['unknown','先标记待核对，不擅自删改']])+btn('handle','留下处理方式',b.cursor===t.records.length?'disabled':'');
  else s+=grid(f('n','实际问过几人',m.n)+f('k','其中有几人符合',m.k)+sel('scope','标题里的对象',m.scope,[['sample',t.who],['all','所有孩子']])+sel('headline','标题的说法',m.headline,[['bounded','这次问到的人中，有这些记录'],['absolute','这证明每个人都如此']])+sel('precision','结尾怎样说',m.precision,[['limited','参加方式可能有偏，不能直接代表全体'],['sure','结果可以推广到所有人']]))+btn('headline','生成这个说法');
 }
 if(t.type==='x-samplelab'){ready=b.runs.length===t.runs;s=b.pending?f('estimate',`这次${t.mode==='proportion'?'步行比例（%）':'平均值'}，保留一位小数`,m.estimate)+btn('record','记下这次结果，全部放回'):!ready?btn('draw',`第${b.runs.length+1}/${t.runs}次 · 抽${t.sizes?.[b.runs.length]||t.n}份`):note('这几次的抽样都已留下。可以对照图，看看变化。');}
 if(t.type==='x-estimate')s+=(t.mode==='count'?btn('expand',`再铺一份${t.n}人`,b.parts===t.N/t.n?'disabled':''):'')+grid(sel('target','这次想估计谁',m.target,[['population','全体'],['sample','只说样本自己']])+f('population','全体人数',m.population)+f('n','样本人数',m.n)+(t.mode==='count'?f('rate','样本中的比例（可写18/60）',m.rate):'')+f('estimate',t.mode==='count'?'外推步行人数':'全体平均时间的估计',m.estimate)+sel('precision','这个数是什么',m.precision,[['approx','带不确定的估计'],['exact','准确清点结果']])+sel('scope','抽法支持怎样的结论',m.scope,[['random','完整名单随机抽，可作有不确定的估计'],['invalid','选人可能偏，不能放心推广']]))+btn('estimate','留下估计与限制');
 if(ready&&t.compareSizes)s+=grid(f('lowA','抽20份的五次估计：最小%',m.lowA)+f('highA','抽20份的五次估计：最大%',m.highA)+f('lowB','抽60份的五次估计：最小%',m.lowB)+f('highB','抽60份的五次估计：最大%',m.highB));
 if(ready)s+=questions(t,m);
 const issue=issueForDisplay(t,m);s+=issue?`<p role="status" class="b21-issue">${esc(issue)}</p>`:'';
 return`<div class="b21-controls">${s}<details class="b21-fold"><summary>用自己的话留下发现（可选）</summary>${f('prose','我的解释或新问题',m.prose)}<small>原话会保存，暂不自动判断这段解释。</small></details></div>`;
}
export const render=(t,m)=>`<div id="extra-visual">${visual(t,m)}</div><div id="extra-controls">${controls(t,m)}</div>`;

// Render only a checked error. Input changes invalidate it even without a full render.
export function syncStatBriefHint(root,checked,t,m){
 const preview=root.querySelector('[data-brief-preview]');
 if(preview&&usesBriefChoices(t,m)){
  const text=briefPreview(t,m);
  if(text!==preview.textContent)preview.textContent=text;
 }
 const previous=root.querySelector('[aria-describedby="b21-field-hint"]');
 if(previous){
  previous.removeAttribute('aria-invalid');
  previous.removeAttribute('aria-describedby');
  root.querySelector('#b21-field-hint')?.remove();
 }
 const field=checked.result?.feedbackField;
 if(checked.status!=='revise'||!field)return;
 const control=root.querySelector('[data-xfield="'+field+'"]');
 if(!control)return;
 const hint=document.createElement('small');
 hint.id='b21-field-hint';
 hint.className='b21-issue';
 hint.textContent=checked.result.feedback;
 control.after(hint);
 control.setAttribute('aria-invalid','true');
 control.setAttribute('aria-describedby',hint.id);
}
