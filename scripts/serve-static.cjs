// Local preview only. Production serves index.html directly on GitHub Pages.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),port=Number(process.env.PORT)||8768;
http.createServer((req,res)=>{
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end('Method not allowed');return;}
 let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{res.writeHead(400);res.end('Bad URL');return;}
 pathname=pathname.replace(/^\/shinobi-duel(?=\/)/,'');
 const file=['/','/index.html','/lesson7.html'].includes(pathname)?path.join(root,'index.html'):null;
 if(!file||!fs.existsSync(file)){res.writeHead(404);res.end('Not found');return;}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'});
 if(req.method==='HEAD')res.end();else fs.createReadStream(file).pipe(res);
}).listen(port,'127.0.0.1',()=>console.log('SHINOBI DUEL preview: http://127.0.0.1:'+port+'/shinobi-duel/'));
