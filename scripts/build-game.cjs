const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const image=p=>fs.readFileSync(path.join(root,'assets',p)).toString('base64');
const css=read('src/naruto-base.css').replace('__SEALS_IMAGE__',image('seals.jpg'))+read('src/naruto-layout.css')+read('src/naruto-duel.css')+read('src/naruto-flow.css')+read('src/naruto-weaver.css')+read('src/naruto-guide.css');
const head=read('src/head.html').replace('</head>','<style>'+css+'</style>\n</head>');
let body=read('src/shell.html');
body=body.replace('</details>\n  <footer',`<details style="margin-top:15px"><summary>한글 인 안내·결인 표 보기</summary><div class="reference-images"><img src="data:image/jpeg;base64,${image('korean.jpg')}" alt="열두 가지 인의 한글 손 모양 안내"><img src="data:image/jpeg;base64,${image('sequence.jpg')}" alt="술법별 결인 순서 참고표"></div></details></details>\n  <footer`);
const source=['battle-core.cjs','seal-router.cjs','seal-recognition.cjs','src/naruto-app.mjs','src/naruto-guide.mjs','src/effect-primitives.mjs','src/naruto-extra-fx.mjs','src/naruto-advanced-fx.mjs','src/naruto-battle.mjs','src/naruto-convenience.mjs','src/naruto-render.mjs'].map(read).join('\n');
const html=head+body+'\n<script type="module">\n'+source+'\n</script>\n</body>\n</html>\n';fs.writeFileSync(path.join(root,'lesson7.html'),html);fs.writeFileSync(path.join(root,'index.html'),html);console.log('Built 17 jutsu game.');
