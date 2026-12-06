import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {bindPieceStyle,pieceArt} from '../public/games/chess/styles.mjs';

test('available styles resolve to distinct existing board art for each army and role',()=>{
  for(const army of ['classical','medieval','mongol','chinese','shogun']){
    for(const side of army==='chinese'?['w']:['w','b']){
      const states=[...Array.from('kqrbnp',type=>[type,{}])];
      if(!['shogun','classical'].includes(army)) states.push(['r',{ready:true}],['b',{archer:true}],['p',{wall:true}]);
      for(const [type,state] of states){
        const reserved=['classical','shogun'].includes(army);
        if(reserved) assert.equal(pieceArt('modern',army,side+type,state),null);
        const styles=reserved?['classic','illustrated']:['classic','illustrated','modern'];
        const images=styles.map(style=>pieceArt(style,army,side+type,state));
        assert.equal(new Set(images).size,styles.length);
        for(const image of images) assert.ok(existsSync(new URL('../public/games/chess/'+image.split('?')[0],import.meta.url)),image);
      }
    }
  }
});

test('migrates preferences, saves per game, and works with storage unavailable',()=>{
  globalThis.Option=class {constructor(label,value){Object.assign(this,{label,value});}};
  const data=new Map([['mongols-chess.piece-style','illustrated']]);
  globalThis.localStorage={getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)};
  class Select extends EventTarget {options=[];add(option){this.options.push(option);}}
  const select=new Select();
  let draws=0;
  const style=bindPieceStyle(select,'mongols-chess','modern',()=>draws++,'modern');
  assert.equal(style.value,'modern');
  assert.deepEqual(select.options.map(o=>o.label),['Classic','Simple Illustrated','Detailed Illustrated']);
  select.value='classic';select.dispatchEvent(new Event('change'));
  assert.equal(draws,1);
  style.load('another-game');assert.equal(style.value,'modern');
  style.load('mongols-chess');assert.equal(style.value,'classic');
  data.set('shogun.piece-style.v2','modern');
  const ninja=new Select();
  assert.equal(bindPieceStyle(ninja,'shogun','illustrated',()=>{}).value,'illustrated');
  assert.equal(ninja.options.find(o=>o.value==='modern').disabled,true);
  delete globalThis.localStorage;
  style.load('offline');assert.equal(style.value,'modern');
});
