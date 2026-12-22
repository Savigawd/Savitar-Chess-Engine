import {Chess} from './chess.js';
const names={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
const value={p:1,n:3,b:3,r:5,q:9,k:99};
const side=c=>c==='w'?'White':'Black';
const coord=(f,r)=>'abcdefgh'[f]+(r+1);
export function scanThreats(fen){
  const b=new Chess(fen), pieces=[];
  for(let r=0;r<8;r++)for(let f=0;f<8;f++){const square=coord(f,r),p=b.get(square);if(p)pieces.push({...p,square,f,r});}
  const items=[];
  for(const p of pieces){
    const enemy=p.color==='w'?'b':'w';const attackers=b.attackers(p.square,enemy),defenders=b.attackers(p.square,p.color);
    if(p.type==='k'&&attackers.length){items.push({kind:'check',square:p.square,color:p.color,text:side(p.color)+' king is attacked.'});continue;}
    if(p.type!=='k'&&attackers.length&&!defenders.length){items.push({kind:'hanging',square:p.square,color:p.color,text:side(p.color)+' '+names[p.type]+' on '+p.square+' is attacked and undefended ('+attackers.join(', ')+').'});}
    if(p.type==='k'||p.type==='p')continue;
    const targets=pieces.filter(t=>t.color!==p.color&&value[t.type]>=3&&b.attackers(t.square,p.color).includes(p.square));
    if(targets.length>=2)items.push({kind:'fork',square:p.square,color:p.color,text:side(p.color)+' '+names[p.type]+' on '+p.square+' attacks '+targets.map(t=>names[t.type]+' '+t.square).join(' and ')+'. Possible fork.'});
  }
  for(const king of pieces.filter(p=>p.type==='k'))for(const [df,dr] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
    let first=null;for(let f=king.f+df,r=king.r+dr;f>=0&&f<8&&r>=0&&r<8;f+=df,r+=dr){const sq=coord(f,r),p=b.get(sq);if(!p)continue;if(!first){if(p.color!==king.color)break;first={...p,square:sq};continue;}if(p.color!==king.color&&(p.type==='q'||(df&&dr?p.type==='b':p.type==='r')))items.push({kind:'pin',square:first.square,color:king.color,text:side(king.color)+' '+names[first.type]+' on '+first.square+' is pinned to its king by '+sq+'.'});break;}
  }
  const priority={check:0,pin:1,hanging:2,fork:3};return items.sort((a,b)=>priority[a.kind]-priority[b.kind]);
}

export function buildCoachSummary(fen,grade,top,threats,opening){
  const b=new Chess(fen), lines=[];if(grade?.text)lines.push('Last move: '+grade.text+'. '+(grade.bestText||''));
  if(opening)lines.push('Opening: '+opening.name+'.');
  if(b.isCheckmate())lines.push('Checkmate.');else if(b.isCheck())lines.push(side(b.turn())+' must get out of check.');
  if(top?.pv?.length){const copy=new Chess(fen);const pv=[];for(const u of top.pv.slice(0,5)){try{const m=copy.move({from:u.slice(0,2),to:u.slice(2,4),...(u[4]?{promotion:u[4]}:{})});pv.push(m.san);}catch{break;}}if(pv.length)lines.push('Engine plan: '+pv.join(' ')+' at depth '+top.depth+'.');if(top.score.kind==='mate')lines.push('Stockfish forecasts a forced mate; verify the displayed line.');}
  if(threats.length)lines.push('Check these tactical details: '+threats.slice(0,3).map(x=>x.text).join(' '));else lines.push('No simple undefended-piece, fork or absolute-pin pattern detected.');
  lines.push('Use the engine line to check whether these static patterns can actually be exploited.');return lines.join('\n\n');
}
