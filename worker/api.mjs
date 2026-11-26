// The database owns each room. Compare-and-swap prevents lost updates across Workers.
const ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const json=(status,data)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
const roomCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>ALPHABET[b%32]).join('');
const memberToken=()=>hex(crypto.getRandomValues(new Uint8Array(24)));
function publicRoom(r,seat,time){return {room:r.code,seat,joined:r.tokens.map(Boolean),match:r.match,serverTime:time,revision:r.revision,rematch:r.rematch};}
async function input(request){let length=0,parts=[];const reader=request.body?.getReader();if(!reader)return {};try{for(;;){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>8192){await reader.cancel();throw Error('large');}parts.push(value);}}finally{reader.releaseLock();}const all=new Uint8Array(length);let offset=0;for(const part of parts){all.set(part,offset);offset+=part.length;}const result=JSON.parse(new TextDecoder().decode(all)||'{}');if(!result||Array.isArray(result)||typeof result!=='object')throw Error('input');return result;}
async function rateLimit(request,db,time){const ip=request.headers.get('CF-Connecting-IP')||'local-preview',key=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ip)))),bucket=Math.floor(time/10000);const row=await db.prepare('INSERT INTO duel_rates (key,bucket,hits) VALUES (?1,?2,1) ON CONFLICT(key) DO UPDATE SET hits=CASE WHEN bucket=?2 THEN hits+1 ELSE 1 END,bucket=?2 RETURNING hits').bind(key,bucket).first();return row.hits<=250;}
function applyCommand(r,seat,b,t,Core,rng){
 const other=1-seat;r.seen[seat]=t;r.touched=t;Core.advance(r.match,t,rng);
 if(r.tokens[other]&&['countdown','active'].includes(r.match.phase)&&t-r.seen[other]>15000)Core.finish(r.match,seat,'disconnect',t);
 if(b.command==='state')return null;
 if(!Number.isSafeInteger(b.seq)||b.seq<=r.lastCommands[seat])return [409,'중복되거나 이전 요청입니다.'];r.lastCommands[seat]=b.seq;
 if(b.command==='select'){if(!Core.select(r.match,seat,b.skill,t))return [400,'잘못된 술법입니다.'];}
 else if(b.command==='seal'){if(!Core.seal(r.match,seat,b.key,t))return [409,'결인 순서가 다릅니다.'];}
 else if(b.command==='cast'){const result=Core.castWithSeals(r.match,seat,b.skill,t);if(!result.ok)return [409,result.error];}
 else if(b.command==='ready'){if(r.match.phase==='waiting'){r.match.players[seat].ready=true;if(r.tokens.every(Boolean)&&r.match.players.every(p=>p.ready))Core.start(r.match,t);}}
 else if(b.command==='rematch'){if(r.match.phase==='ended'&&r.tokens.every(Boolean)){r.rematch[seat]=true;if(r.rematch.every(Boolean)){r.match=Core.create(t);r.match.players.forEach(p=>p.ready=true);r.rematch=[false,false];Core.start(r.match,t);}}}
 else if(b.command==='leave'){r.tokens[seat]=null;Core.finish(r.match,other,'leave',t);}
 else return [400,'지원하지 않는 명령입니다.'];return null;
}
export async function handleApi(request,env,Core,{now=Date.now,rng=Math.random}={}){
 const url=new URL(request.url),db=env.DB;if(!db)return json(503,{error:'대전 서버를 준비 중입니다. 잠시 후 다시 접속하세요.'});
 if(request.method!=='POST')return json(405,{error:'POST만 허용합니다.'});
 const origin=request.headers.get('Origin');if(origin&&origin!==url.origin&&origin!==env.PUBLIC_ORIGIN)return json(403,{error:'같은 게임 사이트에서 접속하세요.'});
 try{
  let b;try{b=await input(request);}catch{return json(400,{error:'요청 형식 또는 크기를 확인하세요.'});}
  const time=now();if(!await rateLimit(request,db,time))return json(429,{error:'요청이 너무 빠릅니다. 잠시 후 다시 시도하세요.'});
  if(url.pathname==='/api/rooms'&&b.action==='create'){
   await db.prepare('DELETE FROM duel_rooms WHERE code IN (SELECT code FROM duel_rooms WHERE touched < ?1 LIMIT 50)').bind(time-900000).run();
   await db.prepare('DELETE FROM duel_rates WHERE key IN (SELECT key FROM duel_rates WHERE bucket < ?1 LIMIT 50)').bind(Math.floor(time/10000)-6).run();
   for(let attempt=0;attempt<4;attempt++){const code=roomCode(),token=memberToken(),r={code,tokens:[token,null],match:Core.create(time),seen:[time,0],touched:time,rematch:[false,false],lastCommands:[0,0],revision:1};
    const result=await db.prepare('INSERT OR IGNORE INTO duel_rooms (code,data,version,touched) SELECT ?1,?2,0,?3 WHERE (SELECT COUNT(*) FROM duel_rooms WHERE touched>=?4)<200').bind(code,JSON.stringify(r),time,time-900000).run();if(result.meta.changes===1)return json(200,{...publicRoom(r,0,time),token});
   }return json(503,{error:'대기실이 가득 찼습니다. 잠시 후 다시 시도하세요.'});
  }
  const joining=url.pathname==='/api/rooms'&&b.action==='join',route=url.pathname.match(/^\/api\/rooms\/([A-Z2-9]{6})$/),code=joining?String(b.code||'').toUpperCase():route?.[1];if(!code||!/^[A-Z2-9]{6}$/.test(code))return json(400,{error:'방 코드 6자리를 확인하세요.'});
  for(let attempt=0;attempt<8;attempt++){
   const row=await db.prepare('SELECT data,version,touched FROM duel_rooms WHERE code=?1').bind(code).first(),t=now();if(!row||row.touched<t-900000)return json(404,{error:'방을 찾을 수 없거나 만료되었습니다.'});const r=JSON.parse(row.data);let seat,token,error;
   if(joining){if(r.tokens[1]||r.match.phase!=='waiting')return json(409,{error:'이미 두 명이 참가한 방입니다.'});seat=1;token=memberToken();r.tokens[1]=token;r.seen[1]=t;r.touched=t;}
   else{seat=r.tokens.findIndex(v=>v&&v===b.token);if(seat<0)return json(403,{error:'참가 정보가 유효하지 않습니다.'});error=applyCommand(r,seat,b,t,Core,rng);}
   r.revision++;
   const result=await db.prepare('UPDATE duel_rooms SET data=?1,version=version+1,touched=?2 WHERE code=?3 AND version=?4').bind(JSON.stringify(r),r.touched,code,row.version).run();
   if(result.meta.changes===1)return json(error?.[0]||200,{...publicRoom(r,seat,t),...(token?{token}:{}),...(error?{error:error[1]}:{})});
  }
  return json(409,{error:'동시에 요청이 겹쳤습니다. 잠시 후 다시 시도하세요.'});
 }catch(error){console.error('duel_database_request_failed',error?.name||'Error');return json(503,{error:'대전 서버 연결이 지연됩니다. 잠시 후 다시 시도하세요.'});}
}
