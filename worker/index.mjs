export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname==='/healthz'){try{if(!env.DB)return json(503,{ok:false});await env.DB.prepare('SELECT code FROM duel_rooms LIMIT 1').first();return json(200,{ok:true,service:'shinobi-duel',storage:'d1'});}catch{return json(503,{ok:false});}}
  if(url.pathname.startsWith('/api/'))return handleApi(request,env,BattleCore);
  if(!['/','/index.html','/lesson7.html'].includes(url.pathname))return new Response('Not found',{status:404});
  if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
  return new Response(request.method==='HEAD'?null:PAGE,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(self), microphone=()'}});
 }
};
