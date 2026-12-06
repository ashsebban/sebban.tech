import {initial,moves,apply,chooseMove,checkThreats,key as chessKey,outcome,wallSquares} from '../mongols-chess/engine.mjs?v=50';
export {opposite,square} from '../mongols-chess/engine.mjs?v=50';

const rules={mobileCastles:true,royalCheck:true,castling:true,territoryWalls:true,infantryBreach:true,kingBreachesWalls:true,sides:{b:{pawnWalls:false}},horseArchery:false,bishopArchery:false};
const home=initial(rules).board;
const names={k:'King',q:'Queen',r:'Rook',b:'Bishop',n:'Knight',p:'Pawn'};
export const cards=Object.fromEntries(home.flatMap((piece,i)=>{
  if(piece?.[0]!=='w')return [];
  const role=piece[1];
  const origin=String.fromCharCode(97+i%8)+(8-(i>>3));
  return [[i,names[role]+('kq'.includes(role)?'':' from '+origin)]];
}));
export function start(spy=8+Math.floor(Math.random()*8),card=48+Math.floor(Math.random()*16)){
  return {...initial(rules),spy,card,target:card,inspection:null,known:null,alarm:null,ending:null};
}
export const checks=s=>checkThreats(s,rules);
export const key=s=>[chessKey({...s,reserves:{}}),s.spy,s.target,s.inspection,s.known,s.alarm].join('|');
function inReach(from,to){
  const dx=Math.abs(from%8-to%8),dy=Math.abs((from>>3)-(to>>3));
  return Math.max(dx,dy)===1 || dx*dy===2;
}
function adjacent(a,b){
  return Math.max(Math.abs(a%8-b%8),Math.abs((a>>3)-(b>>3)))===1;
}
export function castleLighting(s){
  const walls=wallSquares(s.board,rules);
  const lit=new Set(Array.from({length:16},(_,i)=>48+i));
  for(const wall of walls){
    for(let i=wall;i<64;i+=8)lit.add(i);
  }
  s.board.forEach((piece,rook)=>{
    if(piece!=='wr')return;
    lit.add(rook);
    for(let i=0;i<64;i++)if(adjacent(rook,i))lit.add(i);
  });
  return {walls,lit};
}
export function warded(s,to){
  return s.board[to]?.[0]==='w'&&s.board.some((piece,i)=>piece==='wr'&&adjacent(i,to));
}
function threatens(s,from){
  if(from===null || from<32 || s.target===null || warded(s,s.target))return false;
  if(from===s.spy)return inReach(from,s.target);
  return s.spy===null && s.board[from]==='bb' && adjacent(from,s.target);
}
export function legalMoves(s,from=null){
  if(s.ending)return [];
  const options=moves(s,rules,from);
  if(s.turn!=='b')return options;
  const {lit}=castleLighting(s);
  function add(origin,to,kind){
    const move={kind,from:origin,to,capture:s.board[to],captureAt:null};
    if(!checks({...apply(s,move),turn:'b'}).length)options.push(move);
  }
  s.board.forEach((piece,i)=>{
    if(piece?.[0]!=='b'||(from!==null&&from!==i))return;
    const x=i%8,y=i>>3;
    if(piece==='bp'&&!lit.has(i)){
      for(const dx of [-1,1]){
        if(x+dx<0||x+dx>=8)continue;
        for(const dy of [0,1]){
          const to=i+dx+dy*8;
          if(to<56&&!lit.has(to)&&!s.board[to])add(i,to,'slip');
        }
      }
    }
    if(piece==='bn'){
      for(const dx of [-1,1]){
        if(x+dx>=0&&x+dx<8&&!s.board[i+dx])add(i,i+dx,'sidestep');
      }
    }
    if(piece==='br'){
      for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){
        const tx=x+2*dx,ty=y+2*dy,step=dy*8+dx;
        if(tx>=0&&tx<8&&ty>=0&&ty<8&&s.board[i+step]==='bp'&&!s.board[i+2*step])add(i,i+2*step,'vault');
      }
    }
    if(s.alarm!==i || !threatens(s,i))return;
    if(i===s.spy&&i>=32&&inReach(i,s.target))add(i,s.target,'ambush');
    if(s.spy===null&&piece==='bb'&&i>=32&&adjacent(i,s.target))add(i,s.target,'bishopStrike');
  });
  return options;
}
export function inspections(s,from){
  if(s.turn!=='w'||s.inspection!==null||s.spy===null||s.ending)return [];
  if(s.board[from]==='wr')return s.board.flatMap((piece,i)=>piece==='bp'&&i%8===from%8?[i]:[]);
  if(s.board[from]!=='wb')return [];
  const targets=[];
  for(const [dx,dy] of [[1,1],[1,-1],[-1,1],[-1,-1]]){
    for(let x=from%8+dx,y=(from>>3)+dy;x>=0&&x<8&&y>=0&&y<8;x+=dx,y+=dy){
      const i=y*8+x;
      if(!s.board[i])continue;
      if(s.board[i]==='bp')targets.push(i);
      break;
    }
  }
  return targets;
}
export function inspect(s,from,to){
  if(!inspections(s,from).includes(to))return s;
  return {...s,inspection:to===s.spy?'spy':'ordinary',known:to};
}
export function play(s,m){
  const next={...s,...apply(s,m)};
  const taken=m.captureAt??m.to;
  const trap=s.turn==='w' && s.spy!==null && taken===s.spy && m.capture==='bp';
  if(m.kind==='bishopStrike')next.ending={winner:'b',reason:'The Shinobi bishop finished the mission against the '+cards[s.card]+'.'};
  if(m.kind==='ambush')next.ending={winner:'b',reason:'Ambush! The spy took the '+cards[s.card]+'.'};
  if(trap){
    const disarmed=s.inspection==='spy' && s.known===s.spy;
    if(!disarmed)next.board[m.to]=null;
    next.spy=null;
    next.known=null;
    if(!disarmed && (s.board[m.from]==='wk'||m.from===s.target))next.ending={winner:'b',reason:'The capture trap claimed the '+(s.board[m.from]==='wk'?'King':cards[s.card])+'.'};
  }
  if(s.target===m.from)next.target=m.to;
  if(m.kind==='castle'&&s.target===m.rookFrom)next.target=m.rookTo;
  if(s.turn==='b'&&m.capture&&taken===s.target&&!next.ending){
    next.target=null;
  }
  if(s.spy===m.from)next.spy=m.promotion?null:m.to;
  if(s.known===m.from)next.known=m.promotion?null:m.to;
  if(s.turn==='w'&&m.capture&&taken===s.known)next.known=null;
  if(s.turn==='b')next.alarm=threatens(next,m.to)?m.to:null;
  else if(s.alarm!==null && (next.board[s.alarm]?.[0]!=='b' || !threatens(next,s.alarm)))next.alarm=null;
  return next;
}
export function result(s,reps=1){
  if(s.ending)return s.ending;
  // A legal capture can uncover a line against White when its capturing piece vanishes.
  if(s.turn==='b'&&checks({...s,turn:'w'}).length)return {winner:'b',reason:'The capture trap exposed the Shogun to capture.'};
  if(s.quiet>=100)return {winner:null,reason:'Fifty moves without a capture or pawn move.'};
  const pieces=s.board.filter(Boolean);
  if(pieces.length===2 || (!pieces.includes('bb')&&s.spy===null&&pieces.length===3&&pieces.some(p=>'bn'.includes(p[1]))))return {winner:null,reason:'Insufficient material.'};
  return outcome({...s,quiet:0},rules,reps,legalMoves(s));
}
export function choose(s){
  const options=legalMoves(s);
  const strike=options.find(m=>m.kind==='ambush'||m.kind==='bishopStrike');
  if(strike)return strike;
  const recommended=chooseMove(s,{rules,depth:3,budget:1800});
  const value={k:15,q:9,r:5,b:3,n:3,p:1};
  let best=null,high=-Infinity;
  for(const m of options){
    let score=Math.random()*.35+(m.capture?value[m.capture[1]]:0);
    if(m.from===recommended?.from&&m.to===recommended.to&&m.promotion===recommended.promotion)score+=3;
    if(m.kind==='slip'&&m.from===s.spy&&s.target!==null){
      const distance=i=>Math.abs(i%8-s.target%8)+Math.abs((i>>3)-(s.target>>3));
      score+=.8*(distance(m.from)-distance(m.to));
    }
    if(s.turn==='b'&&m.from===s.spy&&s.target!==null){
      score+=.6+(m.to>=32&&inReach(m.to,s.target)?4:0);
      const reply=apply(s,m);
      if(moves(reply,rules).some(r=>(r.captureAt??r.to)===m.to&&r.capture==='bp'))score-=6;
    }
    if(s.turn==='b'&&s.spy===null&&s.board[m.from]==='bb'&&s.target!==null&&adjacent(m.to,s.target))score+=2;
    if(m.kind==='vault'&&m.to>m.from)score+=1.2;
    if(s.turn==='w'&&s.inspection==='spy'&&s.known!==null){
      if((m.captureAt??m.to)===s.known)score+=5-2*value[s.board[m.from][1]];
      if(s.known>=32&&inReach(s.known,m.to)&&'kqb'.includes(s.board[m.from][1]))score-=4;
    }
    if(s.turn==='w' && s.alarm!==null){
      const reply=play(s,m);
      if(reply.board[s.alarm]?.[0]==='b' && threatens(reply,s.alarm))score-=100;
    }
    if(s.turn==='b' && m.capture && (m.captureAt??m.to)===s.target)score-=4;
    if(score>high){best=m;high=score;}
  }
  return best;
}
