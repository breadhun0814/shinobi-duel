const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),Core=require('./battle-core.cjs');
function createGameServer({root=__dirname,now=Date.now,rng=Math.random}={}){
 const rooms=new Map(),rates=new Map(),alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
 function code(){return Array.from(crypto.randomBytes(6),b=>alphabet[b%alphabet.length]).join('');}
 const token=()=>crypto.randomBytes(24).toString('hex');
 function snapshot(r,seat){r.revision=(r.revision||0)+1;return {room:r.code,seat,joined:r.tokens.map(Boolean),match:r.match,serverTime:now(),revision:r.revision,rematch:r.rematch};}
 function clean(){const t=now();for(const [k,r]of rooms){if(t-r.touched>15*60000)rooms.delete(k);}for(const[k,r]of rates)if(t-r.at>60000)rates.delete(k);}
 function reply(res,status,value){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(value));}
 async function body(req){let str='';for await(const chunk of req){str+=chunk;if(str.length>8192)throw Error('요청이 너무 큽니다.');}return JSON.parse(str||'{}');}
 const server=http.createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,'http://local');
   if(url.pathname.startsWith('/api/')){
    if(req.method!=='POST')return reply(res,405,{error:'POST만 허용합니다.'});
    if(req.headers.origin){let origin;try{origin=new URL(req.headers.origin);}catch{return reply(res,403,{error:'잘못된 접속 주소'});}if(origin.host!==req.headers.host&&origin.origin!==process.env.PUBLIC_ORIGIN)return reply(res,403,{error:'같은 게임 서버에서 접속하세요.'});}
    clean();const ip=req.socket.remoteAddress||'',rate=rates.get(ip)||{at:now(),n:0};if(now()-rate.at>10000){rate.at=now();rate.n=0;}if(++rate.n>250)return reply(res,429,{error:'잠시 후 다시 시도하세요.'});rates.set(ip,rate);
    const b=await body(req);
    if(url.pathname==='/api/rooms'){
     if(b.action==='create'){if(rooms.size>=200)return reply(res,503,{error:'대기실이 가득 찼습니다.'});let key;do{key=code();}while(rooms.has(key));const r={code:key,tokens:[token(),null],match:Core.create(now()),seen:[now(),0],touched:now(),rematch:[false,false],lastCommands:[0,0]};rooms.set(key,r);return reply(res,200,{...snapshot(r,0),token:r.tokens[0]});}
     if(b.action==='join'){const r=rooms.get(String(b.code||'').toUpperCase());if(!r)return reply(res,404,{error:'방 코드를 찾을 수 없습니다.'});if(r.tokens[1]||r.match.phase!=='waiting')return reply(res,409,{error:'이미 두 명이 참가한 방입니다.'});r.tokens[1]=token();r.seen[1]=now();r.touched=now();return reply(res,200,{...snapshot(r,1),token:r.tokens[1]});}
     return reply(res,400,{error:'방 만들기 또는 참가를 선택하세요.'});
    }
    const match=url.pathname.match(/^\/api\/rooms\/([A-Z2-9]{6})$/);if(!match)return reply(res,404,{error:'잘못된 방 주소'});const r=rooms.get(match[1]);if(!r)return reply(res,404,{error:'방이 만료되었습니다.'});const seat=r.tokens.findIndex(t=>t&&t===b.token);if(seat<0)return reply(res,403,{error:'참가 정보가 유효하지 않습니다.'});
    const t=now();r.seen[seat]=t;r.touched=t;Core.advance(r.match,t,rng);
    const other=1-seat;if(r.tokens[other]&&['countdown','active'].includes(r.match.phase)&&t-r.seen[other]>15000)Core.finish(r.match,seat,'disconnect',t);
    if(b.command!=='state'){
     if(!Number.isSafeInteger(b.seq)||b.seq<=r.lastCommands[seat])return reply(res,409,{error:'중복되거나 이전 요청입니다.',...snapshot(r,seat)});r.lastCommands[seat]=b.seq;
     if(b.command==='select'){if(!Core.select(r.match,seat,b.skill,t))return reply(res,400,{error:'잘못된 술법',...snapshot(r,seat)});}
     else if(b.command==='seal'){if(!Core.seal(r.match,seat,b.key,t))return reply(res,409,{error:'결인 순서가 다릅니다.',...snapshot(r,seat)});}
     else if(b.command==='cast'){const result=Core.castWithSeals(r.match,seat,b.skill,t);if(!result.ok)return reply(res,409,{error:result.error,...snapshot(r,seat)});}
     else if(b.command==='ready'){if(r.match.phase==='waiting'){r.match.players[seat].ready=true;if(r.tokens.every(Boolean)&&r.match.players.every(p=>p.ready))Core.start(r.match,t);}}
     else if(b.command==='rematch'){if(r.match.phase==='ended'&&r.tokens.every(Boolean)){r.rematch[seat]=true;if(r.rematch.every(Boolean)){r.match=Core.create(t);r.match.players.forEach(p=>p.ready=true);r.rematch=[false,false];Core.start(r.match,t);}}}
     else if(b.command==='leave'){r.tokens[seat]=null;Core.finish(r.match,other,'leave',t);}
     else return reply(res,400,{error:'지원하지 않는 명령입니다.'});
    }
    return reply(res,200,snapshot(r,seat));
   }
   if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end();}
   const file=['/','/index.html','/lesson7.html'].includes(url.pathname)?path.join(root,'lesson7.html'):null;if(!file){res.writeHead(404);return res.end('Not found');}
   if(!fs.existsSync(file)){res.writeHead(503);return res.end('Game file is not built.');}res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});if(req.method==='HEAD')return res.end();fs.createReadStream(file).pipe(res);
  }catch(error){if(!res.headersSent)reply(res,400,{error:'요청을 처리하지 못했습니다.'});else res.end();}
 });
 server.requestTimeout=15000;server.headersTimeout=15000;return server;
}
module.exports={createGameServer};
if(require.main===module){const port=Number(process.env.PORT)||8768,host=process.env.HOST||'127.0.0.1';createGameServer().listen(port,host,()=>console.log(`SHINOBI DUEL: http://127.0.0.1:${port}/lesson7.html\nOnline camera play from other computers requires an HTTPS host. No camera video is sent to the server.`));}
