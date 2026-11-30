// 영상이나 손 관절 좌표 대신 결인·술법 이벤트만 대전 서버에 보냅니다.
const duel={mode:null,match:null,seat:0,room:'',token:'',command:0,chain:Promise.resolve(),poll:0,offset:0,event:0,round:0,incoming:[],log:[],pulse:0,ai:null,aiNext:0,level:'normal',starting:false,staleAt:0,lastUI:0};
duel.pauseReasons=new Set();duel.pausedAt=null;duel.pauseWall=0;
function duelNow(){return duel.mode==='ai'&&duel.pausedAt!==null?duel.pausedAt:Date.now()+duel.offset;}
function duelPause(reason){if(duel.mode!=='ai'||!duelLive()||duel.pauseReasons.has(reason))return;if(!duel.pauseReasons.size){duel.pausedAt=duelNow();duel.pauseWall=Date.now();duel.pausePerf=performance.now();}duel.pauseReasons.add(reason);duelRender();}
function duelResume(reason){if(!duel.pauseReasons.delete(reason)||duel.pauseReasons.size)return;duel.offset-=Date.now()-duel.pauseWall;const elapsed=performance.now()-duel.pausePerf;if(state.seq)state.lastSealAt+=elapsed;if(state.phase==='armed')state.readyAt+=elapsed;if(state.autoFlow.keys.length)state.autoFlow.at+=elapsed;state.last=0;duel.pausedAt=null;duelRender();}
function duelResetClock(){duel.offset=0;duel.pausedAt=null;duel.pauseWall=0;duel.pauseReasons.clear();}
function duelLive(){return !!duel.mode&&['active','countdown'].includes(duel.match?.phase);}
function duelSkill(id){return SKILLS.find(s=>s.id===id)||SKILLS[0];}
function duelCanCast(){return !duel.mode||!duel.pauseReasons.size&&!!duel.match&&!BattleCore.check(duel.match,duel.seat,SKILLS[state.skill].id,duelNow())&&!(duel.mode==='online'&&Date.now()-duel.staleAt>4000);}
function duelMessage(text){duel.log.unshift(text);duel.log=duel.log.slice(0,4);$('duel-log').textContent=duel.log.join('  ·  ');}
function duelIngest(data){
 if(data.room===duel.room&&data.revision<=duel.revision)return;duel.revision=data.revision||0;
 const old=duel.match?.phase;duel.offset=data.serverTime-Date.now();duel.staleAt=Date.now();duel.match=data.match;duel.seat=data.seat;duel.room=data.room||duel.room;duel.joined=data.joined||[true,true];duel.rematch=data.rematch||[false,false];
 if(duel.match.startAt!==duel.round){duel.round=duel.match.startAt;duel.event=0;duel.incoming=[];}
 duelEvents();if(old!==duel.match.phase&&['countdown','active'].includes(duel.match.phase)){resetSequence();duelSelected(state.skill);}duelRender();
}
function duelEvents(){if(!duel.match)return;for(const e of duel.match.events){if(e.id<=duel.event)continue;duel.event=e.id;
 if(e.type==='cast'){const skill=duelSkill(e.skill);duelMessage((e.seat===duel.seat?'나: ':'상대: ')+skill.name);if(e.seat!==duel.seat&&BattleCore.defs[e.skill].damage){duel.incoming.push({...e,end:e.at+(e.flight||BattleCore.defs[e.skill].flight)});duel.incoming=duel.incoming.slice(-5);}}
 if(e.type==='clone-roll')duelMessage((e.seat===duel.seat?'내':'상대')+' 그림자분신: '+(e.hit?'본체 피격 · 1/3':'분신에 명중 · 회피'));
 if(e.type==='evade')duelMessage((e.seat===duel.seat?'내':'상대')+' 분신이 공격을 피했습니다.');
 if(e.type==='hit'){if(e.seat===duel.seat&&e.damage>0)duel.pulse=1;duelMessage((e.seat===duel.seat?'나':'상대')+` 피해 ${e.damage}`+(e.absorbed?` · 방어 ${e.absorbed}`:''));}
 }
}
async function duelFetch(path,payload){const response=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(7000)});if(!response.headers.get('Content-Type')?.includes('application/json'))throw Error('최신 실행하기.cmd로 대전 서버를 시작한 주소에서 열어주세요.');const data=await response.json();if(data.match&&duel.mode==='online'&&(!payload.token||payload.token===duel.token))duelIngest(data);if(!response.ok)throw Error(data.error||'대전 서버 응답 오류');return data;}
function duelCommand(command,extra={}){if(duel.mode!=='online'||!duel.token)return Promise.resolve();const token=duel.token,room=duel.room,seq=++duel.command;
 const task=duel.chain.catch(()=>{}).then(()=>{if(duel.token!==token)return;return duelFetch('/api/rooms/'+room,{token,command,seq,...extra});});
 duel.chain=task.catch(e=>{if(duel.token===token){duelMessage(e.message);if(command==='cast')resetSequence();}});return task;
}
function duelSelected(index){if(!duel.mode||!duel.match)return;const id=SKILLS[index].id;if(duel.mode==='online')duelCommand('select',{skill:id}).catch(()=>{});else BattleCore.select(duel.match,duel.seat,id,duelNow());}
function duelSeal(key){if(!duel.mode||duel.match?.phase!=='active')return;if(duel.mode==='online')duelCommand('seal',{key}).catch(()=>{});else BattleCore.seal(duel.match,duel.seat,key,duelNow());}
function duelCast(id){if(!duel.mode)return true;if(!duelCanCast())return false;
 if(duel.mode==='online'){const result=BattleCore.cast(duel.match,duel.seat,id,duelNow());if(!result.ok)return false;duelCommand('cast',{skill:id}).catch(()=>{});return true;}
 const result=BattleCore.castWithSeals(duel.match,duel.seat,id,duelNow());if(!result.ok){duelMessage(result.error);return false;}duelEvents();return true;
}
function duelLeave(){
 if(duel.mode==='online'&&duel.token){const body=JSON.stringify({token:duel.token,command:'leave',seq:++duel.command});fetch('/api/rooms/'+duel.room,{method:'POST',headers:{'Content-Type':'application/json'},body,keepalive:true}).catch(()=>{});}
 clearTimeout(duel.poll);$('duel-copy-invite').textContent='초대 링크 복사';$('duel-invite-url').hidden=true;duelResetClock();Object.assign(duel,{mode:null,match:null,token:'',room:'',incoming:[],ai:null,log:[],event:0,offset:0,command:0,revision:0,chain:Promise.resolve()});$('duel-hud').hidden=true;document.body.classList.remove('duel-active');
}
async function duelStart(mode,action){
 if(duel.starting||state.active)return;duel.starting=true;$('duel-home-status').textContent='대전 화면을 준비합니다.';
 try{
  if(mode==='online'&&!/^https?:$/.test(location.protocol))throw Error('온라인은 실행하기.cmd로 서버를 켠 뒤 http://127.0.0.1:8768 에서 열어주세요.');
  const code=roomCodeFrom($('duel-room-input').value);if(mode==='online'&&action==='join'&&!/^[A-Z2-9]{6}$/.test(code))throw Error('참가할 방 코드 6자리를 입력하세요.');
  if($('duel-demo').checked)enter('demo');else{await startCamera();if(!state.cameraReady)throw Error('카메라를 시작하지 못했습니다. 메인 안내를 확인하세요.');}
  Object.assign(duel,{mode,seat:0,event:0,round:0,incoming:[],log:[],offset:0,command:0,level:$('duel-difficulty').value||'normal',ai:null,aiNext:0});
  if(mode==='ai'){duel.match=BattleCore.create(Date.now());duel.joined=[true,true];duel.match.players[1].ready=true;duel.staleAt=Date.now();}
  else{const data=await duelFetch('/api/rooms',{action,code});duel.token=data.token;duelIngest(data);duelPoll();}
  document.body.classList.add('duel-active');$('duel-hud').hidden=false;$('duel-home-status').textContent='';$('mode-label').textContent=mode==='ai'?'COMPUTER DUEL':'ONLINE DUEL';$('mode-hint').textContent=state.source==='demo'?'버튼 체험 대전 · 실제 손 인식이 아닙니다.':'내 손으로 결인하고 상대에게 술법을 날리세요.';duelSelected(state.skill);duelMessage(state.source==='demo'?'버튼 체험 대전 · 실제 손 인식이 아닙니다.':'필요한 인을 등록하고 준비 완료를 누르세요.');duelRender();resize();if(mode==='ai')duelReady();
 }catch(e){if(state.active)stop();$('duel-home-status').textContent=e.message||'대전을 준비하지 못했습니다.';}
 finally{duel.starting=false;}
}
async function duelPoll(){const token=duel.token;if(!token||duel.mode!=='online')return;try{await duelFetch('/api/rooms/'+duel.room,{token,command:'state'});}catch(e){if(duel.token===token){duelMessage('서버 연결 확인 중 · '+e.message);if(Date.now()-duel.staleAt>15000){duelMessage('서버 연결이 끊겼습니다. 정지 후 방에 다시 접속하세요.');return;}}}if(duel.token===token)duel.poll=setTimeout(duelPoll,350);}
function needsDuelSetup(){return state.source==='camera'&&(state.setupMode||!$('auto-skill').checked&&missingSeals().length>0);}
function duelReady(){if(!duel.match||duel.match.phase!=='waiting'||state.capture||needsDuelSetup())return;
 resetSequence();if(duel.mode==='online')duelCommand('ready').catch(()=>{});else{duelResetClock();duel.match.players[0].ready=true;BattleCore.start(duel.match,duelNow());duel.ai=null;duel.aiNext=duel.match.startAt+(AI_PACE[duel.level]||AI_PACE.normal).opening;duelSelected(state.skill);}duelRender();
}
function duelRematch(){if(duel.match?.phase!=='ended')return;if(duel.mode==='online')duelCommand('rematch').catch(()=>{});else{duelResetClock();duel.match=BattleCore.create(duelNow());duel.match.players.forEach(p=>p.ready=true);BattleCore.start(duel.match,duelNow());duel.event=0;duel.ai=null;duel.aiNext=duel.match.startAt+(AI_PACE[duel.level]||AI_PACE.normal).opening;duel.incoming=[];resetSequence();duelSelected(state.skill);}duelRender();}
const AI_PACE={easy:{opening:15000,seal:3500,gap:12000,charge:6000,flight:6000,defense:.1},normal:{opening:10000,seal:2800,gap:8000,charge:4500,flight:4000,defense:.2},hard:{opening:7000,seal:1800,gap:5000,charge:3200,flight:2500,defense:.35}};
function showAIPace(){const p=AI_PACE[$('duel-difficulty').value]||AI_PACE.normal;$('ai-pace-help').textContent=`처음 ${p.opening/1000}초는 내 결인 준비 시간 · 컴퓨터는 공격 후 ${p.gap/1000}초 휴식. 재등록할 때는 컴퓨터 대전이 잠시 멈춥니다.`;}
$('duel-difficulty').addEventListener('change',showAIPace);showAIPace();
function duelAI(now){
 if(duel.match.phase!=='active'||duel.pauseReasons.size)return;const p=duel.match.players[1],pace=AI_PACE[duel.level]||AI_PACE.normal,step=pace.seal;
 if(p.stunUntil>now){if(duel.ai)duel.ai.next=now+step;return;}
 if(!duel.ai){if(now<duel.aiNext)return;const danger=duel.match.queue.some(h=>h.seat===0&&h.at-now<1800),defense=['clone','wall','waterclone'],offense=['orb','orb','lightning','fire','water','phoenix','wind','shadow','summon','dragonfire','waterbullet','earthdragon','gian','shark'],pool=danger&&Math.random()<pace.defense?defense:offense,choices=pool.filter(id=>!BattleCore.check(duel.match,1,id,now));if(!choices.length){duel.aiNext=now+700;return;}const id=choices[Math.floor(Math.random()*choices.length)];BattleCore.select(duel.match,1,id,now);duel.ai={id,next:now+(id==='orb'?pace.charge:step)};}
 const plan=duel.ai;if(now<plan.next)return;const sequence=BattleCore.sequences[plan.id];if(p.seal<sequence.length){BattleCore.seal(duel.match,1,sequence[p.seal],now);plan.next=now+step;return;}
 const result=BattleCore.castWithSeals(duel.match,1,plan.id,now);duel.ai=null;duel.aiNext=now+pace.gap;if(result.ok){for(const hit of duel.match.queue)if(hit.id===result.id)hit.at+=pace.flight;const event=duel.match.events.find(e=>e.type==='cast'&&e.attack===result.id);if(event&&BattleCore.defs[plan.id].damage)event.flight=BattleCore.defs[plan.id].flight+pace.flight;duelEvents();}
}
function duelTick(dt){if(!duel.mode||!duel.match)return;if(duel.mode==='ai'&&duel.pauseReasons.size){duelRender();return;}const now=duelNow();if(duel.mode==='ai'){const previous=duel.match.phase;BattleCore.advance(duel.match,now);if(previous!==duel.match.phase&&duel.match.phase==='active'){resetSequence();duelSelected(state.skill);}duelAI(now);duelEvents();}
 duel.pulse=Math.max(0,duel.pulse-dt*2);if(performance.now()-duel.lastUI>100){duelRender();duel.lastUI=performance.now();}
}
function duelRender(){
 $('duel-hud').hidden=!duel.mode;if(!duel.mode||!duel.match)return;const m=duel.match,now=duelNow(),me=m.players[duel.seat],op=m.players[1-duel.seat],def=BattleCore.defs[SKILLS[state.skill].id];
 for(const [prefix,p]of [['me',me],['op',op]]){$('duel-'+prefix+'-hp').textContent=Math.ceil(p.hp);$('duel-'+prefix+'-bar').style.width=p.hp+'%';$('duel-'+prefix+'-chakra').textContent=Math.floor(p.chakra);$('duel-'+prefix+'-effects').textContent=[p.shieldUntil>now&&p.shield?'방벽 '+p.shield:'',p.clonesUntil>now?'분신 · 피격 1/3':'',p.evadeUntil>now&&p.evade?'회피 '+p.evade:'',p.stunUntil>now?'그림자 속박':''].filter(Boolean).join(' · ');}
 $('duel-op-name').textContent=duel.mode==='ai'?'컴퓨터 · '+({easy:'쉬움',normal:'보통',hard:'어려움'}[duel.level]):'상대 닌자';
 $('duel-room-code').textContent=duel.mode==='online'?'방 코드 '+duel.room:'COMPUTER DUEL';
 $('duel-time').textContent=m.phase==='countdown'?Math.max(1,Math.ceil((m.startAt-now)/1000)):m.phase==='active'?Math.max(0,Math.ceil((m.endAt-now)/1000))+'초':m.phase==='ended'?m.winner===null?'무승부':m.winner===duel.seat?'승리':'패배':'대기실';
 $('duel-copy-invite').hidden=duel.mode!=='online'||!duel.room;if(duel.mode!=='online')$('duel-invite-url').hidden=true;
 $('duel-pause').hidden=duel.mode!=='ai'||!duelLive();$('duel-pause').textContent=duel.pauseReasons.has('manual')?'대결 계속하기':'잠깐 쉬기';
 $('duel-ready').hidden=m.phase!=='waiting';$('duel-ready').disabled=!!state.capture||needsDuelSetup()||me.ready;$('duel-ready').textContent=me.ready?'상대 준비 기다리는 중':'준비 완료 · 대결 시작';
 $('duel-rematch').hidden=m.phase!=='ended';$('duel-rematch').disabled=duel.mode==='online'&&(!duel.joined?.[1-duel.seat]||duel.rematch?.[duel.seat]);
 $('duel-op-progress').textContent=duel.joined?.[1-duel.seat]?`${duelSkill(op.skill).name} · 결인 ${op.seal}/${BattleCore.sequences[op.skill].length||'충전'}`:'친구에게 방 코드를 알려주세요.';
 const incoming=m.queue.filter(h=>h.seat!==duel.seat).sort((a,b)=>a.at-b.at)[0];$('duel-warning').textContent=duel.mode==='ai'&&duel.pauseReasons.size?'컴퓨터 대전 일시정지 · 준비되면 다시 이어집니다.':m.phase==='active'&&duel.mode==='ai'?(incoming?`${duelSkill(incoming.skill).name} 접근 중 · 약 ${Math.max(.1,(incoming.at-now)/1000).toFixed(1)}초 후 도착`:duel.ai?`컴퓨터가 ${duelSkill(duel.ai.id).name} 준비 중 · 방어할 시간을 확보하세요.`:`결인 준비 시간 · 컴퓨터는 ${Math.max(0,Math.ceil((duel.aiNext-now)/1000))}초 뒤 다음 술법을 준비합니다.`):'';
 const wait=Math.max(0,(me.cooldowns[SKILLS[state.skill].id]||0)-now);$('duel-skill-cost').textContent=`차크라 ${def.cost} · ${def.damage?'피해 '+def.damage*(def.hits||1):def.clones?'피격 확률 1/3':def.shield?'방벽 '+def.shield:'회피 1회'} · 재사용 ${def.cooldown/1000}초`+(wait?` · 남은 ${Math.ceil(wait/1000)}초`:'');
 $('duel-state').textContent=m.phase==='ended'?(m.reason==='disconnect'||m.reason==='leave'?'상대 연결 종료':m.reason==='time'?'시간 종료 · 남은 체력으로 판정':'체력 소진'):m.phase==='countdown'?'곧 시작합니다. 첫 인을 준비하세요.':m.phase==='active'?me.stunUntil>now?'그림자 속박 중':duel.mode==='online'&&Date.now()-duel.staleAt>4000?'연결 지연 · 발동 대기':'인을 맺고 상대에게 술법을 날리세요.':'대결 전에 사용할 인을 등록하세요. 나선환은 등록 없이 사용합니다.';
}
function duelDraw(){if(!duel.mode||!duel.match)return;const now=duelNow(),h=state.h,w=state.w;ctx.save();
 const me=duel.match.players[duel.seat];if(me.clonesUntil>now&&!(state.phase==='firing'&&SKILLS[state.skill].id==='clone')){ninjaSilhouette(w*.23,h*.49,h*.18,h*.31,.25);ninjaSilhouette(w*.77,h*.49,h*.18,h*.31,.25);}if(me.shieldUntil>now&&me.shield>0){ctx.globalAlpha=.5;ctx.strokeStyle='#e9c08d';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(w*.5,h*.83,w*.36,h*.11,0,Math.PI,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}
 for(const a of duel.incoming){const age=now-a.at,life=a.end-a.at;if(age<0||age>life+350)continue;const u=clamp(age/life),skill=duelSkill(a.skill),r=h*(.02+.36*u*u),x=w*.5+Math.sin(u*4+a.attack)*w*.06,y=h*(.4+.17*u);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=clamp((life+350-age)/350)*.8;const g=ctx.createRadialGradient(x,y,0,x,y,Math.max(1,r));g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.25,`rgba(${skill.rgb.join(',')},.8)`);g.addColorStop(1,`rgba(${skill.rgb.join(',')},0)`);ctx.fillStyle=g;circle(x,y,r);ctx.fill();ctx.strokeStyle=skill.color;ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(x,y,r*(.7+i*.18),r*(.3+i*.1),now/700+i,0,Math.PI*2);ctx.stroke();}}
 duel.incoming=duel.incoming.filter(a=>now<a.end+350);
 if(duel.pulse>0&&!gentle()){ctx.globalCompositeOperation='source-over';ctx.globalAlpha=duel.pulse*.35;ctx.fillStyle='#ec294d';ctx.fillRect(0,0,w,h);}
 if(duel.match.phase==='countdown'||duel.match.phase==='ended'){ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.92;ctx.fillStyle='#07131bd9';ctx.fillRect(0,h*.35,w,h*.25);ctx.fillStyle=duel.match.winner===duel.seat?'#a4f4d0':'#edf5fa';ctx.textAlign='center';ctx.font=`800 ${Math.max(26,h*.075)}px Segoe UI`;ctx.fillText($('duel-time').textContent,w*.5,h*.49);}
 ctx.restore();
}
$('duel-ai').addEventListener('click',()=>duelStart('ai'));$('duel-create').addEventListener('click',()=>duelStart('online','create'));$('duel-join').addEventListener('click',()=>duelStart('online','join'));$('duel-ready').addEventListener('click',duelReady);$('duel-rematch').addEventListener('click',duelRematch);$('duel-exit').addEventListener('click',()=>stop());
window.addEventListener('pagehide',duelLeave);
document.addEventListener('visibilitychange',()=>{if(document.hidden)duelPause('background');else duelResume('background');});
$('duel-pause').addEventListener('click',()=>{if(duel.pauseReasons.has('manual'))duelResume('manual');else duelPause('manual');});
$('reset-sequence').addEventListener('click',()=>duelSelected(state.skill));window.addEventListener('keydown',e=>{if(state.active&&e.code==='Backspace'&&!e.target.matches('input,select,textarea'))duelSelected(state.skill);});
