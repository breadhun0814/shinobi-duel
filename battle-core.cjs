const BattleCore=(()=>{
 const defs={
  orb:{damage:5,cost:18,cooldown:10000,flight:900},
  lightning:{damage:20,cost:25,cooldown:5500,flight:700},
  fire:{damage:28,cost:32,cooldown:8000,flight:1100},
  clone:{damage:0,cost:30,cooldown:14000,clones:6000},
  summon:{damage:7,cost:28,cooldown:12000,flight:1000,hits:3,interval:650},
  water:{damage:21,cost:25,cooldown:6500,flight:900},
  illusion:{damage:0,cost:18,cooldown:10000,evade:1,duration:4000},
  phoenix:{damage:6,cost:35,cooldown:8500,flight:900,hits:5,interval:180},
  wind:{damage:20,cost:26,cooldown:6500,flight:850},
  wall:{damage:0,cost:25,cooldown:11000,shield:28,duration:6000},
  waterclone:{damage:0,cost:22,cooldown:10000,evade:1,duration:5000},
  shadow:{damage:3,cost:26,cooldown:11000,flight:750,stun:1300},
  dragonfire:{damage:24,cost:30,cooldown:8500,flight:1100},
  waterbullet:{damage:18,cost:24,cooldown:6500,flight:900},
  earthdragon:{damage:7,cost:30,cooldown:10000,flight:1200,hits:3,interval:300},
  gian:{damage:18,cost:24,cooldown:7000,flight:900},
  shark:{damage:32,cost:42,cooldown:14000,flight:1400}
 };
 const sequences={orb:[],lightning:['ox','hare','monkey'],fire:['snake','ram','monkey','boar','horse','tiger'],clone:['clone'],summon:['boar','dog','bird','monkey','ram'],water:['dragon','tiger','hare'],illusion:['ram','snake','tiger'],phoenix:['rat','tiger','dog','ox','hare','tiger'],wind:['tiger','ox','dog','hare','snake'],wall:['tiger','hare','boar','dog'],waterclone:['tiger'],shadow:['rat']};
 Object.assign(sequences,{dragonfire:['snake','dragon','hare','tiger'],waterbullet:['tiger','ox','tiger','rat'],earthdragon:['ram','horse','dragon'],gian:['snake'],shark:['tiger','ox','dragon','hare','dog','bird','rat','clone','dragon','ram']});
 const player=()=>({hp:100,chakra:100,shield:0,shieldUntil:0,clonesUntil:0,evade:0,evadeUntil:0,stunUntil:0,busyUntil:0,cooldowns:{},skill:'orb',seal:0,sealAt:0,selectedAt:0,ready:false});
 function create(now=0){return {phase:'waiting',players:[player(),player()],startAt:0,endAt:0,last:now,winner:null,reason:'',queue:[],attacks:{},serial:0,events:[],eventId:0};}
 function event(m,type,data,now){m.events.push({id:++m.eventId,type,at:now,...data});if(m.events.length>40)m.events.splice(0,m.events.length-40);}
 function start(m,now){m.phase='countdown';m.startAt=now+3000;m.endAt=m.startAt+120000;m.last=now;m.winner=null;m.reason='';event(m,'start',{},now);}
 function finish(m,winner,reason,now){if(m.phase==='ended')return;m.phase='ended';m.winner=winner;m.reason=reason;m.queue=[];event(m,'end',{winner,reason},now);}
 function advance(m,now,rng=Math.random){
  if(!Number.isFinite(now)||now<m.last)return;
  if(m.phase==='countdown'&&now>=m.startAt)m.phase='active';
  if(m.phase==='active'){
   const from=Math.max(m.last,m.startAt),to=Math.min(now,m.endAt),regen=Math.max(0,to-from)/1000*7;for(const p of m.players)p.chakra=Math.min(100,p.chakra+regen);
   m.queue.sort((a,b)=>a.at-b.at||a.id-b.id);
   while(m.queue.length&&m.queue[0].at<=Math.min(now,m.endAt)&&m.phase==='active'){
    const hit=m.queue.shift(),p=m.players[1-hit.seat],at=hit.at,attack=m.attacks[hit.id],d=defs[hit.skill];
    if(!attack.decided){attack.decided=true;attack.miss=false;
     if(p.clonesUntil>at){attack.miss=rng()>=1/3;event(m,'clone-roll',{seat:1-hit.seat,attack:hit.id,hit:!attack.miss},at);}
     if(!attack.miss&&p.evadeUntil>at&&p.evade>0){p.evade--;attack.miss=true;event(m,'evade',{seat:1-hit.seat,attack:hit.id},at);}
    }
    if(!attack.miss){if(p.shieldUntil<=at)p.shield=0;const absorbed=Math.min(p.shield,d.damage);p.shield-=absorbed;const damage=d.damage-absorbed;p.hp=Math.max(0,p.hp-damage);if(d.stun&&damage>0)p.stunUntil=Math.max(p.stunUntil,at+d.stun);event(m,'hit',{seat:1-hit.seat,from:hit.seat,skill:hit.skill,damage,absorbed},at);}
    attack.remaining--;if(!attack.remaining)delete m.attacks[hit.id];
    if(p.hp<=0)finish(m,hit.seat,'knockout',at);
   }
   if(m.phase==='active'&&now>=m.endAt){const [a,b]=m.players;finish(m,a.hp===b.hp?null:a.hp>b.hp?0:1,'time',now);}
  }
  m.last=now;
 }
 function check(m,seat,skill,now){const p=m.players[seat],d=Object.hasOwn(defs,skill)?defs[skill]:null;if(!p||!d)return '잘못된 술법';if(m.phase!=='active'||now>=m.endAt)return '대결 시작 후 사용할 수 있습니다.';if(p.hp<=0)return '대결이 끝났습니다.';if(p.stunUntil>now)return '그림자에 묶였습니다.';if(p.busyUntil>now)return '다음 술법을 준비 중입니다.';if((p.cooldowns[skill]||0)>now)return '재사용 대기 중입니다.';if(p.chakra<d.cost)return '차크라가 부족합니다.';return '';}
 function cast(m,seat,skill,now){const error=check(m,seat,skill,now);if(error)return {ok:false,error};const p=m.players[seat],d=defs[skill];p.chakra-=d.cost;p.cooldowns[skill]=now+d.cooldown;p.busyUntil=now+900;p.seal=0;p.sealAt=0;
  if(d.clones)p.clonesUntil=now+d.clones;
  if(d.shield){p.shield=d.shield;p.shieldUntil=now+d.duration;}
  if(d.evade){p.evade=d.evade;p.evadeUntil=now+d.duration;}
  const id=++m.serial;if(d.damage){const hits=d.hits||1;m.attacks[id]={remaining:hits,decided:false,miss:false};for(let i=0;i<hits;i++)m.queue.push({id,seat,skill,at:now+d.flight+i*(d.interval||0)});}
  event(m,'cast',{seat,skill,attack:id},now);return {ok:true,id};
 }
 function select(m,seat,skill,now){if(!Object.hasOwn(defs,skill))return false;const p=m.players[seat];p.skill=skill;p.seal=0;p.sealAt=0;p.selectedAt=now;return true;}
 function seal(m,seat,key,now){const p=m.players[seat],s=sequences[p.skill];if(m.phase!=='active'||!s)return false;if(p.seal&&now-p.sealAt>12000)p.seal=0;if(s[p.seal]!==key)return false;p.seal++;p.sealAt=now;return true;}
 function castWithSeals(m,seat,skill,now){const p=m.players[seat],s=sequences[skill];if(!s||p.skill!==skill)return {ok:false,error:'선택한 술법이 다릅니다.'};if(s.length&&(p.seal!==s.length||now-p.sealAt>10000))return {ok:false,error:'결인을 순서대로 완성하세요.'};if(!s.length&&now-p.selectedAt<1300)return {ok:false,error:'차크라를 더 모으세요.'};return cast(m,seat,skill,now);}
 return {defs,sequences,create,start,advance,check,cast,select,seal,castWithSeals,finish};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=BattleCore;
