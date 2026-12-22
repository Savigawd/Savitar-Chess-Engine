import {Chess} from './chess.js';
const metric=s=>s.kind==='mate'?(s.value>0?100000-Math.abs(s.value):-100000+Math.abs(s.value)):s.value;
const winChance=s=>s.kind==='mate'?(s.value>0?1:0):1/(1+Math.exp(-s.value/280));
const uci=m=>m.from+m.to+(m.promotion||'');
const values={p:1,n:3,b:3,r:5,q:9,k:0};
function material(board,color){let score=0;for(const row of board.board())for(const piece of row)if(piece)score+=(piece.color===color?1:-1)*values[piece.type];return score;}
export function detailedQuality(move,before,after,depth,book,cpLoss){
  if(book)return 'Book';const best=before.best===uci(move),sign=move.color==='w'?1:-1;
  let quality=best||cpLoss<=12?'Best':cpLoss<35?'Excellent':cpLoss<75?'Good':cpLoss<150?'Inaccuracy':cpLoss<300?'Mistake':'Blunder';
  // A unique strong option is a Great candidate; the first and second PVs
  // must be from comparable search depths. This is our own engine heuristic.
  if(best&&before.second&&before.depth>=depth-1&&before.second.depth>=depth-1&&Math.abs(before.depth-before.second.depth)<=1&&(metric(before.score)-metric(before.second.score))*sign>=100)quality='Great';
  // Conservative sacrifice candidate: engine-approved move, an actual
  // capture in the opponent's recommended response, and a material sacrifice.
  if(best&&cpLoss<=12&&metric(after.score)*sign>=0&&after.best){try{const initial=new Chess(move.before),reply=new Chess(move.after),next=after.best;const response=reply.move({from:next.slice(0,2),to:next.slice(2,4),...(next[4]?{promotion:next[4]}:{})});if(response.captured&&material(initial,move.color)-material(reply,move.color)>=2)quality='Brilliant candidate';}catch{}}
  return quality;
}

// Sequential, fixed-depth scan of each archived position, independent of the
// interactive full engine. It can be cancelled without leaving a worker alive.
export class ReviewRunner {
  constructor(enginePath){this.worker=new Worker(enginePath);this.pending=null;this.closed=false;this.worker.onerror=()=>this.fail(new Error('Review engine failed to start.'));}
  fail(error){const pending=this.pending;this.pending=null;this.closed=true;this.worker.terminate();pending?.reject(error);}
  cancel(){if(!this.closed)this.fail(new Error('Review cancelled.'));}
  wait(send,handler){if(this.closed)return Promise.reject(new Error('Review cancelled.'));if(this.pending)return Promise.reject(new Error('Review engine is busy.'));return new Promise((resolve,reject)=>{this.pending={resolve,reject};const complete=value=>{if(!this.pending)return;this.pending=null;resolve(value);};this.worker.onmessage=e=>{try{handler(String(e.data),complete);}catch(error){this.fail(error);}};try{send();}catch(error){this.fail(error);}});}
  post(m){this.worker.postMessage(m);}
  async init(){await this.wait(()=>this.post('uci'),(m,done)=>{if(m==='uciok')done();});this.post('setoption name MultiPV value 2');this.post('setoption name Hash value 32');await this.wait(()=>this.post('isready'),(m,done)=>{if(m==='readyok')done();});}
  async evaluate(fen,depth){
    if(this.closed)throw Error('Review cancelled.');const b=new Chess(fen),turn=b.turn()==='w'?1:-1;
    if(b.isCheckmate())return {score:{kind:'mate',value:-turn},best:null};if(b.isDraw())return {score:{kind:'cp',value:0},best:null};
    const infos={};return this.wait(()=>{this.post('position fen '+fen);this.post('go depth '+depth);},(msg,done)=>{
      const s=msg.match(/\bscore (cp|mate) (-?\d+)/),d=msg.match(/\bdepth (\d+)/),rank=Number(msg.match(/\bmultipv (\d+)/)?.[1]||1);
      if(s&&d&&!/\b(?:lowerbound|upperbound)\b/.test(msg)&&(!infos[rank]||Number(d[1])>=infos[rank].depth))infos[rank]={score:{kind:s[1],value:Number(s[2])*turn},depth:Number(d[1])};
      if(msg.startsWith('bestmove')){if(!infos[1])throw Error('Review returned no position score.');done({...infos[1],second:infos[2]||null,best:msg.split(' ')[1]});}
    });
  }
  async run(record,depth,isBook,onProgress){
    await this.init();const positions=[],entries=[],totals={w:{sum:0,count:0,book:0,worst:null,counts:{}},b:{sum:0,count:0,book:0,worst:null,counts:{}}};
    for(let i=0;i<record.positions.length;i++){
      if(this.closed)throw Error('Review cancelled.');positions.push(await this.evaluate(record.positions[i],depth));
      if(i>0){const move=record.moves[i-1],before=positions[i-1],after=positions[i],color=move.color,sign=color==='w'?1:-1;
        const best=before.best===uci(move),book=isBook(move),cpLoss=best?0:Math.max(0,(metric(before.score)-metric(after.score))*sign);
        const chanceLoss=best?0:Math.max(0,(winChance(before.score)-winChance(after.score))*sign);
        const accuracy=100*Math.exp(-4*chanceLoss);
        const quality=detailedQuality(move,before,after,depth,book,cpLoss);
        const entry={ply:i,color,san:move.san,best:before.best,quality,cpLoss,accuracy};entries.push(entry);
        const t=totals[color];t.counts[quality]=(t.counts[quality]||0)+1;if(book)t.book++;else{t.sum+=accuracy;t.count++;if(!t.worst||entry.cpLoss>t.worst.cpLoss)t.worst=entry;}
      }
      onProgress?.(i+1,record.positions.length,totals);
    }
    return {depth,positions,entries,totals};
  }
}
