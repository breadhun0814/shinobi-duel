const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),index=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert.equal(index,fs.readFileSync(path.join(root,'lesson7.html'),'utf8'));
assert.match(index,/id="start-camera"/);assert.match(index,/id="duel-ai"/);assert.match(index,/id="guide-skill-tabs"/);
assert.doesNotMatch(index,/http-equiv="refresh"|location\.replace|chatgpt\.site|cloudflare|\/api\/rooms|id="duel-create"|id="duel-join"|id="duel-room-input"|초대 링크|온라인 친구 대전/i);
assert.ok(fs.existsSync(path.join(root,'.nojekyll')));
console.log('PASS: GitHub Pages entry is the full game, with computer battles and no redirect or room backend.');
