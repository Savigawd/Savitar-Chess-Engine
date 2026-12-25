import { Chess } from './chess.js';
import { readBoardOrientation } from './orientation.js';
import { createBook } from './opening-book.js';
import { scanThreats, buildCoachSummary } from './tactics.js';
import { ReviewRunner } from './review.js';
import { localModels, explainLocally } from './coach.js';
import { renderSummary } from './summary.js';
import { resolveVoiceMove } from './voice.js';
import { createVoiceInput } from './voice-input.js';

const $ = id => document.getElementById(id);
let practice = location.pathname.endsWith('/practice.html');
let modeToken=0, practiceOrientation='white', reviewOrientation='auto';
const usernameKey='savitar.archiveUsername';
const cleanUsername=value=>{const name=String(value||'').trim().toLowerCase();return /^[a-z0-9_-]{1,64}$/.test(name)?name:'';};
let archiveUsername='';
try{archiveUsername=cleanUsername(localStorage.getItem(usernameKey));}catch{}

const FULL = 'engine/stockfish-19-single.js';
const LITE = 'engine/stockfish-19-lite-single.js';
const glyph = {p:'♟',n:'♞',b:'♝',r:'♜',q:'♛',k:'♚'};
let game = new Chess(), record = null, ply = -1, baseFen = null, variantFen = null;
let selected = null, lines = {}, engine = null, gradeWorker = null, gradeEpoch = 0;
let ready = false, searching = false, stopping = false, task = null, pending = null, epoch = 0;
let activeKey = '', failedKey = '', lastUrlMove = null, busy = false;
const cache = new Map();
let baseLast = null, variantLast = null, boardSquares = new Map(), moveBadge = null;
let displayedGrade = null, feedbackKey='', feedbackTone='';
let expandedLines=new Set(), lineFen=null;
const gradeCache = new Map();
let boardOrientation='white', orientationMode=practice?'white':'auto';
const book=createBook(), reviewCache=new Map();
let boardImages=new Map(), drawnBest=null, bestArrowKey='', threatItems=[], currentOpening=null, reviewRunner=null, activeReport=null, aiRequest=null, extendedLoading=true;
const gradeStyles = {
  'Book': ['BK','book'],
  'Brilliant candidate': ['BR','brilliant'], 'Great': ['GR','great'], 'Best': ['\u2713','best'],
  'Excellent': ['EX','excellent'], 'Good': ['G','good'], 'Inaccuracy': ['?','inaccuracy'],
  'Mistake': ['M','mistake'], 'Blunder': ['!!','blunder']
};
function lastShown(){return variantFen ? variantLast : baseLast;}
function moveKey(m){return m ? m.before+'|'+moveUci(m) : '';}
function point(square){const x='abcdefgh'.indexOf(square[0])+.5,y=8-Number(square[1])+.5;return boardOrientation==='black'?{x:8-x,y:8-y}:{x,y};}
function svgNode(name,attrs){const n=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n;}
function updateBadge(){
  if(moveBadge){moveBadge.remove();moveBadge=null;}
  const last=lastShown();if(!last||!displayedGrade||displayedGrade.key!==moveKey(last))return;
  const square=boardSquares.get(last.to), style=gradeStyles[displayedGrade.label];if(!square||!style)return;
  const badge=document.createElement('span');badge.className='move-badge '+style[1];badge.textContent=style[0];
  badge.title=last.san+' - '+displayedGrade.label+(displayedGrade.label==='Book'?' (opening theory)':' (engine estimate)');badge.setAttribute('aria-label',badge.title);square.append(badge);moveBadge=badge;
}
function drawArrow(node,from,to,color,cls){
  if(!boardSquares.has(from)||!boardSquares.has(to))return null;
  const a=point(from),b=point(to),dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);if(!len)return null;
  const ux=dx/len,uy=dy/len,tip={x:b.x-ux*.20,y:b.y-uy*.20},base={x:tip.x-ux*.30,y:tip.y-uy*.30};
  const svg=svgNode('svg',{viewBox:'0 0 8 8',class:cls,'aria-hidden':'true',focusable:'false'});
  const line={x1:a.x,y1:a.y,x2:base.x,y2:base.y,'stroke-linecap':'round'};
  svg.append(svgNode('line',{...line,stroke:'#202022','stroke-width':.25}),svgNode('line',{...line,stroke:color,'stroke-width':.17}));
  const points=[tip,{x:base.x-uy*.18,y:base.y+ux*.18},{x:base.x+uy*.18,y:base.y-ux*.18}].map(p=>p.x+','+p.y).join(' ');
  svg.append(svgNode('polygon',{points,fill:color,stroke:'#202022','stroke-width':.035,'stroke-linejoin':'round'}));node.append(svg);return svg;
}
function drawLastMove(node){
  const last=lastShown();if(!last||!boardSquares.has(last.from)||!boardSquares.has(last.to))return;
  boardSquares.get(last.from).classList.add('last-source');boardSquares.get(last.to).classList.add('last-destination');
  drawArrow(node,last.from,last.to,'#f5c25a','last-arrow');
  updateBadge();
}
function drawBestMove(){
  const fen=variantFen||baseFen,top=lines[1],uci=top?.fen===fen&&$('bestArrowToggle').checked?top.pv[0]:null;
  const key=uci?fen+'|'+uci+'|'+boardOrientation:'';if(key===bestArrowKey)return;
  if(drawnBest)drawnBest.remove();drawnBest=null;bestArrowKey=key;
  if(uci)drawnBest=drawArrow($('board'),uci.slice(0,2),uci.slice(2,4),'#68d69a','best-arrow');
}
function animatePiece(from,to){
  const image=boardImages.get(to);if(!image?.animate||!$('animationToggle').checked||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)return;
  const a=point(from),b=point(to),size=$('board').clientWidth/8;if(!size)return;
  image.style.zIndex='4';const animation=image.animate([{transform:`translate(${(a.x-b.x)*size}px,${(a.y-b.y)*size}px)`},{transform:'translate(0,0)'}],{duration:200,easing:'cubic-bezier(.2,.75,.25,1)'});animation.finished?.then(()=>image.style.zIndex='',()=>image.style.zIndex='');
}
function animateMove(last){if(!last)return;animatePiece(last.from,last.to);if(last.flags?.includes('k'))animatePiece('h'+last.from[1],'f'+last.from[1]);if(last.flags?.includes('q'))animatePiece('a'+last.from[1],'d'+last.from[1]);}
function updateOpening(fen){
  const history=practice?game.history({verbose:true}):record?.moves.slice(0,ply)||[];
  currentOpening=book.exact(fen)||book.opening(history)||null;
  $('opening').textContent=currentOpening?'Opening: '+(currentOpening.eco?currentOpening.eco+' · ':'')+currentOpening.name+(book.isBook(lastShown())?' · Book':''):'Opening: unrecognized';
}
function updateThreats(fen){
  threatItems=scanThreats(fen);for(const square of boardSquares.values())square.classList.remove('threat-target','check','pin','hanging','fork');
  if($('threatToggle').checked)for(const item of threatItems){const square=boardSquares.get(item.square);if(square){square.classList.add('threat-target',item.kind);square.title=item.text;}}
  $('threats').textContent=threatItems.length?threatItems.slice(0,6).map(t=>t.text).join('\n')+(threatItems.length>6?'\n+'+(threatItems.length-6)+' other potential patterns':''):'No simple tactical patterns detected.';
}
function refreshCoach(){const fen=variantFen||baseFen;if(!fen)return;const top=lines[1]?.fen===fen?lines[1]:null;$('coachSummary').textContent=buildCoachSummary(fen,displayedGrade,top,threatItems,currentOpening);}
function clearAi(){if(aiRequest){aiRequest.abort();$('aiStatus').textContent='Position changed; ask again for a fresh explanation.';}aiRequest=null;$('aiAnswer').hidden=true;$('aiAnswer').textContent='';$('askCoach').disabled=false;}

