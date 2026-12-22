const BASE='http://127.0.0.1:11434/api/';
export async function localModels(){const response=await fetch(BASE+'tags',{signal:AbortSignal.timeout(3500)});if(!response.ok)throw Error('Ollama returned HTTP '+response.status);const data=await response.json();return (data.models||[]).filter(m=>m.name&&!/cloud|embed/i.test(m.name)&&(!('size' in m)||m.size>0)).map(m=>m.name);}
export async function explainLocally(model,position,signal){
  const response=await fetch(BASE+'chat',{method:'POST',headers:{'Content-Type':'application/json'},signal,body:JSON.stringify({model,stream:false,think:false,options:{temperature:.2,num_predict:320},messages:[
    {role:'system',content:'You are a concise chess coach reviewing an archived game or independent practice position. Do not invent moves, threats, ratings, or variations. Use only the supplied Stockfish line and static tactical observations as evidence; if an observation may not be exploitable, say so. Explain the strategic or tactical idea in 3-5 sentences and suggest one specific training habit. No HTML or Markdown tables.'},
    {role:'user',content:JSON.stringify(position)}]})});
  if(!response.ok)throw Error('Ollama returned HTTP '+response.status);const data=await response.json();const result=data.message?.content;if(typeof result!=='string'||!result.trim())throw Error('The local model returned no explanation.');return result.trim();
}
