import {Chess} from './chess.js';

// Small built-in book of common theory. A wider CC0 Lichess opening dataset
// can be installed alongside it, but no network request is required in use.
const core=[
['King’s Pawn Game','e4'],['Open Game','e4 e5'],['King’s Knight Opening','e4 e5 Nf3'],['Ruy Lopez','e4 e5 Nf3 Nc6 Bb5'],['Ruy Lopez: Morphy Defense','e4 e5 Nf3 Nc6 Bb5 a6'],['Ruy Lopez: Berlin Defense','e4 e5 Nf3 Nc6 Bb5 Nf6'],['Ruy Lopez: Exchange Variation','e4 e5 Nf3 Nc6 Bb5 a6 Bxc6'],['Ruy Lopez: Closed Variation','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7'],['Italian Game','e4 e5 Nf3 Nc6 Bc4'],['Italian Game: Giuoco Piano','e4 e5 Nf3 Nc6 Bc4 Bc5'],['Italian Game: Giuoco Pianissimo','e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 c3 d6 O-O O-O'],['Italian Game: Two Knights Defense','e4 e5 Nf3 Nc6 Bc4 Nf6'],['Italian Game: Evans Gambit','e4 e5 Nf3 Nc6 Bc4 Bc5 b4'],['Scotch Game','e4 e5 Nf3 Nc6 d4'],['Scotch Game: Classical Variation','e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5'],['Four Knights Game','e4 e5 Nf3 Nc6 Nc3 Nf6'],['Petrov Defense','e4 e5 Nf3 Nf6'],['Philidor Defense','e4 e5 Nf3 d6'],['Vienna Game','e4 e5 Nc3'],['Vienna Gambit','e4 e5 Nc3 Nf6 f4'],['King’s Gambit','e4 e5 f4'],['King’s Gambit Accepted','e4 e5 f4 exf4'],['Bishop’s Opening','e4 e5 Bc4'],['Center Game','e4 e5 d4 exd4 Qxd4'],['Danish Gambit','e4 e5 d4 exd4 c3'],
['Sicilian Defense','e4 c5'],['Sicilian Defense: Open Sicilian','e4 c5 Nf3 d6 d4 cxd4 Nxd4'],['Sicilian Defense: Najdorf Variation','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6'],['Sicilian Defense: Dragon Variation','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6'],['Sicilian Defense: Classical Variation','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6'],['Sicilian Defense: Scheveningen Variation','e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6'],['Sicilian Defense: Accelerated Dragon','e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6'],['Sicilian Defense: Sveshnikov Variation','e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5'],['Sicilian Defense: Taimanov Variation','e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6'],['Sicilian Defense: Alapin Variation','e4 c5 c3'],['Sicilian Defense: Closed Variation','e4 c5 Nc3'],['Sicilian Defense: Grand Prix Attack','e4 c5 Nc3 Nc6 f4'],['Sicilian Defense: Smith-Morra Gambit','e4 c5 d4 cxd4 c3'],['French Defense','e4 e6'],['French Defense: Advance Variation','e4 e6 d4 d5 e5'],['French Defense: Exchange Variation','e4 e6 d4 d5 exd5'],['French Defense: Winawer Variation','e4 e6 d4 d5 Nc3 Bb4'],['French Defense: Tarrasch Variation','e4 e6 d4 d5 Nd2'],['Caro-Kann Defense','e4 c6'],['Caro-Kann Defense: Advance Variation','e4 c6 d4 d5 e5'],['Caro-Kann Defense: Exchange Variation','e4 c6 d4 d5 exd5'],['Caro-Kann Defense: Classical Variation','e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5'],['Caro-Kann Defense: Panov Attack','e4 c6 d4 d5 exd5 cxd5 c4'],['Scandinavian Defense','e4 d5'],['Scandinavian Defense: Main Line','e4 d5 exd5 Qxd5 Nc3'],['Scandinavian Defense: Modern Variation','e4 d5 exd5 Nf6'],['Pirc Defense','e4 d6 d4 Nf6 Nc3 g6'],['Modern Defense','e4 g6'],['Alekhine Defense','e4 Nf6'],['Nimzowitsch Defense','e4 Nc6'],['Owen Defense','e4 b6'],
['Queen’s Pawn Game','d4'],['Queen’s Gambit','d4 d5 c4'],['Queen’s Gambit Accepted','d4 d5 c4 dxc4'],['Queen’s Gambit Declined','d4 d5 c4 e6'],['Queen’s Gambit Declined: Orthodox Defense','d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O'],['Queen’s Gambit Declined: Exchange Variation','d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5'],['Slav Defense','d4 d5 c4 c6'],['Semi-Slav Defense','d4 d5 c4 c6 Nf3 Nf6 Nc3 e6'],['London System','d4 d5 Bf4'],['London System: Main Setup','d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3'],['Trompowsky Attack','d4 Nf6 Bg5'],['Indian Defense','d4 Nf6'],['King’s Indian Defense','d4 Nf6 c4 g6 Nc3 Bg7 e4 d6'],['King’s Indian Defense: Classical Variation','d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2'],['Grünfeld Defense','d4 Nf6 c4 g6 Nc3 d5'],['Nimzo-Indian Defense','d4 Nf6 c4 e6 Nc3 Bb4'],['Queen’s Indian Defense','d4 Nf6 c4 e6 Nf3 b6'],['Bogo-Indian Defense','d4 Nf6 c4 e6 Nf3 Bb4+'],['Catalan Opening','d4 Nf6 c4 e6 g3'],['Benoni Defense','d4 Nf6 c4 c5 d5'],['Benko Gambit','d4 Nf6 c4 c5 d5 b5'],['Dutch Defense','d4 f5'],['Dutch Defense: Leningrad Variation','d4 f5 c4 Nf6 g3 g6 Bg2 Bg7 Nf3 O-O'],['English Opening','c4'],['English Opening: Reversed Sicilian','c4 e5'],['English Opening: Symmetrical Variation','c4 c5'],['Réti Opening','Nf3'],['Réti Opening: Main Line','Nf3 d5 c4'],['King’s Indian Attack','Nf3 d5 g3 Nf6 Bg2 e6 O-O'],['Bird Opening','f4'],['Larsen Opening','b3'],['Polish Opening','b4'],['Grob Opening','g4']
];

