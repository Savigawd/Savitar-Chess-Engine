// A small, original Savitar post-game summary. No proprietary UI assets.
const categories=[['Brilliant candidate','BR','brilliant'],['Great','GR','great'],['Best','✓','best'],['Excellent','EX','excellent'],['Good','G','good'],['Book','BK','book'],['Inaccuracy','?','inaccuracy'],['Mistake','M','mistake'],['Blunder','!!','blunder']];
const percent=t=>t.count?(t.sum/t.count).toFixed(1)+'%':'—';
const moveNotation=m=>Math.ceil(m.ply/2)+(m.color==='w'?'. ':'... ')+m.san;
const loss=m=>m.cpLoss>=10000?'Mate evaluation changed':(m.cpLoss/100).toFixed(2)+' pawn loss';
export function summarize(report){
  const t=report.totals;
  return {white:percent(t.w),black:percent(t.b),rows:categories.map(([name,symbol,css])=>({name,symbol,css,w:t.w.counts[name]||0,b:t.b.counts[name]||0})),moments:report.entries.filter(m=>['Inaccuracy','Mistake','Blunder'].includes(m.quality)&&m.cpLoss>0).sort((a,b)=>b.cpLoss-a.cpLoss||a.ply-b.ply).slice(0,4),scored:t.w.count+t.b.count,book:t.w.book+t.b.book};
}
function el(tag,cls,content){const node=document.createElement(tag);if(cls)node.className=cls;if(content!==undefined)node.textContent=content;return node;}
export function renderSummary(root,report,meta,onJump){
  root.replaceChildren();const s=summarize(report),panel=el('section','post-summary');
  const title=el('div','summary-title');title.append(el('h3','','Post-game summary'),el('span','summary-result',meta?.result||'Completed'));panel.append(title);
  const peers=el('div','summary-players');for(const [side,accuracy,label] of [['w',s.white,'White'],['b',s.black,'Black']]){
    const p=meta?.[side]||{},card=el('div','summary-player '+(side==='w'?'white-player':'black-player')),name=el('strong','summary-player-name',p.name||label);name.title=p.name||label;
    card.append(el('span','summary-side',label+(Number.isFinite(p.rating)?' · '+p.rating:'')),name,el('strong','summary-accuracy',accuracy),el('span','summary-small','Estimated accuracy'));peers.append(card);
  }panel.append(peers);
  const table=el('div','summary-counts');const head=el('div','summary-row summary-head');head.append(el('span','','White'),el('span','','Move quality'),el('span','','Black'));table.append(head);
  for(const row of s.rows){const line=el('div','summary-row');for(const side of ['w','label','b']){
    if(side==='label'){const name=el('div','summary-label');name.append(el('span','summary-symbol '+row.css,row.symbol),el('span','',row.name));line.append(name);continue;}
    const count=row[side],button=el('button','summary-count',String(count)),matches=report.entries.filter(m=>m.color===side&&m.quality===row.name);let index=0;button.type='button';button.disabled=!matches.length;button.title=(side==='w'?'White':'Black')+' '+row.name+(matches.length?' · Click to cycle through moves':'');button.setAttribute('aria-label',button.title);button.onclick=()=>{if(matches.length){onJump(matches[index%matches.length].ply);index++;}};line.append(button);
  }table.append(line);}panel.append(table,el('p','summary-small','Click a nonzero count to cycle through those moves.'));
  const keyMoments=el('div','summary-moments');keyMoments.append(el('h4','','Critical moments'));
  if(!s.moments.length)keyMoments.append(el('p','summary-small','No major evaluation losses detected at this review depth.'));
  for(const m of s.moments){const button=el('button','moment-button');button.type='button';const desc=el('div','moment-desc');desc.append(el('strong','',moveNotation(m)+' · '+m.quality),el('span','summary-small',(m.color==='w'?'White':'Black')+' · '+loss(m)));button.append(desc,el('span','moment-jump','Review ›'));button.onclick=()=>onJump(m.ply);keyMoments.append(button);}
  panel.append(keyMoments,el('p','summary-small',report.entries.length+' plies · '+s.scored+' scored · '+s.book+' Book · depth '+report.depth+'. Accuracy excludes Book. Great and Brilliant are engine-based heuristics.'));
  root.append(panel);return s;
}
