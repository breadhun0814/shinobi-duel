// Five distinct procedural attacks; all camera landmarks stay on this device.
function waterSplash(x,y,r,age,t){
 const q=clamp(age),count=fxLevel()===1?22:44;
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=1-q;
 for(let i=0;i<4;i++){ctx.strokeStyle=i%2?'rgba(210,255,255,.9)':rgba(.75);ctx.lineWidth=2+(1-q)*5;ctx.beginPath();ctx.ellipse(x,y,r*(.5+q*2+i*.2),r*(.18+q*.7+i*.09),i*.3,0,Math.PI*2);ctx.stroke();}
 for(let i=0;i<count;i++){const a=i*2.399,d=r*(.3+q*(1.2+(i%5)*.3)),px=x+Math.cos(a)*d,py=y+Math.sin(a)*d*.7+q*q*r*.6;ctx.strokeStyle=i%3?rgba(.85):'rgba(240,255,255,.9)';ctx.lineWidth=1+(i%3);line(px,py,px-Math.cos(a)*r*.12,py-Math.sin(a)*r*.12);if(i%3===0){ctx.fillStyle='rgba(220,255,255,.7)';circle(px,py,1+(1-q)*3);ctx.fill();}}
 ctx.restore();
}
function drawDragonFire(s,elapsed,t){
 const m=mouthOrigin();if(!m)return;const h=state.h,fade=fxEnvelope(elapsed,duration('dragonfire')),travel=clamp((elapsed-.16)/1.15),end={x:mix(m.x,s.targetX,travel),y:mix(m.y,s.targetY,travel)},radius=h*(.025+travel*travel*.19);
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.9*fade;
 const count=fxLevel()===1?18:32;
 for(let i=0;i<count;i++){const u=i/(count-1),r=radius*(.12+u*.7),x=mix(m.x,end.x,u)+Math.sin(u*10-t*9)*h*.045*u,y=mix(m.y,end.y,u)+Math.cos(u*9-t*7)*h*.022*u;fireball(x,y,r,.35+u*.5,t+u*6);}
 for(let i=0;i<3;i++){ctx.strokeStyle=i===1?'rgba(255,249,214,.9)':'rgba(255,126,50,.65)';ctx.lineWidth=(i===1?2:6)*(.4+travel);ctx.beginPath();for(let j=0;j<=22;j++){const u=j/22,x=mix(m.x,end.x,u)+Math.sin(u*12-t*10+i*2)*radius*u*.65,y=mix(m.y,end.y,u)+Math.cos(u*10-t*8+i)*radius*u*.4;j?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();}
 fireball(end.x,end.y,radius,.95,t);glow(m.x,m.y,h*.045,.85);
 for(let i=0;i<(fxLevel()===1?22:48);i++){const u=(i*.618+t*.7)%1,a=i*2.399+t*2,d=radius*(.6+u);const x=end.x+Math.cos(a)*d,y=end.y+Math.sin(a)*d*.75;ctx.strokeStyle='rgba(255,203,104,.8)';ctx.lineWidth=1+(1-u)*2;line(x,y,x-Math.cos(a)*h*.035,y-Math.sin(a)*h*.035);}
 if(elapsed>1.2){const q=clamp((elapsed-1.2)/1.35);for(let i=0;i<4;i++){ctx.strokeStyle=`rgba(255,${170+i*15},100,${(1-q)*.7})`;ctx.lineWidth=2+(1-q)*5;circle(s.targetX,s.targetY,h*(.1+q*.45+i*.035));ctx.stroke();}}
 ctx.restore();
}
function drawWaterBullet(s,elapsed,t){
 const m=mouthOrigin();if(!m)return;const h=state.h,q=clamp((elapsed-.2)/1.12),fade=fxEnvelope(elapsed,duration('waterbullet')),x=mix(m.x,s.targetX,q*q),y=mix(m.y,s.targetY,q*q),r=h*(.018+q*q*.17);
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.9*fade;
 if(elapsed<1.5){for(let i=12;i>=1;i--){const u=Math.max(0,q-i*.035),px=mix(m.x,s.targetX,u*u),py=mix(m.y,s.targetY,u*u),rr=h*(.012+u*u*.12);ctx.strokeStyle=rgba((1-i/14)*.55);ctx.lineWidth=1+i*.14;ctx.beginPath();ctx.ellipse(px,py,rr,rr*.45,t+i*.6,0,Math.PI*2);ctx.stroke();}
  const g=ctx.createRadialGradient(x-r*.3,y-r*.3,0,x,y,r);g.addColorStop(0,'rgba(240,255,255,.95)');g.addColorStop(.35,'rgba(110,228,255,.75)');g.addColorStop(1,'rgba(20,110,240,.18)');ctx.fillStyle=g;circle(x,y,r);ctx.fill();
  for(let i=0;i<9;i++){ctx.strokeStyle=i%2?'rgba(220,255,255,.85)':'rgba(64,179,255,.7)';ctx.lineWidth=1+q*2;ctx.beginPath();ctx.ellipse(x,y,r,r*(.13+i*.075),t*3+i*.65,0,Math.PI*2);ctx.stroke();}glow(x,y,r*.48,.7);
 }
 if(elapsed>1.3)waterSplash(s.targetX,s.targetY,h*.19,(elapsed-1.3)/1.2,t);
 ctx.restore();
}
function drawEarthDragon(s,elapsed,t){
 const h=state.h,w=state.w,r=h*.145,rise=clamp(elapsed/.5),x=w*.5,y=h*.87-r*rise,fade=fxEnvelope(elapsed,duration('earthdragon'));
 ctx.save();ctx.globalAlpha=fade;ctx.globalCompositeOperation='source-over';
 drawSmoke(x,h*.86,r*1.5,.65*(1-clamp(elapsed/2)),t);
 ctx.strokeStyle='#b99765';ctx.lineWidth=2;for(let i=0;i<12;i++){const a=i*Math.PI/6,dx=Math.cos(a)*r*rise;ctx.beginPath();ctx.moveTo(x+dx*.6,h*.87);ctx.lineTo(x+dx*1.5,h*.87+Math.sin(a)*r*.18);ctx.lineTo(x+dx*2.3,h*.87+Math.sin(a)*r*.4);ctx.stroke();}
 ctx.save();ctx.translate(x,y);ctx.scale(rise,rise);const g=ctx.createLinearGradient(0,-r,0,r);g.addColorStop(0,'#e4bc82');g.addColorStop(.4,'#8a694c');g.addColorStop(1,'#40362e');ctx.fillStyle=g;ctx.strokeStyle='#f1d7a7';ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(-r*.9,r*.55);ctx.lineTo(-r*.95,-r*.12);ctx.lineTo(-r*.58,-r*.68);ctx.lineTo(-r*.72,-r*1.28);ctx.lineTo(-r*.2,-r*.84);ctx.lineTo(r*.2,-r*.84);ctx.lineTo(r*.72,-r*1.28);ctx.lineTo(r*.58,-r*.68);ctx.lineTo(r*.95,-r*.12);ctx.lineTo(r*.9,r*.55);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle='#241f1a';ctx.beginPath();ctx.ellipse(0,r*.24,r*.58,r*.25,0,0,Math.PI*2);ctx.fill();for(const side of [-1,1]){ctx.fillStyle='#fff0b0';ctx.beginPath();ctx.moveTo(side*r*.68,-r*.33);ctx.lineTo(side*r*.21,-r*.2);ctx.lineTo(side*r*.35,-r*.05);ctx.closePath();ctx.fill();ctx.strokeStyle='#d8b17b';line(side*r*.25,-r*.6,side*r*.12,-r*.28);}ctx.restore();
 ctx.globalCompositeOperation='lighter';glow(x,y-r*.1,r*.4,.3);
 for(let i=0;i<3;i++){const age=elapsed-.45-i*.3;if(age<0)continue;const q=clamp(age/.95),lane=i-1,bx=mix(x,s.targetX+lane*w*.16,q*q),by=mix(y+r*.2,s.targetY,q*q),br=h*(.025+q*q*.085);
  if(q<1){for(let k=0;k<8;k++){const u=Math.max(0,q-k*.025);ctx.fillStyle=`rgba(190,145,91,${.45*(1-k/8)})`;circle(mix(x,s.targetX+lane*w*.16,u*u),mix(y+r*.2,s.targetY,u*u),br*(1-k*.07));ctx.fill();}ctx.fillStyle='#c89f68';ctx.strokeStyle='#ffe1a1';ctx.lineWidth=2;circle(bx,by,br);ctx.fill();ctx.stroke();ctx.strokeStyle='#6e5139';line(bx-br*.65,by-br*.2,bx+br*.45,by+br*.5);}
  else{const p=clamp((age-.95)/.7);for(let k=0;k<18;k++){const a=k*2.399+i,dx=Math.cos(a)*h*.25*p,dy=Math.sin(a)*h*.2*p+p*p*h*.14;ctx.fillStyle=`rgba(220,180,120,${1-p})`;ctx.save();ctx.translate(bx+dx,by+dy);ctx.rotate(t+k);const z=(1-p)*h*.012;ctx.fillRect(-z,-z,z*2,z*1.6);ctx.restore();}}
 }
 ctx.restore();
}
function drawGian(s,elapsed,t){
 const m=mouthOrigin();if(!m)return;const h=state.h,fade=fxEnvelope(elapsed,duration('gian')),grow=clamp(elapsed*4),end={x:mix(m.x,s.targetX,grow),y:mix(m.y,s.targetY,grow)};
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=fade*.9;ctx.lineCap='round';
 for(let lane=-1;lane<=1;lane++){const tx=end.x+lane*h*.16*grow,ty=end.y+Math.abs(lane)*h*.06;for(let layer=0;layer<3;layer++){ctx.strokeStyle=layer===2?'rgba(245,255,255,.98)':layer===1?'rgba(159,181,255,.85)':'rgba(75,100,255,.32)';ctx.lineWidth=[18,6,2][layer];ctx.beginPath();for(let j=0;j<=16;j++){const u=j/16,jitter=j===0||j===16?0:Math.sin(j*17+t*48+lane)*h*.026*grow,px=mix(m.x,tx,u)+jitter,py=mix(m.y,ty,u)+Math.cos(j*11+t*30)*jitter*.45;j?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.stroke();}
  for(let i=0;i<9;i++){const a=i*2.399+t*1.4,r=h*(.055+(i%3)*.025)*grow;ctx.strokeStyle='rgba(173,202,255,.85)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(tx+Math.cos(a)*r*.55,ty+Math.sin(a+.2)*r*.55);ctx.lineTo(tx+Math.cos(a)*r,ty+Math.sin(a)*r);ctx.stroke();}glow(tx,ty,h*.07*grow,.8);
 }
 glow(m.x,m.y,h*.055,.9);ctx.strokeStyle='rgba(200,225,255,.65)';ctx.lineWidth=2;for(let i=0;i<5;i++){const r=h*(.04+((t*.7+i*.2)%1)*.3);ctx.beginPath();ctx.ellipse(end.x,end.y,r,r*.48,t+i,0,Math.PI*2);ctx.stroke();}ctx.restore();
}
function drawWaterShark(s,elapsed,t){
 const h=state.h,q=clamp((elapsed-.3)/1.6),fade=fxEnvelope(elapsed,duration('shark')),x=mix(s.x,s.targetX,q*q),y=mix(s.y,s.targetY,q*q),r=h*(.045+q*q*.19);
 ctx.save();ctx.globalAlpha=.9*fade;ctx.globalCompositeOperation='lighter';
 for(let i=0;i<(fxLevel()===1?12:23);i++){const u=(i*.618+t*.8)%1,px=mix(s.x,x,u),py=mix(s.y,y,u),rr=h*(.015+u*.1);ctx.strokeStyle=rgba((1-u)*.55);ctx.lineWidth=1+u*2;ctx.beginPath();ctx.ellipse(px,py,rr,rr*.35,t*2+i*.4,0,Math.PI*1.8);ctx.stroke();}
 if(elapsed<2.05){ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*5)*.07);ctx.scale(r/100,r/100);ctx.globalCompositeOperation='source-over';const g=ctx.createLinearGradient(0,-80,0,65);g.addColorStop(0,'#c9ffff');g.addColorStop(.4,'#299dc0');g.addColorStop(1,'#0d416d');ctx.fillStyle=g;ctx.strokeStyle='#b6ffff';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(-98,6);ctx.lineTo(-143,-43);ctx.lineTo(-132,10);ctx.lineTo(-148,57);ctx.lineTo(-92,25);ctx.quadraticCurveTo(-61,54,-8,51);ctx.lineTo(-25,84);ctx.lineTo(37,44);ctx.quadraticCurveTo(81,33,103,7);ctx.quadraticCurveTo(84,-22,38,-32);ctx.lineTo(-10,-91);ctx.lineTo(-27,-34);ctx.quadraticCurveTo(-72,-29,-98,6);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#e7ffff';ctx.beginPath();ctx.moveTo(-70,25);ctx.quadraticCurveTo(2,60,85,16);ctx.quadraticCurveTo(10,31,-70,25);ctx.fill();ctx.fillStyle='#061f38';ctx.beginPath();ctx.moveTo(102,9);ctx.lineTo(37,7);ctx.lineTo(76,27);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';for(let i=0;i<6;i++){const px=45+i*7;ctx.beginPath();ctx.moveTo(px,9);ctx.lineTo(px+4,20-i);ctx.lineTo(px+7,9);ctx.closePath();ctx.fill();}ctx.fillStyle='#fff8b0';circle(55,-14,5);ctx.fill();ctx.fillStyle='#072e51';circle(56,-14,2.5);ctx.fill();ctx.strokeStyle='#0d5c7b';ctx.lineWidth=3;for(let i=0;i<3;i++)line(15-i*8,-11,11-i*8,12);ctx.restore();glow(x,y,r*.8,.45);
 }
 for(let i=0;i<(fxLevel()===1?18:38);i++){const u=(t*.65+i*.618)%1,a=i*2.399,br=r*(.7+u),px=x+Math.cos(a)*br,py=y+Math.sin(a)*br*.6;ctx.strokeStyle='rgba(190,255,255,.65)';ctx.lineWidth=1;circle(px,py,1+u*r*.04);ctx.stroke();}
 if(elapsed>1.85)waterSplash(s.targetX,s.targetY,h*.21,(elapsed-1.85)/1.25,t);ctx.restore();
}
function drawAdvancedJutsu(id,s,elapsed,t){const render={dragonfire:drawDragonFire,waterbullet:drawWaterBullet,earthdragon:drawEarthDragon,gian:drawGian,shark:drawWaterShark}[id];if(!render)return false;render(s,elapsed,t);return true;}
