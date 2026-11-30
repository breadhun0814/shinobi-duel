const assert=require('node:assert/strict'),Core=require('../battle-core.cjs');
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
console.log('PASS: local battle balance, ordered seals, all five new attacks, one-third clone hit, shields, cooldowns, win and draw.');
