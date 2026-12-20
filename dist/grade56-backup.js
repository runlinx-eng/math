// File-only envelope for supplemental practice. The existing array and V2 storage stay separate.
import {practiceKey,validPracticeEvent} from './grade56-records.js';
import {unpackText,packText,MAX_BACKUP_BYTES} from './storage.js';

const format='math-grade56-practice-backup';
const version=1;
const encoder=new TextEncoder();
const isStamp=s=>typeof s==='string'&&s.length===24&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString()===s;
const shape=(obj,fields)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&
  Object.keys(obj).length===fields.length&&fields.every(k=>Object.hasOwn(obj,k));
const keys=['id','index','kind','via','at'];
const checkKeys=[...keys,'answers'];
function validate(rows){
  if(!Array.isArray(rows)||!rows.every(e=>shape(e,e?.kind==='check'?checkKeys:keys)&&
    isStamp(e.at)&&validPracticeEvent(e)))throw Error('练习记录格式有误。');
  return rows;
}
function readLocal(storage){
  try{
    const raw=storage.getItem(practiceKey);
    return {raw,rows:raw===null?[]:validate(JSON.parse(unpackText(raw)))};
  }catch{throw Error('无法安全读取本机补充练习记录。请保留浏览器数据，暂时不要导入。');}
}
export function practiceCount(storage=globalThis.localStorage){
  return details(readLocal(storage).rows);
}
function details(rows){
  return {events:rows.length,groups:new Set(rows.map(e=>e.id)).size,checks:rows.filter(e=>e.kind==='check').length};
}
function sizeLimit(bytes){
  if(bytes>MAX_BACKUP_BYTES)throw Error('补充练习备份超过 50 MB。');
}
async function checksum(payload){
  if(!globalThis.crypto?.subtle)throw Error('无法校验文件。请使用本机正式地址或安全连接。');
  const data=encoder.encode(JSON.stringify(payload));
  sizeLimit(data.length);
  const digest=await globalThis.crypto.subtle.digest('SHA-256',data);
  return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
}

export async function exportPracticeBackup(storage=globalThis.localStorage){
  const {rows}=readLocal(storage);
  if(!rows.length)throw Error('本机还没有补充练习记录。');
  const data={format,version,exportedAt:new Date().toISOString(),events:rows};
  const text=JSON.stringify({...data,sha256:await checksum(data)});
  sizeLimit(encoder.encode(text).length);
  return text;
}

async function decode(file){
  if(!file||!file.size)throw Error('请先选择补充练习 JSON 备份。');
  sizeLimit(file.size);
  let value;
  try{
    const text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
    value=JSON.parse(text);
  }catch{throw Error('无法读取文件。请选择补充练习 JSON 备份，文字记录不能恢复。');}
  if(value?.format!==format)throw Error('请选择五六年级补充练习备份。主课备份请在「导入学习备份」中打开。');
  if(value.version!==version)throw Error('当前版本不支持这份补充练习备份。');
  if(!shape(value,['format','version','exportedAt','events','sha256'])||!isStamp(value.exportedAt)||
    typeof value.sha256!=='string'||!/^[a-f0-9]{64}$/.test(value.sha256)||
    !Array.isArray(value.events)||!value.events.length)throw Error('备份缺少记录或文件格式有误。');
  const {exportedAt,events}=value;
  validate(events);
  if(value.sha256!==await checksum({format,version,exportedAt,events}))throw Error('文件校验失败，请换一份完整的备份。');
  return value;
}

// #531 has no event IDs. Compare each occurrence in sequence, including its
// timestamp and answers. Two identical checks in one history remain two checks.
const identity=e=>JSON.stringify([e.at,e.id,e.index,e.kind,e.via,e.answers]);
function contains(rows,part){
  let i=0;
  for(const row of rows){
    if(i===part.length)break;
    if(identity(row)===identity(part[i]))i++;
  }
  return i===part.length;
}
function sameTime(left,right){
  if(contains(left,right))return left;
  if(contains(right,left))return right;
  // Different tasks are independent. Avoid inventing the order of a hint and
  // an answer that diverge on the very same task and millisecond.
  const tasks=new Set(left.map(e=>e.id+'-'+e.index));
  if(right.some(e=>tasks.has(e.id+'-'+e.index)))throw Error('同一道题在同一时刻有不同记录，无法确定先后。请保留文件并在空白浏览器配置中恢复。');
  return left.concat(right);
}
function merge(local,incoming){
  if(contains(local,incoming))return local;
  if(contains(incoming,local))return incoming;
  const sorted=rows=>rows.every((e,i)=>!i||e.at>=rows[i-1].at);
  if(!sorted(local)||!sorted(incoming))throw Error('两份记录的时间顺序无法核对，请在独立的空白浏览器配置中恢复。');
  const result=[];
  let i=0,j=0;
  while(i<local.length&&j<incoming.length){
    const at=local[i].at;
    if(at<incoming[j].at)result.push(local[i++]);
    else if(at>incoming[j].at)result.push(incoming[j++]);
    else{
      const a=i,b=j;
      while(local[i]?.at===at)i++;
      while(incoming[j]?.at===at)j++;
      for(const row of sameTime(local.slice(a,i),incoming.slice(b,j)))result.push(row);
    }
  }
  return result.concat(local.slice(i),incoming.slice(j));
}

// Return counts and an explicit confirmation action. No caller-supplied rows
// are accepted on confirmation. All checks finish before the one atomic write.
export async function previewPracticeImport(file,storage=globalThis.localStorage){
  const {events,exportedAt}=await decode(file);
  const {raw,rows}=readLocal(storage);
  const merged=merge(rows,events),added=merged.length-rows.length;
  const preview={exportedAt,local:details(rows),file:details(events),result:details(merged),added,duplicates:events.length-added};
  if(!added)return {...preview,confirm:null};
  const text=JSON.stringify(merged);
  sizeLimit(encoder.encode(text).length);
  const packed=packText(text);
  if(unpackText(packed)!==text)throw Error('合并结果未能通过校验。');
  return {...preview,confirm(){
    if(storage.getItem(practiceKey)!==raw)throw Error('本机记录已变化，请重新选择文件并确认。');
    try{storage.setItem(practiceKey,packed);}
    catch{throw Error('未能写入，请检查浏览器权限和剩余空间。本机原记录保留。');}
    return added;
  }};
}
