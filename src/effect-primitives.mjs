const STREAMS=Array.from({length:44},(_,i)=>({scale:.62+(i%11)*.063,flat:.16+(i%7)*.105,tilt:i*2.399,speed:(i%2?1:-1)*(.65+(i%5)*.17),length:.7+(i%9)*.18}));
function circle(x,y,r){ctx.beginPath();ctx.arc(x,y,Math.max(.1,r),0,Math.PI*2);}
function line(x1,y1,x2,y2){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
function polygon(x,y,r,n,a=0){ctx.beginPath();for(let i=0;i<=n;i++){const t=a+i*Math.PI*2/n;i?ctx.lineTo(x+Math.cos(t)*r,y+Math.sin(t)*r):ctx.moveTo(x+Math.cos(t)*r,y+Math.sin(t)*r);}ctx.stroke();}
function glow(x,y,r,power=1){
  if(r<.3)return;const g=ctx.createRadialGradient(x,y,0,x,y,r*2.7);
  g.addColorStop(0,`rgba(255,255,255,${clamp(power)})`);g.addColorStop(.11,rgba(power*.95));g.addColorStop(.35,rgba(power*.32));g.addColorStop(1,rgba(0));
  ctx.fillStyle=g;circle(x,y,r*2.7);ctx.fill();
}
function flare(x,y,r,p=1){
  glow(x,y,r*.55,p);ctx.strokeStyle=rgba(p*.65);ctx.lineWidth=2;line(x-r*2,y,x+r*2,y);line(x,y-r*.9,x,y+r*.9);
  ctx.strokeStyle=`rgba(255,255,255,${clamp(p)})`;ctx.lineWidth=1;line(x-r,y,x+r,y);
}
function motes(x,y,r,p,t,count=30,inward=false){
  for(let i=0;i<count;i++){
    const u=((t*(.45+(i%4)*.12)+i*.618)%1),d=r*(inward?2.6-u*2.2:.6+u*1.8),a=i*2.399+t*(inward?-2:2);
    const px=x+Math.cos(a)*d,py=y+Math.sin(a)*d*.72,alpha=p*Math.sin(u*Math.PI);
    ctx.strokeStyle=rgba(alpha*.8);ctx.lineWidth=1+(i%3)*.6;
    line(px,py,px-Math.cos(a+.4)*r*.12,py-Math.sin(a+.4)*r*.1);
  }
}
function orb(x,y,r,p,t){
  const pulse=1+Math.sin(t*19)*.025; r*=pulse;
  glow(x,y,r,p*.7);
  const g=ctx.createRadialGradient(x-r*.15,y-r*.2,r*.03,x,y,r);
  g.addColorStop(0,`rgba(255,255,255,${p})`);g.addColorStop(.22,`rgba(230,252,255,${p*.95})`);g.addColorStop(.55,rgba(p*.8));g.addColorStop(.88,rgba(p*.22));g.addColorStop(1,rgba(0));
  ctx.fillStyle=g;circle(x,y,r);ctx.fill();
  const count=fxLevel()===1?26:44;ctx.lineCap='round';
  for(let i=0;i<count;i++){
    const s=STREAMS[i],a=s.tilt+t*(7+15*p)*s.speed;
    ctx.beginPath();ctx.ellipse(x,y,r*s.scale,r*s.scale*s.flat,s.tilt+t*.5,a,a+s.length);
    ctx.strokeStyle=i%4===0?`rgba(240,255,255,${p*.72})`:rgba(p*(.22+(i%3)*.12));ctx.lineWidth=Math.max(1,r*(i%5===0?.035:.014));ctx.stroke();
  }
  for(let i=0;i<4;i++){
    const a=t*(i%2?-4:5)+i*1.7;ctx.beginPath();ctx.ellipse(x,y,r*(1.4+i*.12),r*.32,i*.6,a,a+2.4);ctx.strokeStyle=rgba(p*.6);ctx.lineWidth=r*.018;ctx.stroke();
  }
  motes(x,y,r,p,t,fxLevel()===1?15:32,true);
}
function bolt(x,y,ex,ey,seed,p=1,width=2){
  const dx=ex-x,dy=ey-y,len=Math.max(1,Math.hypot(dx,dy)),nx=-dy/len,ny=dx/len,pts=[];
  for(let j=0;j<=9;j++){const u=j/9,n=Math.sin(seed*13.17+j*17.1)*Math.sin(Math.PI*u)*len*.12;pts.push({x:x+dx*u+nx*n,y:y+dy*u+ny*n});}
  const path=()=>{ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.stroke();};
  ctx.strokeStyle=rgba(p*.25);ctx.lineWidth=width*5;path();ctx.strokeStyle=rgba(p*.9);ctx.lineWidth=width*2;path();ctx.strokeStyle=`rgba(240,250,255,${p})`;ctx.lineWidth=width*.65;path();
  if(width>1.3){const q=pts[5];ctx.strokeStyle=rgba(p*.65);ctx.lineWidth=width*.6;line(q.x,q.y,q.x+nx*len*.25+dx*.2,q.y+ny*len*.25+dy*.2);}
}
function lightning(x,y,r,p,t){
  glow(x,y,r*.9,p*.8);const tick=Math.floor(t*26);
  for(let i=0;i<(fxLevel()===1?8:14);i++){const a=i*2.399+t*.8,d=r*(1.4+(i%4)*.3);bolt(x,y,x+Math.cos(a)*d,y+Math.sin(a)*d,tick+i*11,p,1.5+(i%3)*.5);}
  flare(x,y,r*.55,p);motes(x,y,r*1.1,p,t,24);
}
function fireball(x,y,r,p,t){
  glow(x,y,r,p);const g=ctx.createRadialGradient(x-r*.15,y-r*.2,1,x,y,r);g.addColorStop(0,`rgba(255,255,225,${p})`);g.addColorStop(.35,`rgba(255,220,130,${p})`);g.addColorStop(.8,rgba(p));g.addColorStop(1,rgba(0));ctx.fillStyle=g;circle(x,y,r);ctx.fill();
  for(let i=0;i<6;i++){const a=i*1.047+t*3;ctx.strokeStyle=rgba(p*.7);ctx.lineWidth=2;line(x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,x+Math.cos(a+.5)*r,y+Math.sin(a+.5)*r);}
}