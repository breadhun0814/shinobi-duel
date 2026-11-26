// 독립적인 절차형 연출. 카메라 영상은 브라우저 캔버스 안에서만 사용합니다.
function mouthOrigin(){if(state.source==='camera'&&!faceFresh(performance.now()))return null;return state.source==='demo'?{x:state.w*.5,y:state.h*.3105}:state.face.mouth;}
function fxEnvelope(elapsed,total){return clamp(elapsed*4)*clamp((total-elapsed)*3);}
function drawPhoenix(s,elapsed,t){
 const m=mouthOrigin();if(!m)return;const h=state.h,level=fxLevel(),fade=fxEnvelope(elapsed,duration('phoenix'));
 ctx.save();ctx.globalAlpha=.92*fade;ctx.globalCompositeOperation='lighter';glow(m.x,m.y,h*.065,.75);
 for(let i=0;i<7;i++){
  const age=elapsed-i*.18;if(age<0)continue;const u=clamp(age/.95),lane=(i-3)/3;
  const point=q=>({x:mix(m.x,state.w*(.5+lane*.32),q*q)+Math.sin(q*Math.PI)*lane*h*.13,y:mix(m.y,h*(.56+Math.abs(lane)*.12),q*q)-Math.sin(q*Math.PI)*h*.08});
  if(u<1){for(let k=level===1?5:10;k>=0;k--){const v=Math.max(0,u-k*.028),p=point(v),r=h*(.011+v*v*.061)*(1-k*.065);fireball(p.x,p.y,Math.max(1,r),1-k*.07,t+i*.8-k*.2);}const p=point(u);glow(p.x,p.y,h*(.008+u*.025),1);}
  else{const v=clamp((age-.95)/.48),p=point(1),r=h*(.04+v*.15);if(v<1){fireball(p.x,p.y,r,1-v,t+i);ctx.strokeStyle=`rgba(255,204,106,${1-v})`;ctx.lineWidth=3*(1-v)+1;circle(p.x,p.y,r*1.4);ctx.stroke();for(let k=0;k<12;k++){const a=k*Math.PI/6+i;line(p.x+Math.cos(a)*r*.7,p.y+Math.sin(a)*r*.7,p.x+Math.cos(a)*r*(1.2+v),p.y+Math.sin(a)*r*(1.2+v));}}}
 }
 ctx.restore();
}
function drawWind(s,elapsed,t){
 const m=mouthOrigin();if(!m)return;const h=state.h,fade=fxEnvelope(elapsed,duration('wind')),power=clamp(elapsed*2),end={x:state.w*.5,y:h*.68};
 ctx.save();ctx.globalAlpha=fade*.85;ctx.globalCompositeOperation='lighter';
 const g=ctx.createLinearGradient(m.x,m.y,end.x,end.y);g.addColorStop(0,'rgba(240,255,244,.8)');g.addColorStop(.55,'rgba(109,255,197,.15)');g.addColorStop(1,'rgba(109,255,197,0)');ctx.fillStyle=g;
 ctx.beginPath();ctx.moveTo(m.x,m.y);ctx.lineTo(end.x-h*.36*power,end.y);ctx.quadraticCurveTo(end.x,end.y+h*.25,end.x+h*.36*power,end.y);ctx.closePath();ctx.fill();
 const count=fxLevel()===1?12:22;
 for(let i=0;i<count;i++){const u=(i/count+t*1.65)%1,r=h*(.01+u*u*.38)*power,x=mix(m.x,end.x,u),y=mix(m.y,end.y,u);ctx.strokeStyle=i%3?'rgba(139,255,210,.65)':'rgba(245,255,250,.95)';ctx.lineWidth=1+u*2;ctx.beginPath();ctx.ellipse(x,y,r,r*.3,t*3+i*.3,.2,Math.PI*1.8);ctx.stroke();}
 for(let i=0;i<(fxLevel()===1?24:55);i++){const u=(t*1.2+i*.618)%1,a=i*2.399+t*5,r=h*u*u*.34*power,x=mix(m.x,end.x,u)+Math.cos(a)*r,y=mix(m.y,end.y,u)+Math.sin(a)*r*.4;ctx.strokeStyle='rgba(230,255,236,.8)';ctx.lineWidth=1+u*1.5;line(x,y,x+Math.cos(a)*h*.025*u,y+h*.04*u);if(i%4===0){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle=i%2?'#d3f789':'#79cda2';ctx.beginPath();ctx.ellipse(0,0,3+u*5,1+u*2,0,0,Math.PI*2);ctx.fill();ctx.restore();}}
 glow(m.x,m.y,h*.055,.8);ctx.restore();
}
function drawEarthWall(s,elapsed,t){
 const w=state.w,h=state.h,q=1-(1-clamp(elapsed/.7))**3,fade=fxEnvelope(elapsed,duration('wall')),left=w*.1,right=w*.9,base=h*.84,top=base-h*.52*q,depth=h*.045;
 ctx.save();ctx.globalAlpha=fade;ctx.globalCompositeOperation='source-over';
 // 지면 균열과 솟아오르는 돌벽.
 ctx.strokeStyle='#8d694e';ctx.lineWidth=3;for(let i=0;i<10;i++){const x=mix(left,right,i/9),a=i*2.399;ctx.beginPath();ctx.moveTo(x,base);ctx.lineTo(x+Math.cos(a)*h*.07*q,base+h*.035);ctx.lineTo(x+Math.cos(a)*h*.13*q,base+h*.07);ctx.stroke();}
 const g=ctx.createLinearGradient(0,top,0,base);g.addColorStop(0,'#b99571');g.addColorStop(.4,'#795b48');g.addColorStop(1,'#332b29');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(left,base);ctx.lineTo(left,top+depth);for(let i=0;i<=12;i++){const x=mix(left,right,i/12);ctx.lineTo(x,top+depth+Math.sin(i*7.3)*h*.012*q);}ctx.lineTo(right,base);ctx.closePath();ctx.fill();
 ctx.fillStyle='#d0ad80';ctx.beginPath();ctx.moveTo(left,top+depth);ctx.lineTo(left+depth,top);ctx.lineTo(right-depth,top);ctx.lineTo(right,top+depth);ctx.closePath();ctx.fill();ctx.fillStyle='#44362d';ctx.beginPath();ctx.moveTo(right-depth,top);ctx.lineTo(right,top+depth);ctx.lineTo(right,base);ctx.lineTo(right-depth,base-depth);ctx.closePath();ctx.fill();
 ctx.save();ctx.beginPath();ctx.rect(left,top+depth,right-left,base-top-depth);ctx.clip();for(let row=0;row<5;row++){const y=top+depth+(base-top)*row/5;ctx.strokeStyle='rgba(29,23,22,.8)';ctx.lineWidth=3;line(left,y,right,y);for(let col=0;col<7;col++){const x=left+(right-left)*(col+(row%2)*.5)/7;line(x,y,x+(col%2?7:-5),y+(base-top)/5);ctx.strokeStyle='rgba(233,199,148,.22)';line(x+3,y+3,x+25,y+4);ctx.strokeStyle='rgba(29,23,22,.8)';}}ctx.restore();
 for(let i=0;i<20;i++){const u=(i*.618)%1,x=mix(left,right,u),lift=Math.sin(clamp(elapsed*.9-i*.016)*Math.PI),y=base-lift*h*(.12+(i%4)*.055),r=h*(.007+(i%3)*.004);ctx.fillStyle=i%2?'#c4a07b':'#715341';ctx.save();ctx.translate(x+Math.sin(i)*elapsed*14,y);ctx.rotate(t*(i%2?1:-1));ctx.fillRect(-r,-r,r*2,r*1.6);ctx.restore();}
 for(let i=0;i<12;i++){const x=mix(left,right,i/11),r=h*(.04+clamp(elapsed)*.06),y=base-Math.sin(i+t)*h*.02;const d=ctx.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,`rgba(181,150,112,${.35*clamp(2-elapsed)})`);d.addColorStop(1,'rgba(80,60,45,0)');ctx.fillStyle=d;circle(x,y,r);ctx.fill();}
 ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(255,211,141,.5)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(w*.5,base,w*.46*q,h*.08*q,0,0,Math.PI*2);ctx.stroke();ctx.restore();
}
function drawWaterClones(elapsed,t){
 const h=state.h,fade=fxEnvelope(elapsed,duration('waterclone')),spread=Math.min(state.w*.3,h*.3),cy=state.face&&faceFresh(performance.now())?state.face.y:h*.44,base=Math.min(h*.85,cy+h*.36);
 ctx.save();ctx.globalAlpha=fade*.9;ctx.globalCompositeOperation='lighter';
 for(const side of [-1,1]){const x=state.w*.5+side*spread,q=clamp(elapsed*2);for(let i=0;i<5;i++){ctx.strokeStyle=`rgba(101,226,255,${.6-i*.09})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,base,h*(.05+i*.028)*q,h*(.014+i*.008)*q,0,0,Math.PI*2);ctx.stroke();}for(let i=0;i<28;i++){const u=(t*.85+i*.618)%1,a=i*2.399+t*2,r=h*(.055+.04*Math.sin(u*Math.PI)),px=x+Math.cos(a)*r,py=base-u*h*.55*q;ctx.strokeStyle=i%3?'rgba(86,202,255,.75)':'rgba(238,255,255,.9)';ctx.lineWidth=1+i%3;line(px,py,px+Math.sin(a)*4,py+h*.025);glow(px,py,2+i%3,.8);}}
 ctx.restore();drawClones(elapsed,t,false);
 const end=clamp((elapsed-(duration('waterclone')-.65))/.65);if(end>0){ctx.save();ctx.globalAlpha=1-end;ctx.globalCompositeOperation='lighter';for(const side of [-1,1])for(let i=0;i<40;i++){const a=i*2.399,v=h*(.1+(i%7)*.025),x=state.w*.5+side*spread+Math.cos(a)*v*end,y=base-Math.sin(a)*v*end+h*.3*end*end;ctx.fillStyle=i%3?'#5acfff':'#e7ffff';circle(x,y,2+(i%4));ctx.fill();}ctx.restore();}
}
function drawShadow(s,elapsed,t){
 const h=state.h,w=state.w,p=clamp(elapsed/.8),fade=fxEnvelope(elapsed,duration('shadow')),origin={x:state.face&&faceFresh(performance.now())?state.face.x:w*.5,y:h*.94},target={x:w*.5,y:h*.44};
 ctx.save();ctx.globalAlpha=fade;ctx.globalCompositeOperation='source-over';ctx.fillStyle='rgba(2,2,10,.94)';ctx.beginPath();ctx.ellipse(origin.x,origin.y,w*.17,h*.04,0,0,Math.PI*2);ctx.fill();
 for(let i=0;i<7;i++){const lane=(i-3)/3;for(const outer of [true,false]){ctx.strokeStyle=outer?'rgba(171,131,255,.65)':'#05040c';ctx.lineWidth=(outer?16:11)+Math.abs(lane)*h*.008;ctx.lineCap='round';ctx.beginPath();for(let k=0;k<=30;k++){const u=p*k/30,twist=Math.sin(u*Math.PI*3+t*2+i)*h*.035*Math.sin(u*Math.PI),x=mix(origin.x,target.x+lane*w*.13,u)+twist+lane*w*.11*Math.sin(u*Math.PI),y=mix(origin.y,target.y,u);k?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();}}
 if(p>.8){const q=clamp((elapsed-.6)*2),r=h*.11*q;ctx.strokeStyle='#080610';ctx.lineWidth=10;ctx.beginPath();ctx.ellipse(target.x,target.y,r*1.4,r*.52,0,0,Math.PI*2);ctx.stroke();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(210,170,255,.7)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(target.x,target.y,r*1.45,r*.54,0,0,Math.PI*2);ctx.stroke();for(let i=0;i<12;i++){const a=i*Math.PI/6+t*.2;line(target.x+Math.cos(a)*r*1.5,target.y+Math.sin(a)*r*.6,target.x+Math.cos(a)*r*1.7,target.y+Math.sin(a)*r*.7);}glow(target.x,target.y,r*.4,.3);}
 ctx.restore();
}
