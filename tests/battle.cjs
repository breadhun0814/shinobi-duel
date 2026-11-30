const assert=require('node:assert/strict'),Core=require('../battle-core.cjs'),{createGameServer}=require('../server.cjs');
function active(){const m=Core.create(0);Core.start(m,0);Core.advance(m,3000);return m;}
assert.equal(Core.defs.orb.damage,5);assert.equal(Core.defs.orb.cooldown,10000);
for(const id of ['dragonfire','waterbullet','earthdragon','gian','shark']){
 const m=active();assert.equal(Core.select(m,0,id,3000),true);assert.equal(Core.castWithSeals(m,0,id,3000).ok,false,id+' cannot skip seals');assert.equal(Core.seal(m,0,'wrong',3100),false);
 let at=3100;for(const key of Core.sequences[id]){at+=350;assert.equal(Core.seal(m,0,key,at),true);}assert.equal(Core.castWithSeals(m,0,id,at).ok,true);assert.equal(Core.castWithSeals(m,0,id,at+100).ok,false);
 const d=Core.defs[id];Core.advance(m,at+d.flight+(d.interval||0)*((d.hits||1)-1)+1);assert.equal(m.players[1].hp,100-d.damage*(d.hits||1),id+' server damage');
}
let m=active();assert.equal(Core.cast(m,0,'orb',3000).ok,true);Core.advance(m,3900);assert.equal(m.players[1].hp,95);assert.equal(Core.cast(m,0,'orb',12999).ok,false);Core.advance(m,13000);assert.equal(Core.cast(m,0,'orb',13000).ok,true);assert.equal(Core.cast(m,0,'toString',14000).ok,false);
for(const [roll,damage]of [[0,30],[.33332,30],[1/3,0],[.8,0]]){m=active();Core.cast(m,1,'clone',3000);Core.cast(m,0,'phoenix',3000);let rolls=0;Core.advance(m,6000,()=>{rolls++;return roll;});assert.equal(rolls,1,'One clone roll per whole Phoenix cast');assert.equal(m.players[1].hp,100-damage);assert.equal(m.events.filter(e=>e.type==='clone-roll').length,1);}
m=active();Core.cast(m,1,'wall',3000);Core.cast(m,0,'fire',3000);Core.advance(m,4100);assert.equal(m.players[1].hp,100);assert.equal(m.players[1].shield,0);
m=active();Core.cast(m,1,'waterclone',3000);Core.cast(m,0,'phoenix',3000);Core.advance(m,6000);assert.equal(m.players[1].hp,100);assert.equal(m.players[1].evade,0);
m=active();Core.cast(m,0,'shadow',3000);Core.advance(m,3750);assert.equal(m.players[1].hp,97);assert.match(Core.check(m,1,'orb',4000),/그림자/);assert.equal(Core.cast(m,1,'orb',5100).ok,true);
m=active();m.players[0].chakra=0;assert.equal(Core.cast(m,0,'orb',3000).ok,false);Core.advance(m,6000);assert.equal(m.players[0].chakra,21);assert.equal(Core.cast(m,0,'orb',6000).ok,true);
m=Core.create(0);Core.start(m,0);assert.equal(Core.cast(m,0,'orb',2999).ok,false);Core.advance(m,123000);assert.equal(m.phase,'ended');assert.equal(m.winner,null);
m=active();m.players[1].hp=5;Core.cast(m,0,'orb',3000);Core.advance(m,3900);assert.equal(m.phase,'ended');assert.equal(m.winner,0);assert.equal(Core.cast(m,1,'fire',3900).ok,false);
m=active();Core.select(m,0,'fire',3000);assert.equal(Core.castWithSeals(m,0,'fire',4000).ok,false);assert.equal(Core.seal(m,0,'tiger',3100),false);Core.sequences.fire.forEach((s,i)=>assert.equal(Core.seal(m,0,s,3300+i*300),true));assert.equal(Core.castWithSeals(m,0,'fire',5100).ok,true);
async function integration(){
 let clock=100000;const server=createGameServer({now:()=>clock,rng:()=>.8});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const request=async(path,body,headers={})=>{const r=await fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body)});return {status:r.status,data:await r.json()};};
 try{
  const a=(await request('/api/rooms',{action:'create'})).data;assert.match(a.room,/^[A-Z2-9]{6}$/);assert.equal(a.seat,0);assert.equal(a.match.phase,'waiting');
  const b=(await request('/api/rooms',{action:'join',code:a.room})).data;assert.equal(b.seat,1);assert.notEqual(a.token,b.token);assert.ok(!JSON.stringify(a.match).includes(a.token));assert.ok(!JSON.stringify(b).includes(a.token),'Other player token must not leak');
  assert.equal((await request('/api/rooms',{action:'join',code:a.room})).status,409);
  assert.equal((await request('/api/rooms/'+a.room,{token:'bad',command:'state'})).status,403);
  assert.equal((await request('/api/rooms',{action:'create'},{Origin:'https://other.invalid'})).status,403);
  let sa=0,sb=0;const cmd=(seat,command,extra={})=>request('/api/rooms/'+a.room,{token:seat===0?a.token:b.token,command,seq:seat===0?++sa:++sb,...extra});
  await cmd(0,'ready');const ready=await cmd(1,'ready');assert.equal(ready.data.match.phase,'countdown');clock+=3001;
  await cmd(0,'select',{skill:'orb'});clock+=1600;const cast=await cmd(0,'cast',{skill:'orb'});assert.equal(cast.status,200);clock+=901;
  const hit=await cmd(1,'state');assert.equal(hit.data.match.players[1].hp,95);assert.equal(hit.data.match.players[0].cooldowns.orb,104601+10000);
  const duplicate=await request('/api/rooms/'+a.room,{token:a.token,command:'cast',skill:'orb',seq:sa});assert.equal(duplicate.status,409);assert.equal(duplicate.data.match.players[1].hp,95);
  assert.equal((await cmd(0,'cast',{skill:'orb'})).status,409,'Server owns cooldown');
  await cmd(0,'select',{skill:'fire'});assert.equal((await cmd(0,'cast',{skill:'fire',damage:99999})).status,409,'Client cannot supply damage or skip seals');
  for(const key of Core.sequences.fire){clock+=300;assert.equal((await cmd(0,'seal',{key})).status,200);}assert.equal((await cmd(0,'cast',{skill:'fire'})).status,200);clock+=1200;assert.equal((await cmd(1,'state')).data.match.players[1].hp,67);
  clock+=16000;const disconnected=await cmd(0,'state');assert.equal(disconnected.data.match.phase,'ended');assert.equal(disconnected.data.match.reason,'disconnect');assert.equal(disconnected.data.match.winner,0);
  const consentA=await cmd(0,'rematch');assert.equal(consentA.data.match.phase,'ended');const consentB=await cmd(1,'rematch');assert.equal(consentB.data.match.phase,'countdown');assert.equal(consentB.data.match.players[0].hp,100);
  clock+=16*60000;assert.equal((await cmd(0,'state')).status,404,'Idle room expires');
  console.log('PASS: battle balance, one-third clone hit with one roll per multi-hit skill, shields/evasion/stun/chakra, win/draw, and real HTTP two-client room/auth/seals/cooldown/rematch/disconnect/expiry.');
 }finally{await new Promise(r=>server.close(r));}
}
integration().catch(e=>{console.error(e);process.exitCode=1;});
