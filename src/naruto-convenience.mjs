// Frequent preferences stay on this device; invite URLs contain only a room code.
const PREFS_KEY='shinobi-preferences-v1';
function applyPreferences(p){
 if(!p||typeof p!=='object')return;
 if(['easy','normal','hard'].includes(p.difficulty))$('duel-difficulty').value=p.difficulty;
 if(['1','2','3'].includes(p.quality))$('fx-quality').value=p.quality;
 if(typeof p.skeleton==='boolean')$('skeleton').checked=p.skeleton;
 if(typeof p.gentle==='boolean')$('gentle').checked=p.gentle;
 if(['standard','relaxed','generous'].includes(p.recognition))$('recognition-mode').value=p.recognition;
 showAIPace();
}
function savePreferences(){try{localStorage.setItem(PREFS_KEY,JSON.stringify({difficulty:$('duel-difficulty').value,quality:$('fx-quality').value,skeleton:$('skeleton').checked,gentle:$('gentle').checked,recognition:recognitionSettings().id}));}catch{note('설정은 현재 화면에 적용했습니다. 브라우저 저장은 사용할 수 없습니다.',!state.active);}}
try{applyPreferences(JSON.parse(localStorage.getItem(PREFS_KEY)||'null'));}catch{}
for(const id of ['duel-difficulty','fx-quality','skeleton','gentle','recognition-mode'])$(id).addEventListener('change',savePreferences);
$('reset-preferences').addEventListener('click',()=>{applyPreferences({difficulty:'normal',quality:'2',recognition:'relaxed',skeleton:false,gentle:matchMedia('(prefers-reduced-motion: reduce)').matches});savePreferences();note('난이도와 화면 설정을 기본값으로 돌렸습니다.');});
function roomCodeFrom(value){const text=String(value||'').trim();const simple=text.replace(/[\s-]/g,'').toUpperCase();if(/^[A-Z2-9]{6}$/.test(simple))return simple;try{const u=new URL(text);if(!['http:','https:'].includes(u.protocol))return '';const code=(u.searchParams.get('room')||'').toUpperCase();return /^[A-Z2-9]{6}$/.test(code)?code:'';}catch{return '';}}
function invitationUrl(){if(duel.mode!=='online'||!duel.room)return '';try{const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('room',duel.room);return u.href;}catch{return '';}}
async function copyInvitation(){const url=invitationUrl();if(!url)return;try{if(!navigator.clipboard?.writeText)throw Error('clipboard');await navigator.clipboard.writeText(url);$('duel-copy-invite').textContent='복사 완료';duelMessage('초대 링크를 복사했습니다. 친구에게 붙여 넣어주세요.');}catch{$('duel-invite-url').value=url;$('duel-invite-url').hidden=false;duelMessage('아래 초대 주소를 길게 누르거나 선택해서 복사하세요.');}}
$('duel-copy-invite').addEventListener('click',copyInvitation);
$('cancel-capture').addEventListener('click',()=>{if(!state.capture)return;state.capture=null;$('calibration-status').textContent='기록을 취소했습니다. 기존 등록값은 유지됩니다.';updateUI();});
$('duel-room-input').addEventListener('input',()=>{const code=roomCodeFrom($('duel-room-input').value);if(code)$('duel-room-input').value=code;});
$('duel-room-input').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();duelStart('online','join');}});
try{const code=roomCodeFrom(location.href);if(code){$('duel-room-input').value=code;note('초대받은 방 '+code+' · 코드로 참가를 누르면 연결됩니다.',true);}}catch{}

$('recognition-mode').addEventListener('change',()=>{state.sealObservation=null;state.sealCandidate=null;state.sealSince=0;note('손동작 판정을 바꿨습니다. 손을 풀었다가 다시 인을 맺어주세요.');});
$('add-pose-variant').addEventListener('click',()=>startCapture(900,true));
