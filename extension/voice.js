const files = { a:'a', ay:'a', b:'b', bee:'b', be:'b', c:'c', see:'c', sea:'c', d:'d', dee:'d', e:'e', f:'f', ef:'f', g:'g', gee:'g', h:'h', ache:'h' };
const ranks = { one:'1', two:'2', three:'3', four:'4', five:'5', six:'6', seven:'7', eight:'8', '1':'1', '2':'2', '3':'3', '4':'4', '5':'5', '6':'6', '7':'7', '8':'8' };
const pieces = { pawn:'p', knight:'n', night:'n', horse:'n', bishop:'b', rook:'r', queen:'q', king:'k' };

function normalize(text) {
  return String(text).trim().toLowerCase().replace(/[,.!?+]+/g, ' ').replace(/\s+/g,' ').trim()
    .replace(/\b([a-h])\s*([1-8])\b/g,'$1$2')
    .replace(/\b([a-z]+)\s+(one|two|three|four|five|six|seven|eight|[1-8])\b/g,
      (match,file,rank)=>files[file] ? files[file]+ranks[rank] : match)
    .replace(/\b(one|two|three|four|five|six|seven|eight)\b/g,word=>ranks[word])
    .replace(/\b(?:checkmate|check|mate|en passant)\s*$/,'').trim();
}
const fail = (message) => ({ok:false,message});
const choose = matches => matches.length===1 ? {ok:true,move:matches[0]} :
  fail(matches.length ? 'More than one legal move matches. Say the starting square, such as b2 to c4.' : 'No legal move matches. Try another command.');

// Pure legal-move matching. Never consults the engine or changes the supplied position.
export function resolveVoiceMove(board, spoken) {
  if(board.isGameOver()) return fail('The game is over. Start a new practice game.');
  let text=normalize(spoken);
  if(!text || text.length>100) return fail('Say a single chess move.');
  const moves=board.moves({verbose:true});
  if(/^(?:castle (?:king ?side|short)|(?:king ?side|short) castle|o-o|0-0)$/.test(text))
    return choose(moves.filter(m=>m.flags.includes('k')));
  if(/^(?:castle (?:queen ?side|long)|(?:queen ?side|long) castle|o-o-o|0-0-0)$/.test(text))
    return choose(moves.filter(m=>m.flags.includes('q')));
  // Explicit promotion only; don't silently choose a piece.
  let promotion;
  const suffix=text.match(/\s+(?:(?:promote(?: to)?|equals)\s+)?(queen|rook|bishop|knight|horse|night)$/);
  if(suffix){promotion=pieces[suffix[1]];text=text.slice(0,suffix.index).trim();}
  const filterPromotion=m=>promotion ? m.promotion===promotion : !m.promotion;
  const coord=text.match(/^([a-h][1-8])\s*(?:(to|takes|take|captures|capture|x)\s*)?([a-h][1-8])$/);
  if(coord) return choose(moves.filter(m=>m.from===coord[1]&&m.to===coord[3]&&(!coord[2]||coord[2]==='to'||!!m.captured)&&filterPromotion(m)));
  const named=text.match(/^(?:(pawn|knight|night|horse|bishop|rook|queen|king)\s+)?(?:(?:from\s+)?([a-h][1-8]|[a-h]|[1-8])\s+)?(?:(to|takes|take|captures|capture|x)\s+)?([a-h][1-8])$/);
  if(named){
    const [,piece,source,verb,to]=named;
    if(source&&!piece&&!verb)return fail('Specify a piece or the starting and destination squares.');
    const type=piece?pieces[piece]:'p';
    const fromMatches=m=>!source||(source.length===2?m.from===source:/[a-h]/.test(source)?m.from[0]===source:m.from[1]===source);
    const candidates=moves.filter(m=>m.piece===type&&m.to===to&&fromMatches(m)&&(!verb||verb==='to'||!!m.captured));
    if(!promotion && candidates.some(m=>m.promotion))return fail('Say the promotion piece, such as e8 promote to queen.');
    return choose(candidates.filter(filterPromotion));
  }
  // Accept typed algebraic notation as well as words.
  const algebraic=String(spoken).trim().replace(/[+#]$/,'');
  if(/^(?:[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?)$/.test(algebraic))
    return choose(moves.filter(m=>m.san.replace(/[+#]$/,'')===algebraic));
  return fail('Command not understood. Try "knight to f3", "e2 to e4", or "castle kingside".');
}
