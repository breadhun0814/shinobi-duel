// SHINOBI LAB: 실제 인 등록 → 순서 판정 → 손/입 위치에서 술법 발동.
const SEALS={
 rat:{name:'쥐',kanji:'子',roman:'Ne',tip:'쥐 인. 참고 그림의 양손 위치를 따라 등록하세요.'},
 ox:{name:'소',kanji:'丑',roman:'Ushi',tip:'소 인. 수직 손과 수평 손의 모양이 카메라에 보이게 합니다.'},
 tiger:{name:'호랑이',kanji:'寅',roman:'Tora',tip:'호랑이 인. 편 손가락이 서로 겹쳐 가려지지 않게 합니다.'},
 hare:{name:'토끼',kanji:'卯',roman:'U',tip:'토끼 인. 참고 그림의 손가락 걸기 모양을 유지하세요.'},
 dragon:{name:'용',kanji:'辰',roman:'Tatsu',tip:'용 인. 깍지 낀 손을 카메라에서 구분할 수 있는 각도로 유지하세요.'},
 snake:{name:'뱀',kanji:'巳',roman:'Mi',tip:'뱀 인. 양손을 깍지 낀 실제 인을 등록하세요.'},
 horse:{name:'말',kanji:'午',roman:'Uma',tip:'말 인. 세운 검지와 나머지 손가락 모양이 보이게 합니다.'},
 ram:{name:'양',kanji:'未',roman:'Hitsuji',tip:'양 인. 호랑이·말 인과 구분되도록 손가락 배치를 확인하세요.'},
 monkey:{name:'원숭이',kanji:'申',roman:'Saru',tip:'원숭이 인. 위아래로 포갠 양손을 옆으로 조금 돌려 보여주세요.'},
 bird:{name:'새',kanji:'酉',roman:'Tori',tip:'새 인. 참고 그림의 접힌 손가락과 맞댄 손끝을 유지하세요.'},
 dog:{name:'개',kanji:'戌',roman:'Inu',tip:'개 인. 한 손 주먹 위를 다른 손바닥으로 덮습니다.'},
 boar:{name:'멧돼지',kanji:'亥',roman:'I',tip:'멧돼지 인. 참고 그림처럼 아래를 향한 손가락 방향을 보여주세요.'},
 clone:{name:'분신 교차 인',kanji:'十',roman:'Clone seal',tip:'양손 검지·중지를 세우고 서로 교차시켜 십자 인을 만드세요.'}
};
const SKILLS=[
 {id:'orb',name:'나선환',icon:'◉',color:'#66d9ff',rgb:[102,217,255],seals:[],finish:'인 없이 한 손바닥을 펴서 차크라를 모읍니다.',desc:'손바닥에서 회전하는 차크라. 기존의 강한 회전·팽창 효과를 유지했습니다.'},
 {id:'lightning',name:'치도리',icon:'ϟ',color:'#b8a1ff',rgb:[184,161,255],seals:['ox','hare','monkey'],finish:'소→토끼→원숭이 인을 완성하면 손에 번개가 모입니다.',desc:'축·묘·신의 대표 결인 순서로 손에 뇌둔 차크라를 집중합니다.'},
 {id:'fire',name:'화둔 · 호화구의 술',icon:'火',color:'#ff9b56',rgb:[255,155,86],seals:['snake','ram','monkey','boar','horse','tiger'],mouth:true,finish:'인을 완성한 뒤 얼굴이 보이는 상태에서 입을 벌리세요.',desc:'입에서 뻗는 불꽃과 거대한 화구. 실제 입 위치를 따라갑니다.'},
 {id:'clone',name:'그림자분신술',icon:'分',color:'#ffc879',rgb:[255,200,121],seals:['clone'],finish:'양손 손가락을 교차한 분신 인을 완성하세요.',desc:'교차 인 뒤 연막과 함께 양옆에 분신을 펼칩니다.'},
 {id:'summon',name:'소환술',icon:'召',color:'#c4a5ff',rgb:[196,165,255],seals:['boar','dog','bird','monkey','ram'],finish:'결인을 완성하면 손 아래에 소환진과 두꺼비 형상이 나타납니다.',desc:'해·술·유·신·미의 순서로 소환진을 엽니다. 손 모양만 사용합니다.'},
 {id:'water',name:'수둔 · 수란파',icon:'水',color:'#80dcff',rgb:[128,220,255],seals:['dragon','tiger','hare'],mouth:true,finish:'용→호랑이→토끼 인을 완성한 뒤 입을 벌리세요.',desc:'입에서 정면으로 뿜어지는 물줄기와 물방울 충격파.'},
 {id:'illusion',name:'분신술',icon:'幻',color:'#a7e5dd',rgb:[167,229,221],seals:['ram','snake','tiger'],finish:'양→뱀→호랑이 인을 완성하면 반투명 분신이 나타납니다.',desc:'보내주신 결인 표의 분신술. 십자 인의 그림자분신술과 구분합니다.'},
 {id:'phoenix',name:'화둔 · 봉선화의 술',icon:'炎',color:'#ffae55',rgb:[255,174,85],seals:['rat','tiger','dog','ox','hare','tiger'],mouth:true,finish:'결인 후 입을 벌리면 작은 화구를 연속으로 발사합니다.',desc:'일곱 개의 화구가 불꽃 꼬리를 그리며 앞으로 쏟아집니다.'},
 {id:'wind',name:'풍둔 · 대돌파',icon:'風',color:'#b7ffd8',rgb:[183,255,216],seals:['tiger','ox','dog','hare','snake'],mouth:true,finish:'결인을 완성한 뒤 입을 벌려 강풍을 방출하세요.',desc:'입에서 퍼지는 나선 기류와 회오리, 휘말리는 나뭇잎.'},
 {id:'wall',name:'토둔 · 토류벽',icon:'土',color:'#e6b785',rgb:[230,183,133],seals:['tiger','hare','boar','dog'],finish:'결인 완성 후 땅이 갈라지며 흙벽이 솟아오릅니다.',desc:'금이 간 돌벽과 돌기둥이 솟구치고 흙먼지와 파편이 튑니다.'},
 {id:'waterclone',name:'물분신술',icon:'澄',color:'#68ddff',rgb:[104,221,255],seals:['tiger'],finish:'호랑이 인을 유지하면 물기둥에서 분신이 나타납니다.',desc:'물결 속에서 나타난 두 분신이 다시 물방울로 흩어집니다.'},
 {id:'shadow',name:'그림자 흉내술',icon:'影',color:'#d4c5ff',rgb:[212,197,255],seals:['rat'],finish:'쥐 인을 유지하면 발밑의 그림자가 앞으로 뻗습니다.',desc:'검은 그림자 줄기가 갈라져 전진하고 목표를 둥글게 묶습니다.'}
];
SKILLS.push(
 {id:'dragonfire',name:'화둔 · 용화의 술',icon:'龍',color:'#ff783f',rgb:[255,120,63],seals:['snake','dragon','hare','tiger'],mouth:true,finish:'뱀→용→토끼→호랑이 인을 완성한 뒤 입을 벌려 불꽃을 뿜으세요.',desc:'집중된 불꽃 줄기가 휘감겨 전진하고 거대한 화염과 불씨로 터집니다.'},
 {id:'waterbullet',name:'수둔 · 수탄의 술',icon:'弾',color:'#54cfff',rgb:[84,207,255],seals:['tiger','ox','tiger','rat'],mouth:true,finish:'호랑이→소→호랑이→쥐 인을 완성한 뒤 입을 벌리세요.',desc:'회전하는 물탄이 입에서 날아가고 물보라와 여러 겹의 파문으로 폭발합니다.'},
 {id:'earthdragon',name:'토둔 · 토룡탄',icon:'岩',color:'#e2b16d',rgb:[226,177,109],seals:['ram','horse','dragon'],finish:'양→말→용 인을 완성하면 땅에서 솟은 용이 진흙탄 세 발을 쏩니다.',desc:'갈라진 땅에서 바위 용 머리가 솟아나 진흙탄과 돌 파편을 연속 발사합니다.'},
 {id:'gian',name:'뇌둔 · 위암',icon:'雷',color:'#a5b9ff',rgb:[165,185,255],seals:['snake'],mouth:true,finish:'뱀 인을 완성한 뒤 입을 벌려 번개 창을 발사하세요.',desc:'입에서 갈라진 번개 창과 전격 광선이 뻗고 전기 균열이 퍼집니다.'},
 {id:'shark',name:'수둔 · 수교탄의 술',icon:'鮫',color:'#50d9ed',rgb:[80,217,237],seals:['tiger','ox','dragon','hare','dog','bird','rat','clone','dragon','ram'],finish:'10개의 인을 순서대로 완성하면 손 앞의 물 소용돌이에서 상어가 발사됩니다.',desc:'물 소용돌이에서 거대한 상어가 돌진하고 지느러미, 기포와 물보라가 화면을 채웁니다.'}
);
const BRANCH={rat:'자',ox:'축',tiger:'인',hare:'묘',dragon:'진',snake:'사',horse:'오',ram:'미',monkey:'신',bird:'유',dog:'술',boar:'해',clone:'십자'};
const SEAL_EXAMPLES={
 rat:['한 손의 검지·중지를 위로 세우세요.','반대 손으로 세운 손가락을 감싸 그림의 모양을 만드세요.'],
 ox:['그림처럼 한 손은 세로, 다른 손은 가로로 놓으세요.','세운 손가락과 가로 손가락이 교차하는 부분을 보여주세요.'],
 tiger:['양손을 모으고 그림처럼 위쪽 손가락을 곧게 세우세요.','나머지 손가락은 접어 맞물리고, 세운 손끝을 보여주세요.'],
 hare:['한 손을 가로로 두고 다른 손의 손가락을 걸어주세요.','소 인과 다르게 걸린 손가락의 위치를 그림에 맞추세요.'],
 dragon:['양손 손가락을 깍지 끼워 모으세요.','윗부분의 손끝과 엄지 배치를 예시와 맞추고 살짝 돌려 보여주세요.'],
 snake:['양손 손가락을 깊게 깍지 끼워 맞잡으세요.','세운 손가락 없이 맞물린 손 전체가 보이게 유지하세요.'],
 horse:['양손 검지의 끝을 그림처럼 서로 맞대세요.','나머지 손가락을 맞물리며 위쪽의 꺾인 모양을 유지하세요.'],
 ram:['그림처럼 손을 포개고 위로 나온 손가락을 세우세요.','말·호랑이 인과 달라 보이도록 접힌 손가락 배치를 확인하세요.'],
 monkey:['양손을 가로로 포개어 그림의 손등·손바닥 방향을 맞추세요.','겹친 두 손의 경계가 보이도록 손을 조금 돌려주세요.'],
 bird:['양손을 모아 그림처럼 위쪽 손끝을 맞대세요.','나머지 손가락은 접고 삼각형으로 모인 손끝을 보여주세요.'],
 dog:['한 손은 주먹을 쥐고 가로로 놓으세요.','다른 손바닥을 펴서 주먹 위를 덮으세요.'],
 boar:['양손을 나란히 모아 손가락을 아래로 향하게 하세요.','위쪽의 엄지와 아래쪽 손가락 배치를 그림에 맞추세요.'],
 clone:['양손에서 검지·중지만 펴고 나머지는 접으세요.','두 쌍의 손가락이 십자가 모양으로 교차하도록 겹치세요.']
};
function cloneExample(){return `<svg class="clone-example" viewBox="0 0 220 220" role="img" aria-label="양손 검지와 중지를 교차하는 그림자분신 인 위치 안내"><rect width="220" height="220" rx="9" fill="#f6f9fc"/><g stroke="#24566f" stroke-width="3" fill="#ceebf4"><rect x="77" y="26" width="18" height="103" rx="9"/><rect x="98" y="19" width="18" height="110" rx="9"/><path d="M73 111Q63 115 63 139L71 173L78 198H117L126 162V129Q126 117 115 117H103V134H86V116Z"/><path d="M77 55H95M98 51H116M77 82H95M98 80H116M80 150H111" fill="none" opacity=".45"/></g><g stroke="#78558d" stroke-width="3" fill="#e8d9f0"><rect x="42" y="76" width="116" height="18" rx="9"/><rect x="37" y="98" width="121" height="18" rx="9"/><path d="M142 74Q157 67 171 77L200 85V126L169 139L144 134Q131 132 132 121V112H148V96H139Z"/><path d="M65 76V94M65 98V116M94 76V94M94 98V116M171 94V121" fill="none" opacity=".45"/></g><circle cx="98" cy="98" r="38" fill="none" stroke="#e0a433" stroke-width="2" stroke-dasharray="5 4"/><text x="110" y="213" text-anchor="middle" fill="#324553" font-size="11">검지·중지 두 쌍을 교차</text></svg>`;}
const REFERENCE_CELLS={bird:[0,0,139,156],boar:[153,0,146,156],dog:[305,0,146,156],dragon:[465,0,152,156],hare:[0,161,139,158],horse:[153,161,146,158],monkey:[305,161,146,158],ox:[465,161,152,158],ram:[0,323,139,158],rat:[153,323,146,158],snake:[305,323,146,158],tiger:[465,323,152,158]};
function sealThumb(key){const c=REFERENCE_CELLS[key];if(!c)return '<span class="seal-thumb clone-thumb">'+cloneExample()+'</span>';const[x,y,w,h]=c;return `<span class="seal-thumb" aria-hidden="true" style="background-size:${619/w*100}% ${496/h*100}%;background-position:${x/(619-w)*100}% ${y/(496-h)*100}%;aspect-ratio:${w}/${h}"></span>`;}
const $=id=>document.getElementById(id),video=$('cam'),canvas=$('board'),stage=$('stage');
const screenCtx=canvas.getContext('2d');let ctx=screenCtx;
const fxCanvas=document.createElement('canvas'),fxCtx=fxCanvas.getContext('2d');
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const rgba=(a=1)=>`rgba(${SKILLS[state.skill].rgb.join(',')},${clamp(a)})`,gentle=()=>$('gentle').checked,fxLevel=()=>Number($('fx-quality').value)||2;
const PROFILE_KEY='shinobi-seals-v1',MAX_PARTICLES=720;
const state={active:false,source:'demo',token:0,skill:0,phase:'seals',phaseTime:0,charge:0,readyAt:0,seq:0,lastSeal:null,lastSealAt:0,sealCandidate:null,sealSince:0,lastEventSeal:null,lastEventAt:0,detected:null,matchDistance:null,matchMargin:null,hands:[],face:null,faceAt:-Infinity,faceVideoTime:-1,faceInferAt:0,mouthTime:0,palmSince:0,palmHeld:false,handAt:-Infinity,videoTime:-1,inferAt:0,last:0,lastUI:0,raf:0,stream:null,model:null,faceModel:null,cameraReady:false,w:900,h:620,aim:{x:450,y:340,size:80},pointer:{x:.5,y:.56},shot:null,particles:[],rings:[],flash:0,shake:0,totalShots:0,impact:null,profiles:{},capture:null,setupMode:false};
Object.assign(state,{autoFlow:SealRouter.create(),registrationOnly:false,registrationAll:false});
$('auto-skill').checked=false;
$('save-profiles').checked=true;
$('gentle').checked=matchMedia('(prefers-reduced-motion: reduce)').matches;
function note(message,home=false){const e=$(home?'home-notice':'session-notice');e.textContent=message;e.hidden=!message;}
function persistProfiles(){if(!$('save-profiles').checked)return false;try{localStorage.setItem(PROFILE_KEY,JSON.stringify({version:1,profiles:state.profiles}));updateHomeProfiles();return true;}catch{note('브라우저에 저장하지 못했습니다. 현재 세션에서는 등록값을 사용할 수 있습니다.');return false;}}
function updateHomeProfiles(){const count=Object.keys(state.profiles).length;$('home-profile-count').textContent=`${count} / 13인 등록`;$('home-profile-status').textContent=count?'등록한 인으로 바로 수련·대전을 시작할 수 있어요.':'먼저 내 손 모양을 등록하세요. 나선환은 등록 없이 쓸 수 있어요.';}
function validProfiles(value){
 if(!value||typeof value!=='object')return {};const result={};
 for(const [key,variants] of Object.entries(value)){if(!Object.hasOwn(SEALS,key)||!Array.isArray(variants))continue;const safe=variants.filter(p=>p&&[1,2].includes(p.count)&&Array.isArray(p.mean)&&p.mean.length===p.count*63&&p.mean.every(Number.isFinite)&&Number.isFinite(p.limit)&&p.limit>=.04&&p.limit<=.3).slice(0,6);if(safe.length)result[key]=safe;}return result;
}
try{const saved=JSON.parse(localStorage.getItem(PROFILE_KEY)||'null');if(saved?.version===1){state.profiles=validProfiles(saved.profiles);$('save-profiles').checked=true;}}catch{}
function sealName(k){return SEALS[k]?`${BRANCH[k]}(${SEALS[k].name})`:'미확인';}
function sequenceText(s){return s.seals.length?s.seals.map(sealName).join(' → '):'인 없음 · 손바닥 차크라';}
function resetSequence(){Object.assign(state,{autoFlow:SealRouter.create(),sealObservation:null,sealCandidate:null,sealSince:0,seq:0,phase:SKILLS[state.skill].seals.length?'seals':'charge',phaseTime:0,charge:0,readyAt:0,mouthTime:0,palmSince:0,palmHeld:false,shot:null,particles:[],rings:[],impact:null,flash:0,shake:0,lastSealAt:0});fxCtx.clearRect(0,0,state.w,state.h);stage.style.transform='';renderSequence();}
function selectSkill(i,automatic=false){if(!SKILLS[i])return;state.capture=null;state.skill=i;resetSequence();if(!automatic){state.lastEventSeal=null;state.sealCandidate=null;state.sealObservation=null;if(state.active)$('auto-skill').checked=false;}document.documentElement.style.setProperty('--skill',SKILLS[i].color);$('skill-name').textContent=SKILLS[i].name;$('skill-desc').textContent=SKILLS[i].desc;$('skill-picker').value=String(i);$('gesture-guide').textContent=sequenceText(SKILLS[i]);$('finish-guide').textContent=SKILLS[i].finish;[...$('selector').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));showJutsuGuide(i);updateUI();duelSelected(i);}
SKILLS.forEach((s,i)=>{const option=document.createElement('option');option.value=String(i);option.textContent=s.name;$('skill-picker').append(option);const card=document.createElement('article');card.className='card';card.style.setProperty('--skill',s.color);card.innerHTML=`<span class="number">${String(i+1).padStart(2,'0')}</span><div class="symbol">${s.icon}</div><h3>${s.name}</h3><p>${s.desc}</p><div class="pose-tag">${sequenceText(s)}</div>`;$('catalog').append(card);const b=document.createElement('button');b.className='skill-button';b.style.setProperty('--skill',s.color);b.setAttribute('aria-pressed',String(i===0));b.innerHTML=`<span class="skill-top"><span class="symbol">${s.icon}</span><small>${String(i+1).padStart(2,'0')}</small></span><span>${s.name}</span>`;b.addEventListener('click',()=>selectSkill(i));$('selector').append(b);});
Object.entries(SEALS).forEach(([key,s])=>{const o=document.createElement('option');o.value=key;o.textContent=`${s.kanji} · ${sealName(key)} (${s.roman})`;$('calibration-seal').append(o);const box=document.createElement('div');box.innerHTML=`${sealThumb(key)}<b>${sealName(key)}</b><small>${s.roman}</small>`;$('seal-library').append(box);const b=document.createElement('button');b.className='btn small';b.textContent=s.kanji+' '+sealName(key);b.addEventListener('click',()=>{if(state.source==='demo')acceptSeal(key,performance.now(),true);});$('demo-seals').append(b);});
function renderProfiles(){const grid=$('profile-grid');grid.innerHTML='';for(const[k,s]of Object.entries(SEALS)){const b=document.createElement('button');b.className='profile '+(state.profiles[k]?'registered':'');b.textContent=`${s.kanji} ${s.name} ${state.profiles[k]?'✓':'·'}`;b.addEventListener('click',()=>chooseRegistration(k));grid.append(b);}updateHomeProfiles();}
function renderSequence(){const s=SKILLS[state.skill];$('sequence').innerHTML=s.seals.length?s.seals.map((k,i)=>`<div class="seal-step ${i<state.seq?'complete':i===state.seq?'current':''}">${sealThumb(k)}<b>${SEALS[k].kanji}</b><span>${sealName(k)}</span><small>${i<state.seq?'완료':i===state.seq?'다음 인':i+1}</small></div>`).join(''):'<div class="seal-step current"><b>旋</b><span>손바닥에 차크라</span><small>나선환은 인을 쓰지 않습니다.</small></div>';$('sequence-summary').textContent=s.seals.length?`${state.seq} / ${s.seals.length}`:'NO SEAL';const current=$('sequence').children[Math.min(state.seq,s.seals.length-1)];showJutsuGuide(state.skill);if(current&&Number.isFinite(current.offsetLeft))$('sequence').scrollTo({left:Math.max(0,current.offsetLeft-$('sequence').offsetLeft-8),behavior:gentle()?'instant':'smooth'});}
function calibrationTip(){const k=$('calibration-seal').value||'rat';$('calibration-tip').textContent=SEALS[k].tip;$('registration-example-title').textContent=sealName(k)+' 손동작 예시';$('registration-example-image').innerHTML=sealThumb(k);$('registration-example-image').setAttribute('aria-label',sealName(k)+' 인의 참고 손 모양');$('registration-example-steps').innerHTML=SEAL_EXAMPLES[k].map(step=>`<li>${step}</li>`).join('');}
function missingSeals(){return [...new Set(SKILLS[state.skill].seals)].filter(k=>!state.profiles[k]);}
function nextRegistration(){const order=state.registrationAll||!SKILLS[state.skill].seals.length?Object.keys(SEALS):[...new Set(SKILLS[state.skill].seals)],current=$('calibration-seal').value,start=order.indexOf(current),rotated=start<0?order:order.slice(start+1).concat(order.slice(0,start));return rotated.find(k=>k!==current&&!state.profiles[k])||null;}
function chooseRegistration(key){if(!Object.hasOwn(SEALS,key))return;const cancelled=!!state.capture;state.capture=null;$('calibration-seal').value=key;calibrationTip();$('calibration-status').textContent=(cancelled?'진행 중이던 기록을 취소했습니다. ':'')+(state.profiles[key]?`${sealName(key)} 인은 등록되어 있습니다. 잘못 맺었다면 이 인 다시 등록을 누르세요.`:`${sealName(key)} 인의 예시를 보고 현재 인 등록을 누르세요.`);updateUI();}
function prepareRegistration(scroll=false){
 const key=missingSeals()[0];$('calibration').open=true;
 if(key){$('calibration-seal').value=key;calibrationTip();$('calibration-status').textContent=`${sealName(key)} 인을 그림처럼 맺고 등록 버튼을 누르세요.`;}
 else $('calibration-status').textContent=SKILLS[state.skill].seals.length?'필요한 인이 모두 등록되어 있습니다. 수련 시작 버튼을 누르세요.':'나선환은 등록이 필요 없습니다. 다른 술법을 고르면 필요한 인을 안내합니다.';
 if(scroll)$('calibration').scrollIntoView({behavior:gentle()?'instant':'smooth',block:'nearest'});
}
function openRegistration(key=null,all=false){if(state.source!=='camera'){note('실제 등록에는 카메라가 필요합니다. 메인의 인 등록·저장을 눌러주세요.');return;}state.capture=null;duelPause('registration');state.setupMode=true;state.registrationAll=all;resetSequence();duelSelected(state.skill);document.body.classList.add('registering');$('calibration').hidden=false;$('calibration').open=true;chooseRegistration(key||Object.keys(SEALS).find(k=>!state.profiles[k])||'rat');$('registration-context').textContent=duelLive()?'컴퓨터 대전을 멈췄습니다. 천천히 다시 등록하고 복귀하세요.':'하나씩 등록하고 확인하세요. 자동으로 다음 인으로 넘어가지 않습니다.';updateUI();}
function closeRegistration(){duelResume('registration');state.capture=null;state.setupMode=false;state.registrationAll=false;document.body.classList.remove('registering');$('calibration').open=false;resetSequence();duelSelected(state.skill);state.lastEventSeal=state.detected;state.lastEventAt=performance.now();state.sealCandidate=null;state.sealObservation=null;updateUI();stage.focus({preventScroll:true});}
function beginTraining(){if(state.source!=='camera'||!state.cameraReady||state.capture)return false;closeRegistration();return true;}
async function registerFromHome(){if(state.active)return;const starting=startCamera();state.registrationOnly=true;openRegistration(null,true);$('mode-label').textContent='MY HAND SEALS';$('mode-hint').textContent='내 손에 맞춰 등록하고 저장한 뒤 게임을 시작하세요.';await starting;}
function saveRegistration(andTrain=false){if(state.capture)return;$('save-profiles').checked=true;if(!persistProfiles()){$('calibration-status').textContent='저장하지 못했습니다. 브라우저의 저장 공간 설정을 확인하세요. 현재 등록값은 유지됩니다.';return;}if(state.registrationOnly&&andTrain){state.registrationOnly=false;closeRegistration();$('mode-label').textContent='CAMERA TRAINING';$('mode-hint').textContent='저장한 인으로 바로 수련합니다. 첫 인을 맺어주세요.';}else if(state.registrationOnly){stop();note('내 인을 저장했습니다. 수련이나 대전을 시작하세요.',true);}else{closeRegistration();note('인 등록값을 저장했습니다. 손을 풀었다가 다시 인을 맺어주세요.');}}
function rms(a,b){if(a.length!==b.length)return Infinity;let sum=0;for(let i=0;i<a.length;i++)sum+=(a[i]-b[i])**2;return Math.sqrt(sum/a.length);}
// 손의 절대 위치와 거리는 정규화하지만 인을 구분하는 손의 방향과 두 손 간 위치는 보존합니다.
function handFeature(hands){
 if(!hands.length||hands.length>2)return null;const sorted=hands.slice().sort((a,b)=>a.raw[0].x-b.raw[0].x),cx=sorted.reduce((n,h)=>n+h.raw[0].x/sorted.length,0),cy=sorted.reduce((n,h)=>n+h.raw[0].y/sorted.length,0),scale=sorted.reduce((n,h)=>n+Math.hypot(h.raw[0].x-h.raw[9].x,h.raw[0].y-h.raw[9].y)/sorted.length,0);if(scale<.025)return null;
 const values=sorted.flatMap(h=>h.raw.flatMap(p=>[(p.x-cx)/scale,(p.y-cy)/scale,p.z/scale*.5]));return values.every(Number.isFinite)?{count:hands.length,values}:null;
}
function matchSeal(feature,profiles=state.profiles){
 if(profiles===state.profiles&&state.active&&!state.setupMode&&!state.capture&&!$('auto-skill').checked&&SKILLS[state.skill].seals.length){const allowed=new Set(SKILLS[state.skill].seals);profiles=Object.fromEntries(Object.entries(profiles).filter(([key])=>allowed.has(key)));}
 return SealRecognition.match(feature,profiles,recognitionSettings().id);
}
function recognitionSettings(){return SealRecognition.settings($('recognition-mode').value);}
function startCapture(preparation=900,append=false){
 if(state.capture)return;
 if(!state.active||state.source!=='camera'||!state.cameraReady){$('calibration-status').textContent='카메라 모드를 시작한 뒤 실제 인을 보여주세요.';return;}
 state.setupMode=true;state.capture={key:$('calibration-seal').value||'rat',append:append===true,start:performance.now(),delay:Number.isFinite(preparation)?preparation:900,samples:[]};resetSequence();$('calibration-status').textContent=`${(state.capture.delay/1000).toFixed(1)}초 후 기록합니다. 예시처럼 인을 맺어주세요.`;
}
function captureFrame(feature,now){
 const c=state.capture;if(!c)return;const age=now-c.start;
 const delay=c.delay??900,end=delay+2000;if(age<delay){$('calibration-status').textContent=`${sealName(c.key)} 인 준비 · ${((delay-age)/1000).toFixed(1)}초 후 기록`;return;}if(age<=end){if(feature)c.samples.push(feature);$('calibration-status').textContent=`${sealName(c.key)} 인 기록 중 · ${Math.max(0,(end-age)/1000).toFixed(1)}초`;return;}
 const variants=[];for(const count of [1,2]){const xs=c.samples.filter(f=>f.count===count);if(xs.length<12)continue;const mean=xs[0].values.map((_,i)=>xs.reduce((sum,v)=>sum+v.values[i]/xs.length,0)),errors=xs.map(v=>rms(v.values,mean)),spread=errors.reduce((n,v)=>n+v/errors.length,0);if(spread>recognitionSettings().spread)continue;variants.push({count,mean,limit:clamp(spread*3+.055,.075,.20)});}
 state.capture=null;if(!variants.length){$('calibration-status').textContent='등록하지 못했습니다. 손 관절이 보이게 하고 같은 자세를 유지한 뒤 다시 등록하세요.';return;}
 for(const[k,ps]of Object.entries(state.profiles)){if(k===c.key)continue;for(const a of variants)for(const b of ps)if(a.count===b.count&&rms(a.mean,b.mean)<.065){$('calibration-status').textContent=`${sealName(k)} 인과 구분이 어렵습니다. 실제 손가락 모양과 카메라 각도를 확인하고 다시 등록하세요.`;return;}}
 const combined=c.append?[...(state.profiles[c.key]||[]),...variants]:variants;state.profiles[c.key]=[1,2].flatMap(count=>combined.filter(p=>p.count===count).slice(-3));persistProfiles();renderProfiles();$('calibration-status').textContent=`${sealName(c.key)} 인 ${c.append?'동작 범위 추가 완료. 기존 모양도 사용할 수 있습니다.':'등록 완료. 선택한 인을 그대로 유지합니다. 잘못 맺었다면 ‘이 인 다시 등록’을 누르세요.'} `+(nextRegistration()?'확인했으면 ‘다음 인’을 눌러 이동하세요.':SKILLS[state.skill].seals.length?'필요한 인을 모두 등록했다면 수련을 시작하세요.':'다른 인을 직접 선택해 등록할 수 있습니다.');updateUI();
}
function acceptSeal(key,now,simulated=false){
 if(duel.mode==='ai'&&duel.pauseReasons.size)return false;
 if(!Object.hasOwn(SEALS,key)||!state.active||state.capture||state.phase==='firing'||state.phase==='cooldown'||state.phase==='armed')return false;
 if(!simulated&&state.source==='demo')return false;
 if(state.setupMode)return false;
 if($('auto-skill').checked&&(state.seq===0||state.autoFlow.keys.length))return autoSeal(key,now,simulated);
 let s=SKILLS[state.skill];
 if(!simulated&&(state.setupMode||missingSeals().length))return false;
 if(!s.seals.length)return false;
 if(s.seals[state.seq]===key){state.seq++;state.lastSealAt=now;state.charge=state.seq/s.seals.length;if(state.seq===s.seals.length){state.phase='armed';state.readyAt=now;state.mouthTime=0;}renderSequence();duelSeal(key);updateUI();return true;}
 // 이전 인을 다시 보여도 건너뛰거나 처음부터 세지 않습니다.
 if(state.seq>0&&key===s.seals[state.seq-1])return false;
 $('sequence-status').textContent=`지금은 ${sealName(s.seals[state.seq])} 인 차례입니다.`;return false;
}
function autoSkills(simulated=false){return SKILLS.filter(s=>s.seals.length&&(simulated||state.source==='demo'||s.seals.every(k=>state.profiles[k])));}
function resolveAuto(skill,keys,now){const index=SKILLS.indexOf(skill);selectSkill(index,true);for(const key of keys){state.seq++;state.lastSealAt=now;duelSeal(key);}state.charge=state.seq/skill.seals.length;if(state.seq===skill.seals.length){state.phase='armed';state.readyAt=now;state.mouthTime=0;}renderSequence();updateUI();}
function autoSeal(key,now,simulated=false){if(state.autoFlow.keys.at(-1)===key)return false;const result=SealRouter.push(state.autoFlow,key,now,autoSkills(simulated));if(!result.accepted)return false;state.autoFlow=result.flow;state.charge=0;state.palmHeld=false;if(result.skill)resolveAuto(result.skill,result.flow.keys,now);else updateUI();return true;}
function tickAuto(now){if(!state.autoFlow.keys.length||state.setupMode)return;if(now-state.autoFlow.at>12000){resetSequence();return;}const key=state.source==='demo'?state.autoFlow.keys.at(-1):now-state.handAt<250?state.detected:null;const skill=SealRouter.held(state.autoFlow,key,now,autoSkills(),state.source==='demo'?state.autoFlow.at:state.sealCandidate===key?state.sealSince:now);if(skill)resolveAuto(skill,state.autoFlow.keys.slice(),now);}
function mapPoint(p){const vw=video.videoWidth||1280,vh=video.videoHeight||720,k=Math.max(state.w/vw,state.h/vh);return{x:(1-p.x)*vw*k-(vw*k-state.w)/2,y:p.y*vh*k-(vh*k-state.h)/2};}
function parseHand(raw,world){if(raw.length!==21||world?.length!==21||!raw.every(p=>[p.x,p.y,p.z].every(Number.isFinite)))return null;const points=raw.map(mapPoint),center=[0,5,9,13,17].reduce((a,i)=>({x:a.x+points[i].x/5,y:a.y+points[i].y/5}),{x:0,y:0}),size=dist(points[0],points[9]);if(size<12)return null;const f=[[5,6,8],[9,10,12],[13,14,16],[17,18,20]].map(([a,b,c])=>{const u=[world[b].x-world[a].x,world[b].y-world[a].y,world[b].z-world[a].z],v=[world[c].x-world[b].x,world[c].y-world[b].y,world[c].z-world[b].z],len=Math.hypot(...u)*Math.hypot(...v);return len>1e-8&&u.reduce((n,q,i)=>n+q*v[i],0)/len>.7;});return {raw,points,center,size,palm:f.every(Boolean)};}
function updateHandInput(hands,now){
 state.hands=hands;state.handAt=now;const f=handFeature(hands),m=matchSeal(f);state.detected=m?.key||null;state.matchDistance=m?.distance??null;state.matchMargin=m?.margin??null;
 if(state.capture){captureFrame(f,now);state.palmHeld=false;return;}
 state.sealObservation=SealRecognition.observe(state.sealObservation,state.detected,now,recognitionSettings().id);state.sealCandidate=state.sealObservation?.key||null;state.sealSince=state.sealObservation?.since??now;
 if(state.detected&&state.sealObservation?.ready&&(state.lastEventSeal!==state.detected||now-state.lastEventAt>12000)){acceptSeal(state.detected,now);state.lastEventSeal=state.detected;state.lastEventAt=now;}
 else if(!state.detected&&now-state.lastEventAt>250)state.lastEventSeal=null;
 // 나선환의 손바닥 충전은 결인 중에는 술법을 가로채지 않습니다.
 const palm=hands.filter(h=>h.palm).sort((a,b)=>b.size-a.size)[0];state.palmHeld=!!palm&&(!state.detected)&&(!SKILLS[state.skill].seals.length);
 if(!state.setupMode&&!state.autoFlow.keys.length&&$('auto-skill').checked&&palm&&!state.detected&&state.seq===0&&state.phase!=='firing'&&state.phase!=='cooldown'&&state.phase!=='armed'){if(!state.palmSince)state.palmSince=now;if(now-state.palmSince>400&&state.skill!==0)selectSkill(0,true);}else if(!palm)state.palmSince=0;
 const center=hands.length?hands.reduce((a,h)=>({x:a.x+h.center.x/hands.length,y:a.y+h.center.y/hands.length}),{x:0,y:0}):null;
 if(palm&&state.skill===0){state.aim={...palm.center,size:palm.size};}else if(center){state.aim={...center,size:hands.reduce((n,h)=>n+h.size/hands.length,0)};}
}
function inferHands(now){if(!state.cameraReady||video.readyState<2||video.currentTime===state.videoTime||now-state.inferAt<1000/20)return;state.videoTime=video.currentTime;state.inferAt=now;try{const r=state.model.detectForVideo(video,now);updateHandInput(r.landmarks.map((p,i)=>parseHand(p,r.worldLandmarks?.[i])).filter(Boolean),now);}catch{stop('손 인식이 중단되었습니다. 다시 시작해주세요.');}}
function parseFace(points,blendshapes,now){
 if(!points||points.length<292)return null;const ids=[13,14,61,291,1,234,454,10,152];if(ids.some(i=>!points[i]||![points[i].x,points[i].y,points[i].z].every(Number.isFinite)))return null;
 const mouth=mapPoint({x:(points[13].x+points[14].x)/2,y:(points[13].y+points[14].y)/2}),width=dist(mapPoint(points[61]),mapPoint(points[291])),gap=dist(mapPoint(points[13]),mapPoint(points[14])),jaw=blendshapes?.find(b=>b.categoryName==='jawOpen')?.score||0;
 const left=mapPoint(points[234]),right=mapPoint(points[454]),top=mapPoint(points[10]),bottom=mapPoint(points[152]),faceWidth=dist(left,right);if(faceWidth<25||width<5)return null;
 return {mouth,width:faceWidth,height:dist(top,bottom),x:(left.x+right.x)/2,y:(top.y+bottom.y)/2,open:jaw>.20||gap/width>.14,rawBox:{left:Math.min(points[234].x,points[454].x),right:Math.max(points[234].x,points[454].x),top:points[10].y,bottom:points[152].y},time:now};
}
function inferFace(now){if(!state.faceModel||video.readyState<2||video.currentTime===state.faceVideoTime||now-state.faceInferAt<1000/12)return;state.faceInferAt=now;state.faceVideoTime=video.currentTime;try{const r=state.faceModel.detectForVideo(video,now);state.face=parseFace(r.faceLandmarks?.[0],r.faceBlendshapes?.[0]?.categories,now);state.faceAt=state.face?now:-Infinity;}catch{state.face=null;state.faceAt=-Infinity;note('얼굴 추적이 중단되었습니다. 정지 후 다시 시작하세요. 나선환·치도리는 계속 사용할 수 있습니다.');state.faceModel?.close();state.faceModel=null;}}
function faceFresh(now){return state.source==='demo'||!!state.face&&now-state.faceAt<260;}
function resize(){const r=stage.getBoundingClientRect();if(!r.width)return;state.w=r.width;state.h=r.height;const d=Math.min(devicePixelRatio||1,1.6);canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);fxCanvas.width=canvas.width;fxCanvas.height=canvas.height;screenCtx.setTransform(d,0,0,d,0,0);fxCtx.setTransform(d,0,0,d,0,0);state.aim={x:r.width*.5,y:r.height*.56,size:r.height*.16};state.face=null;state.faceAt=-Infinity;state.hands=[];state.handAt=-Infinity;state.palmHeld=false;}
new ResizeObserver(resize).observe(stage);
function enter(source){state.active=true;state.source=source;state.setupMode=false;state.registrationOnly=false;state.registrationAll=false;$('auto-skill').checked=false;document.body.classList.remove('registering');$('calibration').hidden=true;state.token++;Object.assign(state,{last:0,inferAt:0,videoTime:-1,faceVideoTime:-1,faceInferAt:0,handAt:-Infinity,faceAt:-Infinity,face:null,hands:[],detected:null,lastEventSeal:null,sealCandidate:null,totalShots:0,capture:null,pointer:{x:.5,y:.56}});$('home').hidden=true;$('session').hidden=false;$('demo-tools').hidden=source!=='demo';$('loading').hidden=source==='demo';note('');$('home-notice').hidden=true;$('mode-label').textContent=source==='demo'?'SEAL PRACTICE':'CAMERA TRAINING';$('mode-hint').textContent=source==='demo'?'인 버튼으로 순서와 효과를 연습합니다.':'필요한 인을 등록한 뒤 실제 손으로 순서대로 맺으세요.';resize();resetSequence();if(state.setupMode)prepareRegistration();updateUI();state.raf=requestAnimationFrame(loop);stage.focus({preventScroll:true});$('session').scrollIntoView({block:'start',behavior:'instant'});}
function releaseCamera(){state.cameraReady=false;state.stream?.getTracks().forEach(t=>t.stop());state.stream=null;video.srcObject=null;video.hidden=true;for(const key of ['model','faceModel']){state[key]?.close();state[key]=null;}}
function stop(message=''){duelLeave();state.active=false;state.token++;cancelAnimationFrame(state.raf);releaseCamera();state.capture=null;state.setupMode=false;state.registrationOnly=false;document.body.classList.remove('registering');$('calibration').open=false;$('calibration').hidden=true;updateHomeProfiles();resetSequence();$('loading').hidden=true;$('session').hidden=true;$('home').hidden=false;if(message)note(message,true);$('start-camera').focus({preventScroll:true});}
function timeout(p,ms,message){let timer;return Promise.race([p,new Promise((_,rej)=>{timer=setTimeout(()=>rej(new Error(message)),ms);})]).finally(()=>clearTimeout(timer));}
async function startCamera(){
 if(state.active)return;enter('camera');const token=state.token;let stream;
 try{
  if(!navigator.mediaDevices?.getUserMedia)throw new Error('Chrome 또는 Edge의 localhost/HTTPS 주소에서 실행해주세요.');
  $('loading-text').textContent='카메라 권한을 허용해주세요.';const pending=navigator.mediaDevices.getUserMedia({video:{width:{ideal:960},height:{ideal:720},facingMode:'user'},audio:false});let expired=false;pending.then(s=>{if(expired||token!==state.token)s.getTracks().forEach(t=>t.stop());},()=>{});
  try{stream=await timeout(pending,25000,'카메라 응답이 없습니다. Chrome의 카메라 권한 창을 확인해주세요.');}catch(e){expired=true;throw e;}if(token!==state.token)return;
  state.stream=stream;video.srcObject=stream;await timeout(video.play(),15000,'카메라 영상 재생이 지연되었습니다.');if(token!==state.token)return;video.hidden=false;
  $('loading-text').textContent='손·얼굴 모델을 불러오는 중입니다.';
  const {FilesetResolver,HandLandmarker,FaceLandmarker}=await timeout(import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs'),25000,'손·얼굴 라이브러리를 내려받지 못했습니다.');if(token!==state.token)return;
  const vision=await timeout(FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'),25000,'인식 엔진을 불러오지 못했습니다.');if(token!==state.token)return;
  const load=async(key,create)=>{let expired=false;const p=create();p.then(m=>{if(expired||token!==state.token)m.close();else state[key]=m;},()=>{});try{return await timeout(p,35000,'모델 로딩 시간이 초과되었습니다.');}catch(e){expired=true;throw e;}};
  const [hand,face]=await Promise.allSettled([
   load('model',()=>HandLandmarker.createFromOptions(vision,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'},runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.55,minHandPresenceConfidence:.55,minTrackingConfidence:.55})),
   load('faceModel',()=>FaceLandmarker.createFromOptions(vision,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'},runningMode:'VIDEO',numFaces:1,outputFaceBlendshapes:true,minFaceDetectionConfidence:.55,minFacePresenceConfidence:.55,minTrackingConfidence:.55}))
  ]);if(token!==state.token)return;if(hand.status==='rejected')throw hand.reason;
  state.cameraReady=true;$('loading').hidden=true;state.last=0;if(face.status==='rejected')note('얼굴 모델을 불러오지 못했습니다. 입에서 나오는 술법은 정지 후 다시 시작해주세요. 손 술법은 사용할 수 있습니다.');
  stream.getVideoTracks()[0].addEventListener('ended',()=>{if(token===state.token)stop('카메라 연결이 끊어졌습니다. 다시 시작해주세요.');});
 }catch(e){if(token!==state.token)return;const map={NotAllowedError:'카메라 권한이 거절되었습니다. Chrome에서 이 사이트의 카메라 사용을 허용한 뒤 다시 시작해주세요.',NotFoundError:'카메라를 찾지 못했습니다.',NotReadableError:'카메라를 다른 앱에서 사용 중일 수 있습니다.'};stop(map[e.name]||e.message);}
}
$('skill-picker').addEventListener('change',()=>{const i=Number($('skill-picker').value);if(Number.isInteger(i)&&i>=0&&i<SKILLS.length)selectSkill(i);});
$('start-camera').addEventListener('click',startCamera);$('start-demo').addEventListener('click',()=>{if(!state.active)enter('demo');});$('stop').addEventListener('click',()=>stop());$('reset-sequence').addEventListener('click',()=>{resetSequence();state.lastEventSeal=null;state.sealCandidate=null;state.sealObservation=null;});
$('capture-seal').addEventListener('click',startCapture);$('retry-seal').addEventListener('click',startCapture);$('next-registration').addEventListener('click',()=>{if(state.capture||!state.profiles[$('calibration-seal').value])return;const next=nextRegistration();if(next){chooseRegistration(next);startCapture(2000);}});$('calibration-seal').addEventListener('change',()=>chooseRegistration($('calibration-seal').value));
$('register-needed').addEventListener('click',()=>{const key=missingSeals()[0];if(key)chooseRegistration(key);else $('calibration-status').textContent='이 술법에 필요한 인은 모두 등록되어 있습니다.';});
$('home-register').addEventListener('click',registerFromHome);
$('open-calibration').addEventListener('click',()=>openRegistration(null,true));
$('quick-register').addEventListener('click',()=>openRegistration(SKILLS[state.skill].seals[state.seq]||state.autoFlow.keys.at(-1)||state.detected||$('calibration-seal').value));
$('save-registration').addEventListener('click',()=>saveRegistration());$('save-and-train').addEventListener('click',()=>saveRegistration(true));
$('cancel-registration').addEventListener('click',()=>{if(state.registrationOnly)stop();else closeRegistration();});
$('auto-return').addEventListener('click',()=>{ $('auto-skill').checked=true;resetSequence();duelSelected(state.skill);updateUI();});
$('auto-skill').addEventListener('change',()=>{resetSequence();duelSelected(state.skill);updateUI();});
$('begin-registration').addEventListener('click',()=>openRegistration(null,true));$('begin-training').addEventListener('click',beginTraining);$('finish-registration').addEventListener('click',beginTraining);
$('save-profiles').addEventListener('change',()=>{if($('save-profiles').checked)persistProfiles();else{try{localStorage.removeItem(PROFILE_KEY);}catch{}}});
$('clear-profiles').addEventListener('click',()=>{state.profiles={};state.capture=null;try{localStorage.removeItem(PROFILE_KEY);}catch{}renderProfiles();resetSequence();state.setupMode=state.source==='camera';updateUI();$('calibration-status').textContent='등록값을 지웠습니다. 필요한 인부터 다시 등록하세요.';});
$('demo-next').addEventListener('click',()=>{if(state.source!=='demo')return;const s=SKILLS[state.skill];if(s.seals[state.seq])acceptSeal(s.seals[state.seq],performance.now(),true);});
$('demo-mouth').addEventListener('click',()=>{if(state.source==='demo')cast();});$('fire').addEventListener('click',()=>cast());
$('tracking-toggle').addEventListener('pointerdown',e=>e.stopPropagation());
stage.addEventListener('pointermove',e=>{if(state.source!=='demo')return;const r=stage.getBoundingClientRect();state.pointer={x:clamp((e.clientX-r.left)/r.width),y:clamp((e.clientY-r.top)/r.height)};});stage.addEventListener('pointerdown',()=>{stage.focus({preventScroll:true});cast();});
window.addEventListener('keydown',e=>{if(!state.active)return;if(e.code==='Escape'){stop();return;}if(e.target.matches('input,select,textarea'))return;if(e.code==='Backspace'){e.preventDefault();resetSequence();state.lastEventSeal=null;state.sealCandidate=null;state.sealObservation=null;}else if(/^[1-9]$/.test(e.key))selectSkill(Number(e.key)-1);else if(e.key==='0')selectSkill(9);else if(e.code==='Space'&&!e.target.matches('button')){e.preventDefault();if(!e.repeat)cast();}});
window.addEventListener('pagehide',()=>{state.active=false;state.token++;cancelAnimationFrame(state.raf);releaseCamera();});window.addEventListener('pageshow',e=>{if(e.persisted)stop();});
document.addEventListener('visibilitychange',()=>{state.last=0;state.handAt=-Infinity;state.faceAt=-Infinity;state.palmHeld=false;state.mouthTime=0;state.sealCandidate=null;state.sealObservation=null;});
