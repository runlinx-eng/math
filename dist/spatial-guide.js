// Retained shared knowledge recommendations; the five-step orientation is retired.
// Every suggestion comes from an outgoing source edge and an available local
// activity. Pending questions and unfinished activities affect ordering only.
export function linkedSuggestions(atlas,id,{hasActivity=()=>true,isComplete=()=>false,pendingNodes=[]}={}){
  if(!atlas.nodes.some(n=>n.id===id))return [];
  const pending=new Set(pendingNodes),nodes=new Set(atlas.nodes.map(n=>n.id));
  return atlas.edges.filter(e=>e.prerequisiteId===id&&nodes.has(e.topicId)&&hasActivity(e.topicId)).sort((a,b)=>
    Number(pending.has(b.topicId))-Number(pending.has(a.topicId))||Number(isComplete(a.topicId))-Number(isComplete(b.topicId))||Number(b.strength==='hard')-Number(a.strength==='hard')||a.topicId.localeCompare(b.topicId));
}