function scoreText(s) {
  if (!s) return '—';
  return s.kind === 'mate' ? (s.value < 0 ? '-M' : '+M') + Math.abs(s.value) : (s.value >= 0 ? '+' : '') + (s.value/100).toFixed(2);
}
function parseInfo(msg) {
  const d = msg.match(/\bdepth (\d+)/), s = msg.match(/\bscore (cp|mate) (-?\d+)/), p = msg.match(/\bpv (.+)$/), r = msg.match(/\bmultipv (\d+)/);
  if (!d || !s || !p || /\b(?:lowerbound|upperbound)\b/.test(msg)) return null;
  return {depth:Number(d[1]), score:{kind:s[1],value:Number(s[2])}, pv:p[1].trim().split(/\s+/), rank:Number(r?.[1] || 1)};
}
function uciMove(board, uci) { return board.move({from:uci.slice(0,2),to:uci.slice(2,4),...(uci[4]?{promotion:uci[4]}:{})}); }
function moveUci(m) { return m.from + m.to + (m.promotion || ''); }
function displayScore(s, depth) {
  $('score').textContent = s ? scoreText(s) : '—'; $('depth').textContent = depth ? 'Depth '+depth : 'Depth —';
  const percent = !s ? 50 : s.kind === 'mate' ? (s.value > 0 ? 100 : 0) : 100/(1+Math.exp(-s.value/260));
  const favored = s ? (s.kind==='mate'||Math.abs(s.value)>=25 ? (s.value>0?'white':'black') : 'even') : 'pending';
  $('advantageStatus').textContent = favored==='pending' ? 'Awaiting engine' : favored==='even' ? 'Balanced' : (favored==='white'?'White':'Black')+(s.kind==='mate'?' has mate':' favored');
  $('bar').style.setProperty('--balance',percent.toFixed(1)+'%');
  $('whiteBar').style.width = percent.toFixed(1)+'%';
  $('bar').setAttribute('aria-label','Position balance: '+$('advantageStatus').textContent+(s?', White evaluation '+scoreText(s):''));
  $('bar').closest('.advantage-card').dataset.favored=favored;
}
function renderBoard(fen,animate=false) {
  const board = new Chess(fen); const node = $('board'); node.replaceChildren();boardSquares=new Map();boardImages=new Map();moveBadge=null;drawnBest=null;bestArrowKey='';
  node.classList.toggle('playable',practice && !variantFen);
  const legal = practice && !variantFen && selected ? board.moves({square:selected,verbose:true}).map(m=>m.to) : [];
  for(let row=0;row<8;row++) for(let col=0;col<8;col++) {
    const rank=boardOrientation==='black'?row+1:8-row,f=boardOrientation==='black'?7-col:col;
    const square = 'abcdefgh'[f]+rank, piece = board.get(square), b = document.createElement('button');
    b.className = 'sq '+((f+rank)%2?'dark':'light'); b.type='button';
    b.style.setProperty('--grain-x',(-f*31-rank*17)+'px'); b.style.setProperty('--grain-y',(-rank*23+f*11)+'px');
    if(piece){
      const image=document.createElement('img');image.className='piece-image';image.src='pieces/'+piece.color+piece.type+'.svg';image.alt='';image.draggable=false;image.decoding='async';
      image.onerror=()=>{const fallback=document.createElement('span');fallback.textContent=glyph[piece.type];image.replaceWith(fallback);};
      b.append(image);boardImages.set(square,image);if(piece.color==='b')b.classList.add('black');
    }
    if(square===selected) b.classList.add('selected'); if(legal.includes(square)) b.classList.add('legal');
    b.setAttribute('aria-label',square+(piece?' '+(piece.color==='w'?'white ':'black ')+piece.type:''));
    if(col===0){const label=document.createElement('span');label.className='coord rank';label.textContent=rank;label.setAttribute('aria-hidden','true');b.append(label);}
    if(row===7){const label=document.createElement('span');label.className='coord file';label.textContent='abcdefgh'[f];label.setAttribute('aria-hidden','true');b.append(label);}
    b.onclick=()=>{ if(practice && !variantFen) playSquare(square); }; node.append(b);boardSquares.set(square,b);
  }
  drawLastMove(node);
  drawBestMove();updateOpening(fen);updateThreats(fen);if(animate)animateMove(lastShown());refreshCoach();
  $('fen').textContent=fen;
  $('positionLabel').textContent=(variantFen?'Variation · ':'')+(board.turn()==='w'?'White':'Black')+' to move'+(practice?'':' · Ply '+ply+' / '+(record.positions.length-1));
  $('back').hidden=!variantFen;
}
// Manual jumps reveal the board; passive archive updates never scroll the panel.
function revealBoard(focus=false) {
  const board=$('board');
  if(board.closest('[hidden]'))return;
  if(focus)board.focus({preventScroll:true});
  const rect=board.getBoundingClientRect();
  if(rect.top<0||rect.bottom>window.innerHeight)board.scrollIntoView({block:'start',inline:'nearest',behavior:'auto'});
}
function renderLines() {
  const root=$('lines'), fen=variantFen||baseFen;
  if(lineFen!==fen){lineFen=fen;expandedLines.clear();root.replaceChildren();}
  const entries=Object.values(lines).sort((a,b)=>a.rank-b.rank);
  if(!entries.length){if(!root.querySelector('.line-empty')){root.replaceChildren();const empty=document.createElement('p');empty.className='line-empty';empty.textContent='Engine lines will appear here.';root.append(empty);}}
  else {
    root.querySelector('.line-empty')?.remove();
    const ranks=new Set(entries.map(e=>String(e.rank)));
    for(const child of [...root.children])if(!ranks.has(child.dataset.rank))child.remove();
    for(const entry of entries){
      const rank=String(entry.rank), signature=[entry.depth,scoreText(entry.score),entry.pv.join(' ')].join('|');
      let line=root.querySelector('[data-rank="'+rank+'"]');
      if(line?.dataset.signature===signature)continue;
      let previous=line;
      const focusToken=previous?.contains(document.activeElement)?document.activeElement.dataset.focusToken:null;
      line=document.createElement('article');line.className='line'+(entry.rank===1?' engine-pick':'');line.dataset.rank=rank;line.dataset.signature=signature;
      const head=document.createElement('div');head.className='linehead';
      const caption=document.createElement('span');caption.className='line-rank';caption.textContent=entry.rank===1?'Engine pick':'Alternative '+(entry.rank-1);
      const depth=document.createElement('small');depth.textContent='Depth '+entry.depth;head.append(caption,depth);line.append(head);
      const moves=document.createElement('div');moves.className='moves';const b=new Chess(entry.fen);
      const hero=document.createElement('div');hero.className='line-hero';
      const score=document.createElement('strong');score.className='line-score';score.textContent=scoreText(entry.score);score.title='White evaluation';
      let firstButton=null;
      for(const [i,uci] of entry.pv.slice(0,18).entries()){
        const num=b.fen().split(' ')[5], side=b.turn();let move;try{move=uciMove(b,uci);}catch{break;}
        const position=b.fen(),button=document.createElement('button');button.type='button';button.className='move-chip';button.dataset.focusToken=i+'|'+uci;
        button.textContent=(side==='w'?num+'. ':i===0?num+'... ':'')+move.san;
        button.title='Explore '+button.textContent;button.classList.toggle('first-move',i===0);

        button.onclick=()=>{if(voiceInput.active)voiceInput.stop('Microphone off while exploring a variation.');const animate=(variantFen||baseFen)===move.before;clearAi();variantFen=position;variantLast=move;selected=null;renderBoard(position,animate);requestAnalysis(position);classify(move);revealBoard(true);};
        if(i===0){firstButton=button;button.classList.add('line-main');}
        else {if(i>=6)button.classList.add('extra-move');moves.append(button);}
      }
      if(firstButton){const arrow=document.createElement('span');arrow.className='explore-arrow';arrow.textContent='›';arrow.setAttribute('aria-hidden','true');firstButton.append(arrow);hero.append(firstButton);}
      else {const empty=document.createElement('span');empty.textContent='—';hero.append(empty);}
      hero.append(score);line.append(hero,moves);
      if(moves.children.length>5){
        const more=document.createElement('button');more.type='button';more.className='more-moves';more.dataset.focusToken='expand';
        const refresh=()=>{const open=expandedLines.has(rank);line.classList.toggle('expanded',open);more.setAttribute('aria-expanded',String(open));more.textContent=open?'Show less':'+'+(moves.children.length-5)+' moves';};
        more.onclick=()=>{expandedLines.has(rank)?expandedLines.delete(rank):expandedLines.add(rank);refresh();};refresh();line.append(more);
      }
      if(previous){previous.replaceWith(line);}else{const next=[...root.children].find(el=>Number(el.dataset.rank)>entry.rank);root.insertBefore(line,next||null);}
      if(focusToken)[...line.querySelectorAll('button')].find(el=>el.dataset.focusToken===focusToken)?.focus({preventScroll:true});
    }
  }
  if(lines[1])displayScore(lines[1].score,lines[1].depth);
  $('best').disabled=!practice||Boolean(variantFen)||!lines[1]||lines[1].fen!==game.fen();drawBestMove();refreshCoach();
}
function terminateEngine() {
  epoch++; if(engine)engine.terminate(); engine=null; ready=false; searching=false; stopping=false;task=null;pending=null;
}
function pump() {
  if(!engine||!ready||!pending)return;
  if(searching){if(!stopping){stopping=true;engine.postMessage('stop');}return;}
  task=pending;pending=null;searching=true;stopping=false;
  engine.postMessage('setoption name MultiPV value '+task.multi);
  engine.postMessage('position fen '+task.fen);
  engine.postMessage(task.search==='infinite'?'go infinite':'go depth '+task.search);
  $('activity').textContent='Analyzing with full Stockfish 19…';
}
function requestAnalysis(fen) {
  const board=new Chess(fen); epoch++; lines={};renderLines();displayScore(null);
  if(board.isGameOver()) { terminateEngine(); const mate=board.isCheckmate(); displayScore({kind:mate?'mate':'cp',value:mate?(board.turn()==='w'?-1:1):0}); $('activity').textContent=mate?'Checkmate':'Game over · draw'; return; }
  pending={fen,multi:$('multipv').value,search:$('search').value,epoch};
  if(!engine){
    const worker=new Worker(FULL);engine=worker; $('activity').textContent='Loading full engine…';
    worker.onmessage=e=>{
      if(engine!==worker)return;const msg=String(e.data);
      if(msg==='uciok'){worker.postMessage('setoption name Hash value 128');worker.postMessage('isready');}
      else if(msg==='readyok'){ready=true;pump();}
      else if(msg.startsWith('bestmove')){const finished=task;searching=false;stopping=false;task=null;if(pending)pump();else if(finished?.epoch===epoch)$('activity').textContent='Analysis complete';}
      else if(task&&task.epoch===epoch&&!stopping){const info=parseInfo(msg);if(info){const side=new Chess(task.fen).turn()==='w'?1:-1; const prior=lines[info.rank];if(!prior||prior.depth<=info.depth){lines[info.rank]={...info,fen:task.fen,score:{kind:info.score.kind,value:info.score.value*side}};renderLines();}}}
    };
    worker.onerror=()=>{if(engine===worker){terminateEngine();$('activity').textContent='Full engine failed to load. Check the engine files.';}};worker.postMessage('uci');
  }else pump();
}

