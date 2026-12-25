import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from '../extension/chess.js';
import { resolveVoiceMove } from '../extension/voice.js';
const check=(board,command,expected)=>{
  const fen=board.fen(),r=resolveVoiceMove(board,command);
  assert.equal(board.fen(),fen,'resolver must not change position');
  if(expected){assert.equal(r.ok,true,command+': '+r.message);assert.equal(r.move.san,expected,command);}
  else assert.equal(r.ok,false,command);
};
test('ordinary moves, spoken digits, coordinates and typed notation',()=>{
  const b=new Chess();
  for(const [command,expected] of [['e four','e4'],['e2 to e4','e4'],['knight to f three','Nf3'],['night f3','Nf3'],['horse f3','Nf3'],['Nf3','Nf3'],['g1f3','Nf3'],['knight takes f3',null],['queen to h5',null],['play best move',null],['e4 e5',null]])check(b,command,expected);
});
test('capture and disambiguation',()=>{
  const b=new Chess('4k3/8/1N6/8/2p5/8/1N6/4K3 w - - 0 1');
  check(b,'knight takes c4',null);
  check(b,'knight from b2 takes c4','N2xc4');
  check(b,'knight from six takes c4','N6xc4');
  check(b,'knight b takes c4',null);
  check(b,'b2 takes c4','N2xc4');
  check(b,'knight takes d4',null);
  const unique=new Chess('4k3/8/8/8/2p5/8/1N6/4K3 w - - 0 1');
  check(unique,'knight takes see four','Nxc4');
});
test('castling, promotion, and en passant',()=>{
  const b=new Chess('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
  check(b,'castle kingside','O-O');check(b,'castle queen side','O-O-O');check(b,'O-O','O-O');
  const p=new Chess('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');
  check(p,'a eight',null);check(p,'a eight promote to knight','a8=N');
  check(p,'a8 equals queen','a8=Q+');
  const e=new Chess('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');
  check(e,'e takes d six en passant','exd6');
});
test('game over and no implicit engine commands',()=>{
  const b=new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
  check(b,'king h7',null);
});
