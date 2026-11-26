const fs=require('node:fs'),path=require('node:path');const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const page=read('lesson7.html').replace('온라인은 같은 게임 서버에서 접속하세요. 다른 PC에서 카메라를 쓰려면 HTTPS 서버가 필요합니다. 영상은 전송하지 않습니다.','친구와 같은 사이트 주소를 열고 방 코드로 만나세요. 카메라 영상은 전송하지 않습니다.');
const api=read('worker/api.mjs').replace('export async function handleApi','async function handleApi');
const worker=read('battle-core.cjs')+'\nconst PAGE='+JSON.stringify(page)+';\n'+api+'\n'+read('worker/index.mjs');
fs.mkdirSync(path.join(root,'dist/server'),{recursive:true});fs.mkdirSync(path.join(root,'dist/.openai'),{recursive:true});fs.writeFileSync(path.join(root,'dist/server/index.js'),worker);fs.writeFileSync(path.join(root,'dist/server/package.json'),'{"type":"module"}\n');fs.copyFileSync(path.join(root,'.openai/hosting.json'),path.join(root,'dist/.openai/hosting.json'));console.log('Built Worker with D1 room storage.');
