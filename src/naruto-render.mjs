// 발동 조건은 렌더링과 별도로 검사합니다. 카메라 모드에서는 연습 버튼으로 인을 건너뛸 수 없습니다.
function canCast(now=performance.now()){
 if(!state.active||state.autoFlow.keys.length||!$('loading').hidden||state.capture||!duelCanCast()||state.source==='camera'&&state.setupMode)return false;const s=SKILLS[state.skill];
 if(s.seals.length){if(state.phase!=='armed'||state.seq!==s.seals.length)return false;}
 else if(state.phase!=='charge'||state.charge<.65)return false;
 if(state.source==='camera'){
  if(s.mouth)return faceFresh(now);
  if(s.id==='orb')return state.palmHeld&&now-state.handAt<250;
  if(['lightning','summon'].includes(s.id))return state.hands.length>0&&now-state.handAt<250;
 }
 return true;
}
function cast(){
 const now=performance.now();if(!canCast(now))return false;const s=SKILLS[state.skill];
 const origin=s.mouth?(state.source==='demo'?{x:state.w*.5,y:state.h*.3105,size:state.h*.08}:{...state.face.mouth,size:state.face.width*.32}):state.aim;
 if(!duelCast(s.id))return false;
 state.shot={...origin,targetX:state.w*.5,targetY:state.h*(['dragonfire','waterbullet','earthdragon','gian','shark'].includes(s.id)?.62:.46),power:1};state.phase='firing';state.phaseTime=0;state.totalShots++;state.charge=1;state.mouthTime=0;
 burst(origin.x,origin.y,s.mouth?25:45,450);state.flash=gentle()?0:.13;state.shake=gentle()?0:7;updateUI();return true;
}
function burst(x,y,count=130,speed=800){for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,v=speed*(.2+Math.random()*.8);state.particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:0,max:.45+Math.random()*.8,hot:i%4===0});}if(state.particles.length>MAX_PARTICLES)state.particles.splice(0,state.particles.length-MAX_PARTICLES);}
function duration(id){return ({dragonfire:2.8,waterbullet:2.5,earthdragon:3.2,gian:2.2,shark:3.1,phoenix:2.6,wind:2.5,wall:2.8,waterclone:3.1,shadow:3,fire:1.9,water:1.9,clone:2.5,illusion:2.5,summon:2.4})[id]||.85;}
function impact(){const s=state.shot;if(!s)return;const id=SKILLS[state.skill].id;if(['clone','illusion','summon','wall','waterclone','shadow'].includes(id))return;burst(s.targetX,s.targetY,fxLevel()===1?90:160,state.h*2);for(let i=0;i<4;i++)state.rings.push({x:s.targetX,y:s.targetY,r:s.size*.4,life:0,max:.7+i*.15,speed:600+i*350});state.flash=gentle()?0:.4;state.shake=gentle()?0:24;}
function drawMouthJutsu(id,s,elapsed,t){
 // 顔が消えた場合は最後の口の位置に炎を残しません。
 if(state.source==='camera'&&!faceFresh(performance.now()))return;
 const mouth=state.source==='demo'?{x:state.w*.5,y:state.h*.3105}:state.face.mouth;
 const size=state.source==='demo'?state.h*.08:state.face.width*.2,progress=clamp(elapsed/1.3),pulse=.9+.1*Math.sin(t*21);
 const end={x:mix(mouth.x,s.targetX,.6),y:mix(mouth.y,state.h*.65,.8)},radius=state.h*(id==='fire'?.28:.22)*Math.min(1,elapsed*3)*pulse;
 ctx.save();ctx.globalCompositeOperation='lighter';
 const g=ctx.createLinearGradient(mouth.x,mouth.y,end.x,end.y);g.addColorStop(0,id==='fire'?'rgba(255,240,180,.9)':'rgba(210,250,255,.8)');g.addColorStop(.45,rgba(.5));g.addColorStop(1,rgba(.02));ctx.fillStyle=g;
 ctx.beginPath();ctx.moveTo(mouth.x-size*.07,mouth.y);ctx.quadraticCurveTo(end.x-radius*.7,end.y-radius*.7,end.x-radius,end.y);ctx.quadraticCurveTo(end.x,end.y+radius*.8,end.x+radius,end.y);ctx.quadraticCurveTo(end.x+radius*.7,end.y-radius*.7,mouth.x+size*.07,mouth.y);ctx.closePath();ctx.fill();
 for(let i=0;i<(fxLevel()===1?18:36);i++){
  const u=(t*(id==='fire'?1.4:1.9)+i*.618)%1,a=i*2.399+t*.8,px=mix(mouth.x,end.x,u)+Math.cos(a)*radius*u*.75,py=mix(mouth.y,end.y,u)+Math.sin(a)*radius*u*.45;
  if(id==='fire')fireball(px,py,Math.max(2,radius*(.06+u*.18)),(1-u)*.7+.2,t+i);
  else{ctx.strokeStyle=i%3?'rgba(100,215,255,.65)':'rgba(230,255,255,.9)';ctx.lineWidth=1+u*5;line(mix(mouth.x,px,.88),mix(mouth.y,py,.88),px,py);glow(px,py,radius*(.015+u*.025),.6);}
 }
 if(id==='fire')fireball(end.x,end.y,radius*.75,.9,t);
 else{glow(end.x,end.y,radius*.65,.5);for(let i=0;i<6;i++){ctx.beginPath();ctx.ellipse(end.x,end.y,radius*(.5+i*.12),radius*(.18+i*.04),t+i,0,Math.PI*2);ctx.strokeStyle=rgba(.6);ctx.lineWidth=2;ctx.stroke();}}
 glow(mouth.x,mouth.y,size*.22,.8);ctx.restore();
}
function drawSmoke(x,y,r,p,t){ctx.save();ctx.globalCompositeOperation='source-over';for(let i=0;i<14;i++){const a=i*2.399,d=r*(.4+(i%5)*.17),px=x+Math.cos(a)*d,py=y+Math.sin(a)*d*.6-t*8;const g=ctx.createRadialGradient(px,py,0,px,py,r*.7);g.addColorStop(0,`rgba(210,215,225,${p*.32})`);g.addColorStop(1,'rgba(160,170,190,0)');ctx.fillStyle=g;circle(px,py,r*.7);ctx.fill();}ctx.restore();}
function ninjaSilhouette(x,y,w,h,alpha){ctx.save();ctx.globalAlpha*=alpha;ctx.fillStyle=rgba(.3);ctx.strokeStyle=rgba(.9);ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y-h*.32,w*.23,h*.16,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(x-w*.22,y-h*.13);ctx.lineTo(x-w*.4,y+h*.32);ctx.lineTo(x+w*.4,y+h*.32);ctx.lineTo(x+w*.22,y-h*.13);ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeStyle=rgba(.9);line(x-w*.21,y-h*.35,x+w*.21,y-h*.35);ctx.restore();}
function drawClones(elapsed,t,illusion=false){
 const fade=Math.min(1,elapsed*4,(duration(SKILLS[state.skill].id)-elapsed)*2),face=faceFresh(performance.now())&&state.source==='camera'?state.face:null;
 const cy=face?face.y:state.h*.44,w=face?face.width*1.65:state.h*.24,h=w*1.6,spread=Math.min(state.w*.3,w*1.25)*Math.min(1,elapsed*2);
 for(const side of [-1,1]){
  const x=state.w*.5+side*spread;drawSmoke(x,cy+h*.05,w*.8,fade*(elapsed<.6?1:.3),t);
  if(face&&video.readyState>=2){const b=face.rawBox,vw=video.videoWidth,vh=video.videoHeight,bw=b.right-b.left,sx=clamp((b.left-bw*.35)*vw,0,vw-1),sy=clamp((b.top-bw*.15)*vh,0,vh-1),sw=Math.min(vw-sx,bw*1.7*vw),sh=Math.min(vh-sy,bw*2.7*vh);ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=fade*(illusion?.32:.72);ctx.translate(x+w*.5,cy-h*.3);ctx.scale(-1,1);ctx.drawImage(video,sx,sy,sw,sh,0,0,w,h);ctx.restore();}
  else ninjaSilhouette(x,cy,w,h,fade*(illusion?.5:.95));
  ctx.save();ctx.globalCompositeOperation='lighter';glow(x,cy+h*.15,w*.35,fade*.25);ctx.restore();
 }
}
function drawSummon(s,elapsed,t){
 const q=clamp(elapsed/.6),x=s.x,y=clamp(s.y+state.h*.2,state.h*.55,state.h*.8),r=state.h*.24*q;
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=rgba(.8);ctx.lineWidth=2;
 for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(x,y,r*(.65+i*.15),r*(.18+i*.05),0,0,Math.PI*2);ctx.stroke();}
 for(let i=0;i<16;i++){const a=i*Math.PI/8+t*.15;ctx.save();ctx.translate(x+Math.cos(a)*r*.85,y+Math.sin(a)*r*.3);ctx.rotate(a);ctx.strokeStyle=rgba(.8);ctx.lineWidth=2;line(-5,-7,5,7);line(-5,3,6,3);ctx.restore();}
 ctx.restore();drawSmoke(x,y-r*.4,r,.8*(1-clamp((elapsed-.5)/2)),t);
 if(elapsed>.35){const pop=clamp((elapsed-.35)*2),fy=y-r*.5*pop;ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=pop;ctx.fillStyle='#526b46';ctx.strokeStyle='#d1e7a0';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,fy,r*.55,r*.38,0,0,Math.PI*2);ctx.fill();ctx.stroke();for(const side of [-1,1]){ctx.fillStyle='#6f8a50';circle(x+side*r*.32,fy-r*.26,r*.16);ctx.fill();ctx.stroke();ctx.fillStyle='#f3d178';circle(x+side*r*.32,fy-r*.28,r*.085);ctx.fill();ctx.fillStyle='#161d16';ctx.fillRect(x+side*r*.32-r*.018,fy-r*.35,r*.036,r*.13);}ctx.strokeStyle='#e3c6a0';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,fy+r*.02,r*.34,.2,Math.PI-.2);ctx.stroke();ctx.restore();}
}
function drawSkill(id,x,y,r,p,t){ctx.save();ctx.globalCompositeOperation='lighter';if(id==='orb')orb(x,y,r,p,t);else if(id==='lightning')lightning(x,y,r,p,t);else glow(x,y,r*.7,p*.35);ctx.restore();}
function drawCast(elapsed,t){const s=state.shot;if(!s)return;const id=SKILLS[state.skill].id,q=clamp(elapsed/duration(id));
 if(drawAdvancedJutsu(id,s,elapsed,t))return;
 if(id==='phoenix'){drawPhoenix(s,elapsed,t);return;}if(id==='wind'){drawWind(s,elapsed,t);return;}if(id==='wall'){drawEarthWall(s,elapsed,t);return;}if(id==='waterclone'){drawWaterClones(elapsed,t);return;}if(id==='shadow'){drawShadow(s,elapsed,t);return;}
 if(id==='fire'||id==='water'){drawMouthJutsu(id,s,elapsed,t);return;}if(id==='clone'||id==='illusion'){drawClones(elapsed,t,id==='illusion');return;}if(id==='summon'){drawSummon(s,elapsed,t);return;}
 const x=mix(s.x,s.targetX,q*q),y=mix(s.y,s.targetY,q*q),r=mix(s.size*.8,state.h*.42,q*q);drawSkill(id,x,y,r,1,t*1.4);ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=rgba(.4);ctx.lineWidth=2;for(let i=0;i<4;i++){const u=clamp(q-i*.12);circle(mix(s.x,s.targetX,u*u),mix(s.y,s.targetY,u*u),mix(s.size*.4,state.h*.3,u*u));ctx.stroke();}ctx.restore();}