function stopGrade(){gradeEpoch++;if(gradeWorker)gradeWorker.terminate();gradeWorker=null;}
const metric=s=>s.kind==='mate'?(s.value>0?100000-Math.abs(s.value): -100000+Math.abs(s.value)):s.value;
function material(board,color){const v={p:1,n:3,b:3,r:5,q:9,k:0};let total=0;for(const row of board.board())for(const p of row)if(p)total+=(p.color===color?1:-1)*v[p.type];return total;}
function gradeState(label='') {
  const card=$('feedbackCard'), medal=$('gradeMedal'), style=gradeStyles[label];
  const tone=['Brilliant candidate','Great','Best','Excellent','Good'].includes(label)?'positive':['Inaccuracy','Mistake','Blunder'].includes(label)?'negative':label==='Book'?'book':'neutral';
  card.dataset.tone=tone;medal.textContent=style?style[0]:'·';
  if(tone==='neutral')card.classList.remove('celebrate','caution');
  return tone;
}
function renderGrade(){
  if(!displayedGrade)return;
  $('grade').textContent=displayedGrade.text;$('bestWas').textContent=displayedGrade.bestText||'';$('bestWas').hidden=!displayedGrade.bestText;
  const tone=gradeState(displayedGrade.label);updateBadge();refreshCoach();
  const key=displayedGrade.key;
  if(key===feedbackKey&&tone===feedbackTone)return;
  feedbackKey=key;feedbackTone=tone;
  if(!$('animationToggle').checked||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||!['positive','negative'].includes(tone))return;
  const card=$('feedbackCard'),animation=tone==='positive'?'celebrate':'caution';
  card.classList.remove('celebrate','caution');void card.offsetWidth;card.classList.add(animation);
  const square=boardSquares.get(lastShown()?.to);
  if(square){square.classList.remove('feedback-positive','feedback-negative');void square.offsetWidth;square.classList.add('feedback-'+tone);}
  moveBadge?.classList.add('badge-pop');
}
function bestMoveText(fen,actual,best){try{const b=new Chess(fen),number=b.fen().split(' ')[5],prefix=number+(b.turn()==='w'?'. ':'... '),preferred=uciMove(b,best);return 'Best was '+prefix+preferred.san+(best===actual?' (played)':'');}catch{return '';}}
function classify(last) {
  stopGrade();displayedGrade=null;updateBadge();gradeState();if(last&&feedbackKey!==moveKey(last)){feedbackKey='';feedbackTone='';}else if(!last){feedbackKey='';feedbackTone='';}$('bestWas').hidden=true;$('bestWas').textContent='';if(!last){$('grade').textContent='No previous move to classify.';refreshCoach();return;}
  const key=moveKey(last),inBook=book.isBook(last);if(gradeCache.has(key)){displayedGrade=gradeCache.get(key);renderGrade();return;}
  const token=gradeEpoch, actual=moveUci(last), fen=last.before; $('grade').textContent='Checking '+last.san+' at depth 16…';
  const quick=!practice&&!variantFen?activeReport?.entries[ply-1]:null;
  if(inBook){displayedGrade={key,label:'Book',text:last.san+' · Book · recognized opening theory',bestText:quick?bestMoveText(fen,actual,quick.best):''};renderGrade();}
  else if(quick){displayedGrade={key,label:quick.quality,text:last.san+' · '+quick.quality+' · full-review estimate (depth '+activeReport.depth+')',bestText:bestMoveText(fen,actual,quick.best)};renderGrade();}
  const worker=new Worker(LITE);gradeWorker=worker;let stage=0,best=null,second=null,played=null,bestMove='';
  worker.onmessage=e=>{
    if(token!==gradeEpoch)return;const msg=String(e.data), i=parseInfo(msg);
    if(msg==='uciok'){worker.postMessage('setoption name MultiPV value 2');worker.postMessage('isready');}
    if(msg==='readyok'){worker.postMessage('position fen '+fen);worker.postMessage('go depth 16');}
    if(i&&i.rank===1){if(stage===0)best=i;else played=i;}if(i&&i.rank===2&&stage===0)second=i;
    if(msg.startsWith('bestmove')){
      if(stage===0){bestMove=msg.split(' ')[1];stage=1;worker.postMessage('setoption name MultiPV value 1');worker.postMessage('ucinewgame');worker.postMessage('position fen '+fen);worker.postMessage('go depth 16 searchmoves '+actual);return;}
      if(!best||!played){if(inBook)renderGrade();else $('grade').textContent='Classification unavailable.';}
      else{
        const loss=Math.max(0,metric(best.score)-metric(played.score));let label=actual===bestMove||loss<=12?'Best':loss<35?'Excellent':loss<75?'Good':loss<150?'Inaccuracy':loss<300?'Mistake':'Blunder';
        if(label==='Best'&&actual===bestMove&&second&&second.depth>=15&&metric(best.score)-metric(second.score)>=100)label='Great';
        // Conservative sacrifice heuristic, not a proprietary brilliant-move classifier.
        try{const b=new Chess(fen), initial=material(b,last.color);uciMove(b,actual);if(played.pv[1])uciMove(b,played.pv[1]);if(loss<=12&&metric(played.score)>=0&&initial-material(b,last.color)>=2)label='Brilliant candidate';}catch{}
        if(inBook)label='Book';
        const text=last.san+' · '+label+(inBook?' · recognized opening theory':(loss>=10000?' · mating evaluation changed':' · '+(loss/100).toFixed(2)+' pawn loss')+' (estimate)');
        const bestText=bestMoveText(fen,actual,bestMove);
        displayedGrade={key,label,text,bestText};if(gradeCache.size>=500)gradeCache.delete(gradeCache.keys().next().value);gradeCache.set(key,displayedGrade);renderGrade();
      }
      worker.terminate();if(gradeWorker===worker)gradeWorker=null;
    }
  };worker.onerror=()=>{if(token===gradeEpoch){if(inBook)renderGrade();else $('grade').textContent='Classification engine unavailable.';worker.terminate();gradeWorker=null;}};worker.postMessage('uci');
}
function showPosition(fen, last) {
  if(voiceInput.active&&!applyingVoice)voiceInput.stop('Board changed. Start the microphone again.');
  const animate=(variantFen||baseFen)===last?.before;clearAi();baseFen=fen;baseLast=last||null;variantFen=null;variantLast=null;selected=null;$('session').hidden=false;renderBoard(fen,animate);requestAnalysis(fen);classify(last);
}
function showPly(value,reveal=false) {
  if(!record)return;value=Math.max(0,Math.min(record.positions.length-1,value));if(value===ply&&baseFen&&!variantFen){if(reveal)revealBoard();return;}ply=value;
  $('prev').disabled=ply===0;$('next').disabled=ply===record.positions.length-1;
  showPosition(record.positions[ply],record.moves[ply-1]);if(reveal)revealBoard();
}
function cancelReview(){if(reviewRunner){const runner=reviewRunner;reviewRunner=null;runner.cancel();} $('reviewStart').disabled=false;$('reviewStop').disabled=true;}
function resetReview(){activeReport=null;$('whiteAccuracy').textContent='—';$('blackAccuracy').textContent='—';$('accuracyLabel').textContent='Accuracy estimates · run full-game analysis';$('reviewProgress').hidden=true;$('reviewProgress').value=0;$('reviewStatus').textContent='Optional analysis of every position.';$('reviewReport').replaceChildren();$('worstWhite').disabled=true;$('worstBlack').disabled=true;}
function showReport(report){
  activeReport=report;const t=report.totals;
  for(const [color,id] of [['w','whiteAccuracy'],['b','blackAccuracy']])$(id).textContent=t[color].count?(t[color].sum/t[color].count).toFixed(1)+'%':'—';
  $('accuracyLabel').textContent='Estimated accuracy · depth '+report.depth+' · book moves excluded';
  $('reviewProgress').value=1;$('reviewProgress').max=1;$('reviewProgress').hidden=false;
  $('reviewStatus').textContent='Review complete: '+report.entries.length+' moves analyzed.';
  renderSummary($('reviewReport'),report,record?.meta,value=>showPly(value,true));
  $('worstWhite').disabled=!t.w.worst||t.w.worst.cpLoss===0;$('worstBlack').disabled=!t.b.worst||t.b.worst.cpLoss===0;
}
async function runReview(){
  if(practice||!record||!activeKey||reviewRunner)return;
  if(extendedLoading){$('reviewStatus').textContent='Opening book is loading; try again in a moment.';return;}
  const source=record,key=activeKey,depth=Number($('reviewDepth').value)||14,bookMoves=new Set(source.moves.filter(m=>book.isBook(m)).map(moveKey));
  const runner=new ReviewRunner(LITE);reviewRunner=runner;resetReview();$('reviewStart').disabled=true;$('reviewStop').disabled=false;$('reviewProgress').hidden=false;$('reviewStatus').textContent='Preparing review engine…';
  try{
    const report=await runner.run(source,depth,m=>bookMoves.has(moveKey(m)),(n,total)=>{if(reviewRunner!==runner||activeKey!==key)return;$('reviewProgress').max=total;$('reviewProgress').value=n;$('reviewStatus').textContent='Analyzing position '+n+' / '+total+' · depth '+depth;});
    if(reviewRunner===runner&&activeKey===key){if(reviewCache.size>=12)reviewCache.delete(reviewCache.keys().next().value);reviewCache.set(key,report);showReport(report);}
  }catch(error){if(reviewRunner===runner)$('reviewStatus').textContent=error.message;}
  finally{runner.cancel();if(reviewRunner===runner){reviewRunner=null;$('reviewStart').disabled=false;$('reviewStop').disabled=true;}}
}
async function connectCoach(){
  $('loadModels').disabled=true;$('aiStatus').textContent='Checking Ollama at 127.0.0.1:11434…';
  try{const allowed=await chrome.permissions.request({origins:['http://127.0.0.1/*']});if(!allowed)throw Error('Local Ollama permission declined.');const models=await localModels();if(!models.length)throw Error('No local text-capable models found.');const select=$('coachModel');select.replaceChildren();for(const name of models){const option=document.createElement('option');option.value=name;option.textContent=name;select.append(option);}select.value=models.find(m=>/qwen/i.test(m))||models[0];$('modelLabel').hidden=false;$('askCoach').hidden=false;$('aiStatus').textContent='Local AI connected. No cloud API is used.';}
  catch(error){$('modelLabel').hidden=true;$('askCoach').hidden=true;$('aiStatus').textContent='Ollama unavailable: '+error.message+'. The engine coach still works. Allow origin chrome-extension://'+chrome.runtime.id+' in Ollama, then retry.';}
  finally{$('loadModels').disabled=false;}
}
async function askCoach(){
  const fen=variantFen||baseFen,model=$('coachModel').value;if(!fen||!model||(!practice&&!record))return;
  clearAi();const controller=new AbortController();aiRequest=controller;$('askCoach').disabled=true;$('aiStatus').textContent='Generating a local AI explanation…';
  const timeout=setTimeout(()=>controller.abort(),90000);
  try{const top=lines[1]?.fen===fen?lines[1]:null;const response=await explainLocally(model,{fen,sideToMove:new Chess(fen).turn(),opening:currentOpening?.name||null,lastMove:displayedGrade?.text||null,bestAlternative:displayedGrade?.bestText||null,stockfish:top?{depth:top.depth,scoreWhite:scoreText(top.score),lineUci:top.pv.slice(0,12)}:null,staticPatterns:threatItems.slice(0,8).map(t=>t.text)},controller.signal);
    if(aiRequest===controller&&(variantFen||baseFen)===fen){$('aiAnswer').textContent=response;$('aiAnswer').hidden=false;$('aiStatus').textContent='Local AI explanation · verify claims against Stockfish.';}
  }catch(error){if(aiRequest===controller)$('aiStatus').textContent='Local explanation unavailable: '+error.message;}
  finally{clearTimeout(timeout);if(aiRequest===controller){aiRequest=null;$('askCoach').disabled=false;}}
}
function lock(message) {
  terminateEngine();stopGrade();cancelReview();clearAi();baseFen=null;variantFen=null;baseLast=null;variantLast=null;displayedGrade=null;record=null;ply=-1;lines={};$('session').hidden=true;$('connection').textContent=message;resetReview();
}
async function target() {
  const [tab]=await chrome.tabs.query({active:true,lastFocusedWindow:true});if(!tab?.url)return null;
  const url=new URL(tab.url);if(url.protocol!=='https:'||!['chess.com','www.chess.com'].includes(url.hostname))return null;
  // Game Review and Analysis use a different URL from the normal game page.
  const path=url.pathname.replace(/\/$/,'');
  const normal=path.match(/^\/game\/(live|daily)\/(\d+)$/);
  const analysis=path.match(/^\/analysis\/game\/(live|daily)\/(\d+)(?:\/review)?$/);
  const m=normal||analysis;if(!m)return null;
  const name=cleanUsername(url.searchParams.get('username'))||archiveUsername;if(!name)return {needsUsername:true};
  return {key:name+'/'+m[1]+'/'+m[2],name,type:m[1],id:m[2],tabId:tab.id,move:url.searchParams.get('move'),path,zeroBased:!!analysis};
}
async function json(url){const response=await fetch(url,{signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error('Chess.com API: '+response.status);return response.json();}
async function archived(t){
  if(cache.has(t.key))return cache.get(t.key);
  const base='https://api.chess.com/pub/player/'+encodeURIComponent(t.name)+'/games/';const a=await json(base+'archives');
  for(const archive of a.archives.filter(x=>x.startsWith(base)&&/\/\d{4}\/\d{2}$/.test(x)).sort().reverse().slice(0,12)){
    const month=await json(archive);const g=month.games.find(g=>{try{return new URL(g.url).pathname.replace(/\/$/,'')==='/game/'+t.type+'/'+t.id;}catch{return false;}});
    if(!g)continue;if(!g.pgn||!g.end_time||g.rules!=='chess'||!/^\[Result "(1-0|0-1|1\/2-1\/2)"\]/m.test(g.pgn))throw Error('Game is not verified as completed.');
    const b=new Chess();b.loadPgn(g.pgn);const moves=b.history({verbose:true});const positions=[moves[0]?.before||b.fen(),...moves.map(m=>m.after)];if(positions.some(f=>typeof f!=='string'))throw Error('Game reconstruction failed.');
    const player=p=>({name:typeof p?.username==='string'?p.username:'',rating:typeof p?.rating==='number'?p.rating:null});
    const meta={w:player(g.white),b:player(g.black),result:g.pgn.match(/^\[Result "(1-0|0-1|1\/2-1\/2)"\]/m)?.[1]||'Completed'};
    const r={moves,positions,meta,defaultOrientation:g.black?.username?.toLowerCase()===t.name?'black':'white'};cache.set(t.key,r);return r;
  }throw Error('Game is not in the recent completed archives.');
}
function urlPly(t){
  // Review move=0 means the first played half-move; move=-1 is the start.
  if(t.move!==null&&/^(?:-1|\d+)$/.test(t.move)){
    const n=Number(t.move);return Math.max(0,Math.min(record.positions.length-1,n+(t.zeroBased?1:0)));
  }
  return record.positions.length-1;
}
function setOrientation(value){if(!['white','black'].includes(value)||value===boardOrientation)return;boardOrientation=value;if(baseFen)renderBoard(variantFen||baseFen);}
async function matchOrientation(t,token=modeToken){
  if(practice||token!==modeToken||orientationMode!=='auto'||!record||t.key!==activeKey)return;
  let value=null;try{const [injection]=await chrome.scripting.executeScript({target:{tabId:t.tabId},func:readBoardOrientation,args:[t.path]});value=injection?.result;}catch{}
  if(practice||token!==modeToken||orientationMode!=='auto'||t.key!==activeKey||!record)return;
  const known=['white','black'].includes(value);if(known)setOrientation(value);
  $('orientationStatus').textContent=known?'Matched to Chess.com':'Auto orientation unavailable; use Flip board';
}
async function sync(){
  if(practice||busy)return;busy=true;const token=modeToken;let t;
  try{
    t=await target();if(practice||modeToken!==token)return;if(t?.needsUsername){const message='Set a Chess.com username below to find completed games.';if(activeKey||baseFen)lock(message);else $('connection').textContent=message;if(!$('reviewAccount').open)$('reviewAccount').open=true;activeKey='';failedKey='';return;}if(!t){if(activeKey||baseFen)lock('Open a completed game to analyze.');else $('connection').textContent='Open a completed game to analyze.';activeKey='';failedKey='';return;}
    if(t.key===failedKey){if(baseFen||activeKey)lock('Game not verified as completed. Analysis disabled.');activeKey='';return;}
    if(t.key!==activeKey){lock('Verifying completed game in public archives…');activeKey='';const r=await archived(t);if(practice||modeToken!==token)return;const now=await target();if(practice||modeToken!==token||!now||now.key!==t.key)return;t=now;record=r;activeKey=t.key;lastUrlMove=null;if(orientationMode==='auto')setOrientation(r.defaultOrientation);if(reviewCache.has(activeKey))showReport(reviewCache.get(activeKey));}
    $('connection').textContent='Completed game · verified';const n=urlPly(t);if(n!==lastUrlMove||ply===-1){lastUrlMove=n;showPly(n);}await matchOrientation(t,token);
  }catch(e){if(!practice&&modeToken===token){failedKey=t?.key||'';activeKey='';lock(e.message+' Analysis disabled.');}}finally{if(modeToken===token)busy=false;}
}
function playSquare(square){if(game.isGameOver())return;const piece=game.get(square);
  if(selected&&selected!==square){try{const m=game.move({from:selected,to:square,promotion:$('promotion').value});if(m){showPosition(game.fen(),m);return;}}catch{}}
  selected=piece?.color===game.turn()?square:null;renderBoard(game.fen());
}
$('start').onclick=()=>{if(baseFen)requestAnalysis(variantFen||baseFen);};$('stop').onclick=()=>{terminateEngine();$('activity').textContent='Stopped';};
$('multipv').onchange=$('search').onchange=()=>{if(baseFen)requestAnalysis(variantFen||baseFen);};
$('back').onclick=()=>{if(baseFen){clearAi();variantFen=null;variantLast=null;renderBoard(baseFen);requestAnalysis(baseFen);classify(baseLast);revealBoard();}};
$('bestArrowToggle').onchange=drawBestMove;
$('threatToggle').onchange=()=>{const fen=variantFen||baseFen;if(fen)updateThreats(fen);};
$('reviewStart').onclick=runReview;
$('reviewStop').onclick=()=>{cancelReview();resetReview();$('reviewStatus').textContent='Review cancelled.';};
$('worstWhite').onclick=()=>{if(activeReport?.totals.w.worst)showPly(activeReport.totals.w.worst.ply,true);};
$('worstBlack').onclick=()=>{if(activeReport?.totals.b.worst)showPly(activeReport.totals.b.worst.ply,true);};
$('loadModels').onclick=connectCoach;$('askCoach').onclick=askCoach;
$('orientation').value=orientationMode;
$('orientation').onchange=()=>{orientationMode=$('orientation').value;if(orientationMode==='auto')sync();else{setOrientation(orientationMode);$('orientationStatus').textContent='Manual orientation';}};
$('flip').onclick=()=>{orientationMode=boardOrientation==='white'?'black':'white';$('orientation').value=orientationMode;setOrientation(orientationMode);$('orientationStatus').textContent='Manual orientation';};
// Keep the same document and one engine session. Review reports and the local game
// stay in memory; old asynchronous review results cannot cross a mode change.
const deskTabs=['tabLines','tabInsights','tabReview'];
function selectDesk(id,focus=false){
  if($(id).hidden)id='tabLines';
  for(const name of deskTabs){const tab=$(name),active=name===id;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;$(tab.getAttribute('aria-controls')).hidden=!active;}
  if(focus)$(id).focus();
}
for(const id of deskTabs){
  const tab=$(id);tab.onclick=()=>selectDesk(id);
  tab.onkeydown=event=>{const visible=deskTabs.filter(name=>!$(name).hidden),index=visible.indexOf(id);let target;
    if(event.key==='ArrowRight')target=visible[(index+1)%visible.length];else if(event.key==='ArrowLeft')target=visible[(index+visible.length-1)%visible.length];
    else if(event.key==='Home')target=visible[0];else if(event.key==='End')target=visible.at(-1);else return;event.preventDefault();selectDesk(target,true);};
}
// Voice input is bound only to the independent local game, never to a Chess.com tab.
let applyingVoice=false;
const canVoice=()=>practice&&!variantFen&&!$('session').hidden;
function applyVoice(spoken){
  if(!canVoice()){$('voiceStatus').textContent='Return to the practice position to play a move.';return;}
  const result=resolveVoiceMove(game,spoken);
  if(!result.ok){$('voiceStatus').textContent='Heard: '+spoken+' — '+result.message;return;}
  const {from,to,promotion}=result.move;
  try{
    const m=game.move({from,to,...(promotion?{promotion}:{})});
    applyingVoice=true;try{showPosition(game.fen(),m);}finally{applyingVoice=false;}
    $('voiceStatus').textContent='Heard: '+spoken+' · Played '+m.san;
  }catch{$('voiceStatus').textContent='Move was not played. Try again.';}
}
const voiceInput=createVoiceInput({
  button:$('voiceMic'),label:$('voiceMicLabel'),status:$('voiceStatus'),
  canListen:canVoice,positionKey:()=>game.fen(),apply:applyVoice
});
$('voiceForm').onsubmit=event=>{
  event.preventDefault();
  if(voiceInput.active)voiceInput.stop();
  const input=$('voiceCommand');if(!input.value.trim())return;
  applyVoice(input.value.trim());input.value='';
};

function switchMode(next){
  if(voiceInput.active)voiceInput.stop();
  if(practice)practiceOrientation=orientationMode;else reviewOrientation=orientationMode;
  modeToken++;busy=false;
  lock(next?'Opening local practice board.':'Open a completed Chess.com game.');
  activeKey='';failedKey='';lastUrlMove=null;selected=null;
  practice=next;document.body.dataset.mode=practice?'practice':'review';
  orientationMode=practice?practiceOrientation:reviewOrientation;
  boardOrientation=orientationMode==='black'?'black':'white';
  $('orientation').value=orientationMode;
  for(const id of ['reviewBox','accuracyLabel','whiteAccuracy','blackAccuracy','autoOrientation','reviewControls','reviewAccount'])$(id).hidden=practice;
  for(const id of ['practiceControls','promotionLabel','voicePractice'])$(id).hidden=!practice;
  $('voiceLiveGuide').hidden=practice;
  $('tabReview').hidden=practice;selectDesk('tabLines');
  $('practiceLinkText').textContent=practice?'Back to review':'Practice board';
  $('practiceLink').setAttribute('aria-pressed',String(practice));
  $('mode').textContent=practice?'Independent offline practice \u00b7 Stockfish 19':'Stockfish 19 \u00b7 local analysis';
  $('orientationStatus').textContent=practice||orientationMode!=='auto'?'Manual orientation':'Waiting to match Chess.com';
  if(practice){
    $('connection').textContent='Local practice · offline';
    showPosition(game.fen(),game.history({verbose:true}).at(-1));
  }else sync();
}
$('reset').onclick=()=>{if(!practice)return;game.reset();showPosition(game.fen(),null);};
$('undo').onclick=()=>{if(!practice)return;game.undo();showPosition(game.fen(),game.history({verbose:true}).at(-1));};
$('best').onclick=()=>{if(!practice||variantFen||!lines[1]||lines[1].fen!==game.fen())return;try{const m=uciMove(game,lines[1].pv[0]);showPosition(game.fen(),m);}catch{}};
$('prev').onclick=()=>{if(!practice)showPly(ply-1,true);};$('next').onclick=()=>{if(!practice)showPly(ply+1,true);};
$('follow').onclick=async()=>{if(practice)return;const token=modeToken,t=await target();if(!practice&&token===modeToken&&record&&t?.key===activeKey){lastUrlMove=urlPly(t);showPly(lastUrlMove,true);}};

$('archiveUsername').value=archiveUsername;
$('reviewAccountForm').onsubmit=event=>{
  event.preventDefault();if(practice)return;
  const value=$('archiveUsername').value.trim(),name=cleanUsername(value);
  if(value&&!name){$('accountStatus').textContent='Enter a valid username (letters, numbers, underscores or hyphens).';return;}
  archiveUsername=name;$('archiveUsername').value=name;
  try{if(name)localStorage.setItem(usernameKey,name);else localStorage.removeItem(usernameKey);$('accountStatus').textContent=name?'Saved on this device.':'Saved username cleared.';}
  catch{$('accountStatus').textContent='Updated for this side-panel session only.';}
  modeToken++;busy=false;activeKey='';failedKey='';lastUrlMove=null;lock('Refreshing completed-game connection.');sync();
};
$('practiceLink').onclick=()=>{switchMode(!practice);if(practice)revealBoard();};
setInterval(()=>{if(!practice)sync();},500);
// Immediately close review on navigation or tab switch. Practice is disconnected.
chrome.tabs.onActivated.addListener(()=>{if(voiceInput.active)voiceInput.stop();if(practice)return;if(baseFen){lock('Changing tabs.');activeKey='';}sync();});
chrome.tabs.onUpdated.addListener((id,change)=>{if(!practice&&change.url)sync();});
switchMode(practice);
book.loadExtended().then(count=>{if(count&&baseFen){gradeCache.clear();updateOpening(variantFen||baseFen);classify(lastShown());}}).catch(()=>{}).finally(()=>{extendedLoading=false;});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&voiceInput.active)voiceInput.stop();});
addEventListener('pagehide',()=>{voiceInput.stop();terminateEngine();stopGrade();cancelReview();clearAi();});

