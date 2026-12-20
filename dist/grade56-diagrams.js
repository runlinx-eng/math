// Mathematical diagrams use known task dimensions. The only variable drawing data
// from an answer are natural-number coordinates inside the displayed grid.
const blue='#257cbb',teal='#087969',orange='#ac531c',ink='#183a46',pale='#d9eee8';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const rect=(x,y,w,h,fill=pale,stroke=teal)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}"/>`;
const line=(x,y,u,v,stroke=ink,dash='')=>`<path d="M${x} ${y}L${u} ${v}" stroke="${stroke}" stroke-width="1.6" stroke-dasharray="${dash}"/>`;
const label=(x,y,s,fill=ink,size=13)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="600" text-anchor="middle">${s}</text>`;
const dot=(x,y,r,fill=teal)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" />`;
const oval=(x,y,r,fill)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="13" fill="${fill}" stroke="${teal}" stroke-width="1.5"/>`;
const wrap=(content,alt,height=240)=>`<svg viewBox="0 0 340 ${height}" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`;

function land({n}){
  let s=repeat(100,i=>rect(75+19*(i%10),25+19*Math.floor(i/10),19,19,i<n?'#76c69c':'#f7faf6','#668e7b'));
  s+=label(170,16,'1 千米')+label(170,234,'每格边长 100 米 · 涂色 '+n+' 格',teal);
  return wrap(s,'边长一千米的正方形分为十行十列，每格边长一百米，涂色 '+n+' 格');
}
function surface({r,h,bases},open){
  if(open){
    const k=192/(2*Math.PI*r),height=h*k,R=r*k,y=(240-height)/2;
    let s=rect(74,y,192,height)+dot(170,y+height+R,R,'#afddf9');
    if(bases===2)s+=dot(170,y-R,R,'#afddf9');
    s+=label(170,124,'侧面',teal,15)+label(300,124,h+' cm')+label(170,y+height+R+4,'底面',ink,12);
    return wrap(s,'展开后能看到一个长方形和'+bases+'个圆面。');
  }
  const R=r*14,H=h*14,y=120-H/2;
  let s=oval(170,y+H,R,pale)+rect(170-R,y,R*2,H,pale,'none')+line(170-R,y,170-R,y+H,teal)+line(170+R,y,170+R,y+H,teal);
  s+=oval(170,y,R,bases===2?'#afddf9':'#ffffff')+label(170,y-28,bases===2?'有盖':'无盖')+label(275,124,h+' cm');
  s+=line(bases===2?170:170-R,y,170+R,y,orange)+label(170,y+32,bases===2?'半径 '+r+' cm':'直径 '+r*2+' cm',orange);
  return wrap(s,'圆柱的高为 '+h+' 厘米，'+(bases===2?'带盖':'无盖')+'。');
}
function cone({r,h},pours){
  const H=128,R=H*r/h,top=34,bottom=top+H,left=245-R,right=245+R;
  let s=`<path d="M${84-R} ${top}L84 ${bottom}L${84+R} ${top}" fill="#c0e4f3" stroke="${teal}" stroke-width="1.6"/>`+oval(84,top,R,'#8acde9');
  const water=bottom-H*pours/3;
  s+=oval(245,bottom,R,pours?'#8acde9':'#f8fcff');
  if(pours)s+=rect(left,water,R*2,bottom-water,'#8acde9','none')+oval(245,water,R,'#c0e4f3');
  s+=line(left,top,left,bottom,teal)+line(right,top,right,bottom,teal)+oval(245,top,R,'none');
  s+=label(84,193,'圆锥杯')+label(245,193,'圆柱杯')+label(170,225,pours?'已倒入 '+pours+' 杯':'等底等高 · 高 '+h+' cm',blue);
  return wrap(s,'等底等高的圆锥与圆柱，底面半径 '+r+' 厘米，高 '+h+' 厘米。'+(pours?'已倒入 '+pours+' 杯，'+(pours===3?'水面刚好到杯口。':'还未满。'):'圆柱杯是空的。'));
}
function fraction({parts,used,size,unit},reveal){
  const step=288/parts;
  let s=label(170,36,'这整条代表 1 '+unit)+repeat(parts,i=>rect(26+i*step,65,step,60,i<used?'#9dd8cf':'#fff'));
  if(reveal)for(let i=size;i<=used;i+=size)s+=line(26+i*step,55,26+i*step,136,orange);
  s+=label(170,154,'涂色是总量 · 每份占 '+size+' 格',teal);
  return wrap(s,'一整条分成 '+parts+' 格。已涂 '+used+' 格，每份 '+size+' 格。',185);
}
function chart({a,b,percent}){
  const proportion=percent/100,angle=proportion*2*Math.PI;
  let s='';
  for(const [x,name,total] of [[87,'甲班',a],[253,'乙班',b]]){
    const endX=x+66*Math.sin(angle),endY=96-66*Math.cos(angle);
    s+=dot(x,96,66,'#d6e3e7')+`<path d="M${x} 96v-66 A66 66 0 0 1 ${endX} ${endY} Z" fill="${blue}"/>`;
    s+=label(x+26,66,percent+'%','#fff',12)+label(x,190,name+' · '+total+' 人');
  }
  return wrap(s,'甲班 '+a+' 人，乙班 '+b+' 人。两个扇形各占 '+percent+'%。',214);
}
function triangle({sets}){
  const s=sets.map((lengths,i)=>label(32,44+i*76,'第'+(i+1)+'组')+lengths.map((n,j)=>{
    const y=16+76*i+20*j;
    return rect(65,y,n*21,9,[pale,'#afddf9','#ffddae'][j],'none')+label(86+n*21,y+9,n);
  }).join('')).join('');
  return wrap(s,'从上到下三组不同长度的小棒。长度单位为厘米。');
}
export function coordinateDiagram(d,answers){
  const X=x=>50+x*30,Y=y=>267-y*30;
  let s=repeat(9,k=>line(X(k),Y(0),X(k),Y(8),'#c4dada')+line(X(0),Y(k),X(8),Y(k),'#c4dada')+label(X(k),286,k)+label(32,Y(k)+4,k));
  if(d.kind==='mirror')s+=d.axis==='x'?line(X(4),Y(0),X(4),Y(8),orange,'5 4'):line(X(0),Y(4),X(8),Y(4),orange,'5 4');
  if(d.kind==='turn')s+=dot(X(4),Y(4),5,'#ca3c2f');
  const polygon=(points,color)=>`<polygon points="${points.map(([x,y])=>X(x)+','+Y(y)).join(' ')}" stroke="${color}" fill="${color}" fill-opacity="0.18" stroke-width="2"/>`;
  s+=polygon(d.shape,teal);
  const points=[];
  d.shape.forEach(([x,y],j)=>{
    s+=dot(X(x),Y(y),4)+label(X(x)-10,Y(y)-8,'ABC'[j]);
    const [a,b]=answers.slice(2*j,2*j+2);
    if(/^[0-8]$/.test(a)&&/^[0-8]$/.test(b)){
      points.push([+a,+b]);
      s+=dot(X(+a),Y(+b),5,blue)+label(X(+a)+12,Y(+b)-9,'ABC'[j]+'′',blue);
    }
  });
  if(points.length===3)s+=polygon(points,blue);
  s+=repeat(81,k=>`<rect x="${X(k%9)-14}" y="${Y(Math.floor(k/9))-14}" width="28" height="28" fill="transparent" data-grid-point="${k}"/>`);
  const ref=d.kind==='mirror'?'对称轴是'+(d.axis==='x'?'竖直线，经过 (4,0)':'水平线，经过 (0,4)'):d.kind==='turn'?'旋转中心是 (4,4)':'';
  return wrap(s,d.shape.map((p,i)=>'ABC'[i]+'('+p.join(',')+')').join('，')+'。'+ref,304);
}
export function diagram(d,step=0,answers=[]){
  switch(d.kind){
    case 'land':return land(d);
    case 'surface':return surface(d,step);
    case 'cone':return cone(d,step);
    case 'fraction':return fraction(d,step);
    case 'chart':return chart(d);
    case 'triangle':return triangle(d);
    case 'move':case 'mirror':case 'turn':return coordinateDiagram(d,answers);
    case 'group':return wrap([d.a,d.b].map((n,j)=>repeat(n,k=>dot(29+(k%12)*25,29+j*84+Math.floor(k/12)*25,8,j?blue:teal))).join(''),'两种物品各有 '+d.a+' 和 '+d.b+' 个。',173);
    case 'rhythm':return wrap([d.a,d.b].map((n,j)=>label(170,26+83*j,'每隔 '+n+' 个时间单位')+line(26,52+83*j,314,52+83*j)+repeat(1+Math.floor(24/n),k=>dot(26+k*n*12,52+j*83,6,j?blue:teal))).join(''),'两条时间线分别每隔 '+d.a+' 和 '+d.b+' 作一次标记。',162);
    case 'rectangle':{
      const w=212,h=212*Number(d.b)/Number(d.a);
      return wrap(rect(50,42,w,h)+label(156,27,d.a+' 米')+label(300,48+h/2,d.b+' 米'),'长 '+d.a+' 米，宽 '+d.b+' 米。',194);
    }
    case 'division':return wrap(label(170,47,d.a+' ÷ '+d.b,ink,23)+label(170,92,'↓　　　　  ↓',orange,22)+label(170,143,'□   ÷   □',teal,27),'同时改变被除数和除数，使商保持不变。',182);
    default:throw Error('未找到题图');
  }
}