function drawParticles(dt){ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';for(let i=state.particles.length-1;i>=0;i--){const p=state.particles[i];p.life+=dt;if(p.life>=p.max){state.particles.splice(i,1);continue;}const a=1-p.life/p.max,ox=p.x,oy=p.y;p.vx*=Math.exp(-1.8*dt);p.vy*=Math.exp(-1.8*dt);p.x+=p.vx*dt;p.y+=p.vy*dt;ctx.strokeStyle=p.hot?`rgba(245,255,255,${a})`:rgba(a);ctx.lineWidth=1+a*2;line(ox,oy,p.x,p.y);}for(let i=state.rings.length-1;i>=0;i--){const r=state.rings[i];r.life+=dt;r.r+=r.speed*dt;if(r.life>=r.max){state.rings.splice(i,1);continue;}const a=1-r.life/r.max;ctx.lineWidth=1+20*a*a;ctx.strokeStyle=rgba(a*.7);circle(r.x,r.y,r.r);ctx.stroke();}ctx.restore();}
const BONES=[[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[0,17]];
function drawTracking(){if(!$('skeleton').checked)return;ctx.save();ctx.strokeStyle=rgba(.6);ctx.lineWidth=1.5;for(const h of state.hands){for(const ids of BONES){ctx.beginPath();ids.forEach((id,i)=>i?ctx.lineTo(h.points[id].x,h.points[id].y):ctx.moveTo(h.points[id].x,h.points[id].y));ctx.stroke();}}if(faceFresh(performance.now())&&state.face){ctx.strokeStyle='#ffd080';circle(state.face.mouth.x,state.face.mouth.y,8);ctx.stroke();}ctx.restore();}
function drawDemoFace(){const x=state.w*.5,y=state.h*.27,r=state.h*.09;ctx.save();ctx.strokeStyle='#92b8c04a';ctx.fillStyle='#11222c';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,r*.65,r,0,0,Math.PI*2);ctx.fill();ctx.stroke();line(x-r*.48,y-r*.12,x-r*.14,y-r*.12);line(x+r*.14,y-r*.12,x+r*.48,y-r*.12);ctx.beginPath();ctx.ellipse(x,y+r*.45,r*.17,r*.1,0,0,Math.PI*2);ctx.stroke();ctx.font='10px monospace';ctx.textAlign='center';ctx.fillStyle='#73929c';ctx.fillText('DEMO FACE',x,y-r*1.25);ctx.restore();}
function loop(now){
 if(!state.active)return;const dt=state.last?clamp((now-state.last)/1000,0,.05):1/60;state.last=now;const t=now/1000;
 if(duel.mode==='ai'&&duel.pauseReasons.size&&!state.setupMode){duelRender();state.raf=requestAnimationFrame(loop);return;}
 if(state.source==='camera'){inferHands(now);if(!state.active)return;inferFace(now);}else{state.aim={x:state.pointer.x*state.w,y:state.pointer.y*state.h,size:state.h*.16};state.palmHeld=state.skill===0;}
 duelTick(dt);tickAuto(now);
 const s=SKILLS[state.skill],freshHands=state.source==='demo'||now-state.handAt<250;
 if(state.capture&&now-state.capture.start>(state.capture.delay??900)+2300)captureFrame(null,now);
 if(state.seq>0&&state.phase==='seals'&&now-state.lastSealAt>12000){resetSequence();$('sequence-status').textContent='12초 동안 다음 인이 없어 처음부터 시작합니다.';}
 if(state.phase==='charge'){
  const held=state.palmHeld&&freshHands&&!state.capture&&!state.setupMode&&!state.autoFlow.keys.length;state.charge=clamp(state.charge+(held?dt/1.6:-dt));
  if(state.source==='camera'&&held&&state.charge>=1&&state.handAt===now)cast();
 }else if(state.phase==='armed'){
  if(now-state.readyAt>10000)resetSequence();
  else if(state.source==='camera'){
   if(s.mouth){if(faceFresh(now)&&state.face?.open)state.mouthTime+=dt;else state.mouthTime=0;if(state.mouthTime>=.15&&state.faceAt===now)cast();}
   else if(now-state.readyAt>500&&freshHands)cast();
  }
 }else if(state.phase==='firing'){
  state.phaseTime+=dt;if(state.phaseTime>=duration(s.id)){impact();state.phase='cooldown';state.phaseTime=0;state.charge=0;}
 }else if(state.phase==='cooldown'){state.phaseTime+=dt;if(state.phaseTime>.85){resetSequence();}}
 ctx=screenCtx;ctx.clearRect(0,0,state.w,state.h);if(state.source==='camera'){ctx.fillStyle=`rgba(3,8,18,${.08+state.charge*.18})`;ctx.fillRect(0,0,state.w,state.h);drawTracking();}else drawDemoFace();
 ctx=fxCtx;ctx.globalAlpha=1;ctx.save();ctx.globalCompositeOperation='destination-out';ctx.fillStyle=`rgba(0,0,0,${gentle()?1:1-Math.exp(-dt*13)})`;ctx.fillRect(0,0,state.w,state.h);ctx.restore();ctx.globalAlpha=gentle()?1:fxLevel()===3?.31:.25;
 if(state.phase==='charge'&&state.charge>.02)drawSkill(s.id,state.aim.x,state.aim.y,state.aim.size*.95*(.25+.75*state.charge),state.charge,t);
 if(state.phase==='armed'&&!s.mouth)drawSkill(s.id,state.aim.x,state.aim.y,state.aim.size*.85,1,t);
 if(state.phase==='firing')drawCast(state.phaseTime,t);drawParticles(dt);ctx.globalAlpha=1;ctx=screenCtx;ctx.drawImage(fxCanvas,0,0,state.w,state.h);duelDraw();
 if(!gentle()&&state.flash>.005){ctx.fillStyle=`rgba(235,245,255,${state.flash})`;ctx.fillRect(0,0,state.w,state.h);}state.flash*=Math.exp(-11*dt);const shake=gentle()?0:state.shake;stage.style.transform=shake>.1?`translate(${(Math.random()-.5)*shake}px,${(Math.random()-.5)*shake}px)`:'';state.shake*=Math.exp(-8*dt);
 if(now-state.lastUI>100){updateUI();state.lastUI=now;}state.raf=requestAnimationFrame(loop);
}
function updateUI(){
 const s=SKILLS[state.skill],now=performance.now(),demo=state.source==='demo',n=Math.round(state.charge*100);
 $('energy').textContent=n+'%';$('meter-fill').style.width=n+'%';$('meter').setAttribute('aria-valuenow',String(n));$('meter-label').textContent=s.seals.length?'結印 · SEALS':'CHAKRA';$('cast-count').textContent=String(state.totalShots).padStart(2,'0');$('fire').disabled=!canCast(now);
 $('tracking').textContent=demo?'DEMO · 인 버튼':state.capture?'인 등록 중':state.detected?'인: '+sealName(state.detected):`손 ${state.hands.length}개 · ${Object.keys(state.profiles).length}인 등록`;
 $('face-state').textContent=demo?'DEMO FACE':!state.faceModel?'얼굴 모델 없음':faceFresh(now)?state.face.open?'입 열림':'얼굴 추적 중':'얼굴을 보여주세요';
 const missing=missingSeals();let label,tip;
 const registering=!demo&&s.seals.length>0&&!!state.setupMode,required=new Set(s.seals).size;
 $('registration-guide').hidden=!registering;$('registration-progress').textContent=`${required-missing.length} / ${required}인 등록`;
 $('registration-message').textContent=missing.length?`${s.name}을 사용하려면 ${missing.map(sealName).join(' · ')} 인을 먼저 등록하세요. 아래 그림을 따라 본인 손 모양을 기록합니다.`:'필요한 인을 모두 등록했습니다. 수련 시작을 누른 뒤 첫 인부터 맺으세요.';
 $('begin-registration').hidden=!missing.length;$('begin-training').hidden=!!missing.length;
 $('begin-training').disabled=!state.cameraReady||!!state.capture;$('finish-registration').hidden=demo||!s.seals.length;$('finish-registration').disabled=!state.cameraReady||!!state.capture||!!missing.length;
 $('finish-registration').textContent=missing.length?`남은 인 ${missing.length}개 등록 후 수련 시작`:'등록 완료 · 수련 시작';
 $('open-calibration').textContent=`전체 인 관리 (${Object.keys(state.profiles).length}/13)`;
 if(state.phase==='firing'){label=s.name+' 발동';tip=s.mouth?'입 위치에서 술법 방출':'차크라 방출';}
 else if(state.phase==='cooldown'){label='차크라 회복 중';tip='다음 술법을 준비하세요.';}
 else if(state.capture){label='인 등록 중';tip=sealName(state.capture.key)+' 자세를 유지하세요.';}
 else if(registering){label=missing.length?'먼저 내 손 모양을 등록하세요':'등록 완료 · 수련 시작을 누르세요';tip=missing.length?'내 손에 맞춰 인 등록 버튼을 누르세요.':'등록 중에는 술법이 발동하지 않습니다.';}
 else if(state.phase==='armed'){label=s.mouth?'결인 완성 · 입을 벌리세요':'결인 완성 · 술법 준비';tip=!demo&&s.mouth&&!faceFresh(now)?'입에서 발동하려면 얼굴 전체가 보여야 합니다.':demo?'술법 발동 또는 입 벌리기 연습 버튼을 누르세요.':s.finish;}
 else if(!s.seals.length){label=n>=65?'나선환 준비 완료':'손바닥에 차크라를 모으세요';tip=demo?'포인터로 이동 · 클릭/SPACE 발사':'한 손을 활짝 펴세요. 완충되면 자동 발사됩니다.';}
 else{label='다음 인: '+sealName(s.seals[state.seq]);tip=!demo&&missing.length?'먼저 등록할 인: '+missing.map(sealName).join(' · '):'각 인을 '+(recognitionSettings().hold/1000)+'초 유지하며 순서대로 맺으세요.';}
 $('stage-state').textContent=label;$('stage-tip').textContent=tip;
 if(state.phase==='seals')$('sequence-status').textContent=registering?'인 등록 → 등록 완료 · 수련 시작 → 순서대로 결인':state.seq?`다음: ${sealName(s.seals[state.seq])} · 다른 술법으로 바꾸려면 처음부터를 누르세요.`:demo?'다음 인 연습 버튼 또는 아래 인 버튼을 사용하세요.':missing.length?'실제 인을 내 손으로 등록한 뒤 수련하세요.':state.matchMargin!==null&&state.matchMargin<.025?'서로 비슷한 인을 구분하기 어렵습니다. 손을 조금 돌려 보여주세요.':'첫 인을 맺어주세요.';
 else $('sequence-status').textContent=state.phase==='armed'?'결인을 모두 완성했습니다.':state.phase==='firing'?'술법 발동 중':state.phase==='cooldown'?'차크라 회복 중':'나선환은 인 없이 사용합니다.';
 $('cancel-capture').hidden=!state.capture;$('capture-seal').disabled=state.source!=='camera'||!state.cameraReady||!!state.capture;$('demo-next').disabled=!demo||!s.seals[state.seq]||['armed','firing','cooldown'].includes(state.phase);$('demo-mouth').disabled=!demo||!s.mouth||state.phase!=='armed';
 $('open-calibration').disabled=demo;$('quick-register').disabled=demo;$('calibration').hidden=!state.setupMode;
 $('save-and-train').hidden=!state.registrationOnly;$('save-and-train').disabled=!!state.capture||!state.cameraReady;$('save-registration').disabled=!!state.capture||!state.cameraReady;$('save-registration').textContent=state.registrationOnly?'저장하고 메인으로':duel.mode?'저장하고 대결 복귀':'저장하고 수련 복귀';
 $('cancel-registration').textContent=state.registrationOnly?'메인으로':'등록 화면 닫기';
 $('quick-register').textContent=(s.seals[state.seq]?sealName(s.seals[state.seq])+' 인 ':'인 ')+'다시 등록';
 $('auto-mode-label').textContent=$('auto-skill').checked?'첫 인으로 자동 선택':'직접 선택 모드';$('auto-return').hidden=true;
 const choices=SealRouter.candidates(state.autoFlow,autoSkills()),pending=state.autoFlow.keys.length>0,short=pending&&choices.find(j=>j.seals.length===state.autoFlow.keys.length);
 $('auto-status').textContent=pending?(short?sealName(state.autoFlow.keys.at(-1))+' 인을 '+(SealRouter.HOLD/1000)+'초 더 유지하거나 다음 인을 맺으세요.':'다음 인을 이어서 맺으세요.'):$('auto-skill').checked?(state.seq?'결인을 이어서 맺으세요.':demo?'개별 인 버튼으로 자동 선택을 연습할 수 있어요.':'사용할 술법의 첫 인을 맺어주세요.'):s.name+' 선택 중 · 왼쪽 순서대로 인을 맺으세요.';
 $('auto-candidates').textContent=pending?choices.map(j=>j.name+(j===short?' · 유지':j.seals[state.autoFlow.keys.length]?' · 다음 '+sealName(j.seals[state.autoFlow.keys.length]):'')).join(' / '):'';
 if(state.setupMode){$('stage-state').textContent=state.capture?'인 등록 중':sealName($('calibration-seal').value)+' 인을 보여주세요';$('stage-tip').textContent=state.capture?'기록이 끝날 때까지 같은 자세를 유지하세요.':'오른쪽 예시처럼 맺고 현재 인 등록을 누르세요.';}
 else if(pending){$('stage-state').textContent='시작 인: '+sealName(state.autoFlow.keys[0]);$('stage-tip').textContent=$('auto-status').textContent;$('sequence-status').textContent=$('auto-candidates').textContent;}
 else if($('auto-skill').checked&&state.seq===0&&!state.setupMode&&!['armed','firing','cooldown'].includes(state.phase)){$('stage-tip').textContent='첫 인으로 술법 자동 선택 · 손바닥을 펴면 나선환';}
 const registered=!!state.profiles[$('calibration-seal').value],next=nextRegistration();$('add-pose-variant').hidden=!registered;$('add-pose-variant').disabled=state.source!=='camera'||!state.cameraReady||!!state.capture;$('capture-seal').hidden=registered;$('retry-seal').hidden=!registered;$('retry-seal').disabled=state.source!=='camera'||!state.cameraReady||!!state.capture;$('retry-seal').textContent=state.capture?'다시 등록 중…':'이 인 다시 등록';$('next-registration').disabled=!!state.capture||!registered||!next;$('next-registration').textContent=next?'다음 인 준비·등록 · '+sealName(next):'다음 미등록 인 없음';
 updateLiveGuide();duelRender();
}
function updateLiveGuide(){
 const s=SKILLS[state.skill],setup=state.source==='camera'&&(state.setupMode||state.capture),idle=$('auto-skill').checked&&!setup&&!state.seq&&!state.autoFlow.keys.length&&!['armed','firing','cooldown'].includes(state.phase),key=setup?state.capture?.key||$('calibration-seal').value:idle?null:state.autoFlow.keys.at(-1)||s.seals[Math.min(state.seq,s.seals.length-1)],next=setup?nextRegistration():idle||state.autoFlow.keys.length?null:s.seals[state.seq+1],stamp=[key,next,setup,idle].join('|');
 if(state.liveGuideKey!==stamp){$('live-seal-thumb').innerHTML=key?sealThumb(key):'<span class="palm-symbol">◉</span>';$('stage-seal-thumb').innerHTML=key?sealThumb(key):'<span class="palm-symbol">◉</span>';$('next-seal-thumb').innerHTML=next?sealThumb(next):'';state.liveGuideKey=stamp;}
 $('live-seal-label').textContent=setup?'지금 등록할 인':idle?'자동 인식 대기':state.autoFlow.keys.length?'시작 인 인식 완료':s.seals.length?state.seq>=s.seals.length?'결인 완료':'지금 맺을 인':'인 없이 사용';
 $('live-seal-name').textContent=idle?'술법의 첫 인을 맺으세요':key?sealName(key):'손바닥 펴기';
 $('live-seal-tip').textContent=setup?state.capture?'기록 중 · 자세를 유지하세요.':SEALS[key]?.tip||'등록할 인을 선택하세요.':idle?'버튼 선택 없이 시작하세요. 손바닥을 펴면 나선환입니다.':state.autoFlow.keys.length?'다음 인으로 술법을 구분합니다.':state.phase==='armed'?s.finish:s.seals.length?'등록한 모양으로 '+(recognitionSettings().hold/1000)+'초 유지하세요.':'손바닥을 펴면 차크라가 모입니다.';
 $('next-seal').hidden=!next;$('next-seal-name').textContent=next?sealName(next):'';
 $('stage-seal-caption').textContent=$('live-seal-label').textContent;$('stage-seal-name').textContent=$('live-seal-name').textContent;
 $('seal-hold').style.width=state.autoFlow.keys.length&&key&&state.detected===key?`${clamp((performance.now()-Math.max(state.autoFlow.at,state.sealSince))/SealRouter.HOLD)*100}%`:key&&state.detected===key?`${clamp((performance.now()-state.sealSince)/recognitionSettings().hold)*100}%`:'0%';
}
renderProfiles();calibrationTip();selectSkill(0);
