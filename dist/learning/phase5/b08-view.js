import{esc,button,input,select}from'../phase4/ui.js';
import{Q,ticks,decimal,romanParts}from'./b08-math.js';
import{columns,rowValue,shifted,addColumns,roundUnit,partsFor}from'./b08-model.js';
const labels={7:'千万',6:'百万',5:'十万',4:'万',3:'千',2:'百',1:'十',0:'一','-1':'十分之一','-2':'百分之一','-3':'千分之一','-4':'万分之一','-5':'十万分之一','-6':'百万分之一'};
const value=e=>e>=0?String(10**e):'1 / '+String(10**-e);
const field=(key,label,v)=>input(key,esc(label),v,'inputmode="decimal" autocomplete="off" spellcheck="false"');
const slider=(key,label,v)=>`<label class="field b8-slider">${esc(label)}<input type="range" min="0" max="1000" step="1" data-xfield="${key}" aria-label="${esc(label)}" value="${v}"><span class="muted">拖动圆点，也可以用方向键微调</span></label>`;
const active=(t,m)=>t.values.length>1?`<div class="b8-tabs">${t.values.map((v,i)=>button('wide-active',`${i+1} · ${v}`,`data-index="${i}" aria-pressed="${m.active===i}"`)).join('')}</div>`:'';
function cells(cols,row,editable=false){return`<div class="b8-columns" style="--n:${cols.length}">${cols.map((e,i)=>`<section class="${e===0?'point-edge':''}"><span>${labels[e]||'位置'+e}</span><small>${value(e)}</small><strong>${row[i]??0}</strong>${editable?`<div class="b8-coins">${Array.from({length:row[i]},()=>'<i></i>').join('')||'<span>空着</span>'}</div>${button('wide-add','＋',`data-index="${i}" data-delta="1" aria-label="添一个${labels[e]}" ${row[i]>=9?'disabled':''}`)}${button('wide-add','−',`data-index="${i}" data-delta="-1" aria-label="拿走一个${labels[e]}" ${row[i]===0?'disabled':''}`)}`:''}</section>`).join('')}</div>`;}
// On a large range, two genuinely different values may share one visible dot.
// Only magnify current learner-set axis positions; never infer a slider history.
function closeOrderZoom(low,high,markers){
 const min=Number(low),max=Number(high);
 if(!Number.isSafeInteger(min)||!Number.isSafeInteger(max)||max<=min||markers.length<2)return '';
 const placed=markers.map(({p,label},i)=>({p:Number(p),label:String(label),i}));
 if(placed.some(m=>!Number.isInteger(m.p)||m.p<0||m.p>1000||!/^[1-9][0-9]*$/.test(m.label)||!Number.isSafeInteger(Number(m.label))))return '';
 const sorted=[...placed].sort((a,b)=>a.p-b.p||a.i-b.i);
 let close=null;
 for(let i=1;i<sorted.length;i++){
  const gap=sorted[i].p-sorted[i-1].p;
  if(gap>0&&(!close||gap<close.gap))close={left:sorted[i-1],right:sorted[i],gap};
 }
 if(!close||close.gap*.71>=12)return '';
 let start=Math.max(0,Math.floor((close.left.p-2)/10)*10);
 let end=Math.min(1000,Math.ceil((close.right.p+2)/10)*10);
 if(end<=start)return '';
 if(close.gap/(end-start)*710<90){
  start=Math.max(0,close.left.p-close.gap);
  end=Math.min(1000,close.right.p+close.gap);
 }
 const value=p=>Math.round(min+(max-min)*p/1000);
 const x=p=>55+(p-start)/(end-start)*710;
 return `<g class="b8-axis-zoom" role="group" aria-label="从${value(start)}到${value(end)}的局部放大数轴">`+
  `<text x="55" y="143">近处两点 · 局部放大（按当前标记位置）</text>`+
  '<path d="M55 193H765"/><path d="M55 185v16"/><path d="M765 185v16"/>'+
  `<text x="55" y="235">${value(start)}</text><text x="765" y="235">${value(end)}</text>`+
  [close.left,close.right].map(p=>`<path class="b8-mark" d="M${x(p.p)} 173v20"/>`+
   `<circle class="b8-mark" cx="${x(p.p)}" cy="193" r="6"/>`+
   `<text class="b8-zoom-value" x="${x(p.p)}" y="168">${esc(p.label)}</text>`).join('')+'</g>';
}
function axis(low,high,markers=[],middle=true,spreadLabels=false){
 const labelY=markers.map((_,i)=>i%2?48:20);
 if(spreadLabels)markers.map((m,i)=>({i,p:Number(m.p)})).sort((a,b)=>a.p-b.p||a.i-b.i).forEach(({i},rank)=>{labelY[i]=rank%2?48:20;});
 const zoom=spreadLabels?closeOrderZoom(low,high,markers):'';
 return `<svg class="b8-axis" viewBox="0 0 820 ${zoom?250:126}" role="img" aria-label="从${esc(low)}到${esc(high)}的数轴">`+
  '<path d="M55 66H765"/>'+
  [55,410,765].map((x,i)=>`<path d="M${x} 58v16"/><text x="${x}" y="104">${i===0?esc(low):i===2?esc(high):middle?'一半':''}</text>`).join('')+
  markers.map(({p,label},i)=>`<path class="b8-mark" d="M${55+p*.71} 25v40"/><circle class="b8-mark" cx="${55+p*.71}" cy="66" r="6"/><text class="b8-mark-label" x="${Math.max(65,Math.min(755,55+p*.71))}" y="${labelY[i]}">${esc(label)}</text>`).join('')+
  zoom+'</svg>';
}
function moveBoard(t,m){const v=shifted(t.start,m.shift),s=decimal(v),max=Math.max(2,...[String(t.start),s].map(x=>x.split('.')[0].length-1)),min=-Math.max(2,...[String(t.start),s].map(x=>(x.split('.')[1]||'').length)),cols=Array.from({length:max-min+1},(_,i)=>max-i);return cells(cols,cols.map(e=>Math.floor(v/Math.round(Q*10**e))%10))+`<p class="b8-caption">小数点固定在“一”和“十分之一”之间 · 现在表示 <b>${s}</b></p>`;}
function buildRecord(t,m){
 const row=m.rows[m.active],cols=columns(t);
 return '<p class="b8-caption" data-b8-build-record>当前第'+(m.active+1)+'行 · 已摆 '+row.reduce((sum,n)=>sum+n,0)+' 枚筹码'+(row.some(n=>n)?' · 现在表示 '+decimal(rowValue(row,cols)):' · 还没有摆筹码')+'（不是检查结果）</p>';
}
function shiftRecord(t,m){
 if(m.committed===null||!m.trace.length||!['shift','scale'].includes(t.mode))return '';
 let net=0;const steps=m.trace.map(d=>{const before=decimal(shifted(t.start,net));net+=d;return before+(d>0?' × 10 = ':' ÷ 10 = ')+decimal(shifted(t.start,net));});
 return '<div class="b8-caption" data-b8-shift-record><p>实际移动 '+steps.length+' 次 · 当前'+(net>0?'向左 '+net+' 格':net<0?'向右 '+(-net)+' 格':'回到原位')+'</p><p>最近操作：'+steps.slice(-4).join('；')+'</p></div>';
}
function compareRecord(t,m){
 if(t.type!=='x-wideboard'||t.mode!=='compare')return '';
 const c=columns(t),rows=m.rows.map((r,i)=>'第'+(i+1)+'行：'+r.map((n,j)=>n+' 个'+labels[c[j]]).join('；'));
 rows.push('每一列是相同的单位。空位按零看，从最大的单位开始逐列比较。');
 const picked=m.first==='same'?'各位相同':m.first!==''?labels[c[Number(m.first)]]:'尚未选择';
 if(picked)rows.push('自己选的第一处差别：'+picked+'；关系：'+(m.relation||'尚未选择')+'。');
 return '<div class="b8-caption" data-b8-compare-record>'+rows.map(v=>'<p>'+esc(v)+'</p>').join('')+'<p>这是当前摆出的量与选择，不是检查结果。</p></div>';
}
export function visual(t,m){return wideVisualBody(t,m)+compareRecord(t,m);}
function wideVisualBody(t,m){switch(t.type){
 case'x-wideboard':if(['build','compare','puzzle'].includes(t.mode))return active(t,m)+`<p class="b8-caption">${t.mode==='puzzle'?`六个数字合计：${m.rows[0].reduce((s,x)=>s+x,0)} / ${t.sum}`:`第${m.active+1}行 · 用筹码摆出 ${t.values[m.active]}`}<span>每个筹码按所在格的单位计数</span></p>`+cells(columns(t),m.rows[m.active],true)+(t.mode==='build'?buildRecord(t,m):'')+(t.mode==='compare'?`<div class="b8-comparison">${m.rows.map((r,i)=>`<span>第${i+1}行：${decimal(rowValue(r,columns(t)))}</span>`).join('<b>?</b>')}</div>`:'');
  else if(t.mode==='line')return axis(t.min,t.max,[{p:m.positions[0],label:m.touched[0]?t.values[0]:'把点移到合适位置'}],false);
  else return `<div class="b8-cards">${t.values.map((v,i)=>button('wide-order',t.notation?.[i]||v,`data-index="${i}" aria-pressed="${m.order.includes(i)}"`)).join('')}</div><p class="b8-caption">从小到大：${m.order.map(i=>esc(t.notation?.[i]||t.values[i])).join(' → ')||'依次点卡片；再点一次可取回'}</p>`+(t.conversions?'':axis(t.min,t.max,m.positions.map((p,i)=>({p,label:m.touched[i]?t.values[i]:'?'})),false,true));
 case'x-wideshift':{const locked=m.committed===null;return`<p class="b8-caption">原来 ${t.start}${locked?'':` · 先前猜 ${esc(m.committed)}`}</p>`+(t.mode==='add'?cells(addColumns,m.u)+`<div class="b8-actions">${[-1,1].map(d=>button('wide-move',d>0?'添一千':'拿走一千',`data-delta="${d}" ${locked||m.u[1]+d<0||m.u[1]+d>19?'disabled':''}`)).join('')}${button('wide-swap','十个千合成一万',`data-kind="up" data-index="1" ${locked||m.u[1]<10?'disabled':''}`)}${button('wide-swap','拆一万，换十个千',`data-kind="down" data-index="0" ${locked||m.u[0]<1||m.u[1]>9?'disabled':''}`)}</div><p class="muted">添取记录：${m.moves.map(d=>d>0?'＋1000':'−1000').join('，')||'还没添取'}</p>`:moveBoard(t,m)+`<div class="b8-actions">${button('wide-move','← 数字向左一格 · ×10',`data-delta="1" ${locked||shifted(t.start,m.shift+1)===null?'disabled':''}`)}${button('wide-move','数字向右一格 · ÷10 →',`data-delta="-1" ${locked||shifted(t.start,m.shift-1)===null?'disabled':''}`)}</div><p class="b8-trace">${t.factors?'1 ':''}${m.trace.map(d=>d>0?'× 10':'÷ 10').join('　')||'先留下猜想，再移动'}</p>`+shiftRecord(t,m));}
 case'x-roundwork':{const s=m.steps[m.active],u=roundUnit(t,m);return active(t,m)+`<p class="b8-caption">原数 <b>${t.values[m.active]}</b> · 每两站相隔 ${u}${t.sf?`<span>先从第一个非零数字开始，点出要留下的${t.sf}位</span>`:''}</p>`+(t.sf?`<div class="b8-digits">${t.values[0].split('').map((c,i)=>c==='.'?'<b>·</b>':button('wide-sig',c,`data-index="${i}" aria-pressed="${m.sig.includes(i)}"`)).join('')}</div>`:'')+axis(s.low||'左边一站',s.high||'右边一站',[{p:s.mark,label:s.touched?t.values[m.active]:'把原数放上来'}])+`<p class="muted">找相邻两站 → 把原数放上来 → 记下更近的一站。正好一半时取较大的一站。</p>`;}
 case'x-boundinterval':return`<p class="b8-caption">报告值 ${t.value} · 每 ${t.unit} 记一站</p>`+axis(m.low||'可能的下端',m.high||'可能的上端',[{p:500,label:t.value}],false)+`<div class="b8-endpoints"><span>${m.left==='closed'?'● 包括':m.left==='open'?'○ 不包括':'下端待决定'}</span><span>${m.right==='closed'?'● 包括':m.right==='open'?'○ 不包括':'上端待决定'}</span></div><div class="b8-trials">${m.trials.map(s=>`<span>${esc(s.value)} → ${s.inside?`还报 ${t.value}`:'报成了别的一站'}</span>`).join('')||'输入一个可能的原数，试试它会报到哪一站。'}</div>`;
 case'x-romanwork':return`<p class="b8-caption">${t.mode==='read'?'在能分开的地方点一下':'用符号拼出 '+t.n}</p><div class="b8-roman">${m.roman.split('').map((c,i)=>`<strong>${c}</strong>${t.mode==='read'&&i<m.roman.length-1?button('roman-cut',m.cuts.includes(i)?'│':'·',`data-index="${i}" aria-label="在第${i+1}个符号后分段" aria-pressed="${m.cuts.includes(i)}"`):''}`).join('')||'<span>把符号放在这里</span>'}</div>`+(t.mode==='write'?`<div class="b8-actions">${(t.n<=100?'IVXLC':'IVXLCDM').split('').map(c=>button('roman-tile',c,`data-tile="${c}"`)).join('')}${button('roman-undo','取回最后一个')}</div>`:`<p class="b8-caption">${partsFor(m).map(esc).join(' ＋ ')}</p>`)+`<p class="muted">I=1 · V=5 · X=10 · L=50 · C=100${t.n>100?' · D=500 · M=1000':''}</p>`;
}return'';}
export function controls(t,m){switch(t.type){
 case'x-wideboard':if(['build','puzzle'].includes(t.mode)){const i=m.active,c=columns(t);return field('answers.'+i,'搭好的数量写成数字',m.answers[i])+(t.expanded?`<div class="b8-parts">${c.map((e,j)=>field(`parts.${i}.${j}`,labels[e]+'这一格一共值多少',m.parts[i][j])).join('')}</div>`:'')+(t.words?input('words.'+i,'自己写一个中文名字',m.words[i]):'');}
  if(t.mode==='compare')return select('relation',`${t.values[0]} 与 ${t.values[1]} 的关系`,m.relation,[['<','小于 <'],['=','等于 ='],['>','大于 >']])+select('first','从大单位往右，哪里先不同',m.first,[...columns(t).map((e,i)=>[String(i),labels[e]]),['same','每一位都相同']]);
  if(t.mode==='line')return slider('positions.0','移动 '+t.values[0],m.positions[0]);
  return(t.conversions?t.values.map((v,i)=>field('answers.'+i,t.notation[i]+' 的普通写法',m.answers[i])).join(''):t.values.map((v,i)=>slider('positions.'+i,'移动 '+v,m.positions[i])).join(''))+(t.gap?field('gap','最大与最小准确相差多少',m.gap):'');
 case'x-wideshift':if(m.committed===null)return field('guess',t.mode==='scientific'?'先猜第一部分会变成多少':'先猜最后的数',m.guess)+button('wide-predict','留下猜想，动手检查');
  return field('answer',t.mode==='scientific'?'第一部分写成多少':'移动或添取后的数',m.answer)+(t.mode==='add'?`<div class="b8-changes"><p>哪些位置的数字改变了？可以点多个</p>${addColumns.map((e,i)=>button('wide-changed',labels[e],`data-index="${i}" aria-pressed="${m.changed.includes(i)}"`)).join('')}</div>`:t.mode==='scientific'?field('exponent','乘10的几次方，才能变回原数（可以填负数）',m.exponent):field('factor','前后相差几倍',m.factor)+select('direction','现在的数是原来的',m.direction,[['times','乘上这个倍数'],['divide','除以这个倍数']]));
 case'x-roundwork':{const i=m.active,s=m.steps[i];return(t.units?select('unit','按这个用途，每两站相隔多少',m.unit,t.units):'')+`<div class="b8-parts">${field(`steps.${i}.low`,'左边相邻的一站',s.low)}${field(`steps.${i}.high`,'右边相邻的一站',s.high)}</div>`+slider(`steps.${i}.mark`,'移动原数的位置',s.mark)+field(`steps.${i}.result`,'按要求保留位数，写最近的一站',s.result)+(t.calc?field('estimate',t.calc==='*'?'两站相乘，估计的乘积':'各站相加，估计的总数',m.estimate):'')+(t.exact?field('exact','用原数算出的准确和',m.exact)+select('relation','估计数与准确和比较',m.relation,[['<','估计更小 <'],['=','正好相等 ='],['>','估计更大 >']]):'');}
 case'x-boundinterval':return`<div class="b8-parts">${field('low','可能的下端',m.low)}${field('high','可能的上端',m.high)}</div>`+field('probe','试一个原数（两端都要试）',m.probe)+button('wide-probe','用这个原数试一次')+select('left','下端是否包括',m.left,[['closed','包括 ●'],['open','不包括 ○']])+select('right','上端是否包括',m.right,[['closed','包括 ●'],['open','不包括 ○']]);
 case'x-romanwork':return(t.mode==='read'?partsFor(m).map((s,i)=>field('parts.'+i,s+' 这一段值多少',m.parts[i]||'')).join(''):'')+field('answer','全部加起来是多少',m.answer)+(t.zero?field('each.0','第一个X值多少',m.each[0])+field('each.1','第二个X值多少',m.each[1])+select('zero','这套常用符号里，零用什么单独符号表示',m.zero,[['none','没有单独的零符号'],['I','I'],['X','X']]):'');
}return'';}
export const render=(t,m)=>`<section class="b8-work"><div id="extra-visual">${visual(t,m)}</div><div id="extra-controls">${controls(t,m)}</div></section>`;
