import test from 'node:test';
import assert from 'node:assert/strict';
import {start,inspect,legalMoves,play,choose} from '../public/games/shogun/raid.mjs';

function position(pieces,spy,target,turn='b'){
  const state=start(spy,target);
  state.board.fill(null);
  Object.assign(state.board,{6:'bk',63:'wk',...pieces});
  return {...state,turn,castlingRights:0};
}
function move(s,from,to,kind){
  const m=legalMoves(s,from).find(m=>m.to===to&&(!kind||m.kind===kind));
  assert.ok(m,`missing move ${from} to ${to} (${kind})`);
  return play(s,m);
}
const strike=s=>legalMoves(s).find(m=>m.kind==='ambush'||m.kind==='bishopStrike');

test('Samurai receive a full reply and a rook can ward the named target',()=>{
  const s=position({27:'bp',42:'wb',48:'wr'},27,42);
  const alarm=move(s,27,35);
  assert.equal(alarm.alarm,35);
  const ignored=move(alarm,48,40);
  assert.equal(strike(ignored)?.kind,'ambush');
  assert.equal(play(ignored,strike(ignored)).ending.winner,'b');
  const escape=move(alarm,42,60);
  assert.equal(strike(escape),undefined);
  const defend=position({35:'bp',42:'wb',49:'wr'},35,42,'w');
  defend.alarm=35;
  assert.equal(strike(move(defend,49,41)),undefined);
  const reply=choose(alarm);
  assert.equal(strike(play(alarm,reply)),undefined);
});
test('ordinary capture retires the target without assigning another',()=>{
  const s=position({10:'br',42:'wb',9:'bp'},9,42);
  const next=move(s,10,42);
  assert.equal(next.ending,null);
  assert.equal(next.target,null);
  assert.equal(next.card,42);
});
test('inspection disarms the trap while a blind capture costs the capturer',()=>{
  const s=position({35:'bp',43:'wr',50:'wn'},35,50,'w');
  assert.equal(move(s,43,35).board[35],null);
  const known=inspect(s,43,35);
  assert.equal(known.inspection,'spy');
  assert.equal(move(known,43,35).board[35],'wr');
});
