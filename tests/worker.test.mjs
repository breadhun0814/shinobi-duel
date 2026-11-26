import test from 'node:test';import assert from 'node:assert/strict';import Core from '../battle-core.cjs';import {handleApi} from '../worker/api.mjs';import {localD1} from '../scripts/local-d1.mjs';
test('D1 rooms share state and serialize join/cast races',async()=>{
 const DB=localD1();let clock=100000;
 const call=async(path,body,origin='https://duel.test')=>{const response=await handleApi(new Request('https://duel.test'+path,{method:'POST',headers:{'Content-Type':'application/json','Origin':origin},body:JSON.stringify(body)}),{DB},Core,{now:()=>clock,rng:()=>.8});return {status:response.status,data:await response.json()};};
 try{
  const created=await call('/api/rooms',{action:'create'});assert.equal(created.status,200);const host=created.data,path='/api/rooms/'+host.room;
  const joins=await Promise.all([call('/api/rooms',{action:'join',code:host.room}),call('/api/rooms',{action:'join',code:host.room})]);assert.deepEqual(joins.map(r=>r.status).sort(),[200,409]);const guest=joins.find(r=>r.status===200).data;assert.notEqual(host.token,guest.token);assert.ok(!JSON.stringify(guest).includes(host.token));
  const third=await call('/api/rooms',{action:'join',code:host.room});assert.equal(third.status,409);assert.equal((await call(path,{token:'bad',command:'state'})).status,403);assert.equal((await call('/api/rooms',{action:'create'},'https://outside.test')).status,403);
  const seq=[0,0],tokens=[host.token,guest.token],cmd=(seat,command,extra={})=>call(path,{token:tokens[seat],seq:++seq[seat],command,...extra});
  await Promise.all([cmd(0,'ready'),cmd(1,'ready')]);let state=await cmd(0,'state');assert.equal(state.data.match.phase,'countdown');clock+=3001;await Promise.all([cmd(0,'select',{skill:'orb'}),cmd(1,'select',{skill:'orb'})]);clock+=1600;
  const casts=await Promise.all([cmd(0,'cast',{skill:'orb'}),cmd(1,'cast',{skill:'orb'})]);assert.deepEqual(casts.map(r=>r.status),[200,200]);clock+=901;state=await cmd(0,'state');assert.deepEqual(state.data.match.players.map(p=>p.hp),[95,95]);assert.equal(state.data.match.events.filter(e=>e.type==='cast').length,2,'Both racing attacks must survive');
  const duplicate=await call(path,{token:host.token,command:'cast',skill:'orb',seq:seq[0]});assert.equal(duplicate.status,409);assert.equal((await cmd(0,'cast',{skill:'orb'})).status,409);await cmd(0,'select',{skill:'fire'});assert.equal((await cmd(0,'cast',{skill:'fire',damage:100000})).status,409);
  for(const key of Core.sequences.fire){clock+=300;assert.equal((await cmd(0,'seal',{key})).status,200);}assert.equal((await cmd(0,'cast',{skill:'fire'})).status,200);clock+=1200;state=await cmd(1,'state');assert.equal(state.data.match.players[1].hp,67);assert.equal(state.data.match.players[0].hp,95);
  clock+=16000;state=await cmd(0,'state');assert.equal(state.data.match.reason,'disconnect');assert.equal(state.data.match.winner,0);await cmd(0,'rematch');state=await cmd(1,'rematch');assert.equal(state.data.match.phase,'countdown');assert.deepEqual(state.data.match.players.map(p=>p.hp),[100,100]);
  clock+=900001;assert.equal((await cmd(0,'state')).status,404);
 }finally{DB.close();}
});
test('missing database and oversized input return controlled errors',async()=>{const request=()=>new Request('https://duel.test/api/rooms',{method:'POST',body:JSON.stringify({action:'create'})});assert.equal((await handleApi(request(),{},Core)).status,503);const DB=localD1();try{const tooBig=new Request('https://duel.test/api/rooms',{method:'POST',body:'x'.repeat(9000)});assert.equal((await handleApi(tooBig,{DB},Core)).status,400);}finally{DB.close();}});