export function openingKey(fen){return fen.split(' ').slice(0,4).join(' ');}
const uci=m=>m.from+m.to+(m.promotion||'');
export function createBook(){
  const positions=new Map(), edges=new Map();let imported=0;
  function add(name,pgn,eco=''){
    try{
      const board=new Chess();board.loadPgn(pgn);const moves=board.history({verbose:true});if(!moves.length)return false;
      for(const move of moves){const key=openingKey(move.before)+'|'+uci(move);if(!edges.has(key))edges.set(key,true);}
      const end=openingKey(moves.at(-1).after);positions.set(end,{name,eco});return true;
    }catch{return false;}
  }
  for(const [name,pgn] of core)add(name,pgn);
  return {
    isBook(last){return !!last&&edges.has(openingKey(last.before)+'|'+uci(last));},
    exact(fen){return fen?positions.get(openingKey(fen)):null;},
    opening(moves){for(let i=moves.length-1;i>=0;i--){const result=positions.get(openingKey(moves[i].after));if(result)return result;}return null;},
    stats(){return {positions:positions.size,edges:edges.size,imported};},
    async loadExtended(fetcher=fetch){
      let volumes=[];try{const index=await fetcher('openings-data/index.json');if(index.ok){const manifest=await index.json();volumes=(manifest.volumes||[]).filter(v=>['a','b','c','d','e'].includes(v));}}catch{}
      for(const volume of [...new Set(volumes)]){
        try{
          const response=await fetcher('openings-data/'+volume+'.tsv');if(!response.ok)continue;const body=await response.text();if(body.length>5000000)continue;
          const rows=body.replace(/^\uFEFF/,'').split(/\r?\n/);if(rows.shift()!=='eco\tname\tpgn')continue;
          for(let i=0;i<rows.length;i++){const [eco,name,pgn]=rows[i].split('\t');if(eco&&name&&pgn&&add(name,pgn,eco))imported++;if(i%75===0)await new Promise(r=>setTimeout(r,0));}
        }catch{}
      }return imported;
    }
  };
}
