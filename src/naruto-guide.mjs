// Skill selection and reference cards share the actual game seal definitions.
function palmExample(){return `<svg viewBox="0 0 100 110" aria-hidden="true"><g fill="#dcebef" stroke="#294c61" stroke-width="2.6" stroke-linejoin="round"><path d="M28 62V29Q28 20 35 20T42 29V51V14Q42 5 49 5T56 14V50V21Q56 12 63 12T70 21V52V32Q70 23 77 23T84 32V72Q84 93 68 103H43Q30 95 23 81L10 59Q5 50 12 46Q18 43 23 50Z"/><path d="M42 65Q56 54 71 64M42 79Q55 70 69 78" fill="none"/></g><circle cx="56" cy="77" r="14" fill="none" stroke="#6797b0" stroke-dasharray="3 3"/></svg>`;}
function jutsuGuideMarkup(s,progress=null){
 return `<header><span class="guide-symbol" aria-hidden="true">${s.icon}</span><div><h3>${s.name}</h3><p>${s.seals.length?s.seals.length+'개의 인 · 첫 인: '+sealName(s.seals[0]):'인 없이 사용 · 손바닥 펴기'}</p></div></header>`+
  (s.seals.length?`<ol class="guide-seals" aria-label="${s.name} 결인 순서">${s.seals.map((key,i)=>`<li class="guide-step ${progress!==null?(i<progress?'guide-done':i===progress?'guide-current':''):''}"><span class="guide-step-number">${i+1}${progress!==null?(i<progress?' · 완료':i===progress?' · 지금':''):i===0?' · 시작 인':''}</span>${sealThumb(key)}<strong>${SEALS[key].name}</strong><span class="guide-branch">${BRANCH[key]} · ${SEALS[key].kanji}</span></li>`).join('')}</ol>`:`<div class="guide-palm"><span>${palmExample()}</span><p>한 손바닥을 카메라 쪽으로 펴고<br>차크라가 모일 때까지 유지하세요.</p></div>`)+
  `<p class="guide-finish"><b>${s.mouth?'마지막 · 입 벌리기':'발동 안내'}</b>${s.finish}</p>`+
  (s.id==='shark'?'<p class="guide-hold-note">분신 교차 인도 포함돼요. 같은 인이 다시 나오면 앞의 순서를 끝낸 뒤 다시 맺으세요.</p>':'');
}
const guideSkillButtons=[];
function showJutsuGuide(index){
 if(!Number.isInteger(index)||!SKILLS[index])return;
 $('pinned-guide-content').innerHTML=jutsuGuideMarkup(SKILLS[index],state.skill===index?state.seq:0);
 guideSkillButtons.forEach((button,i)=>button.setAttribute('aria-pressed',String(index===i)));
}
SKILLS.forEach((s,i)=>{
 const card=document.createElement('article');card.className='jutsu-guide-card';card.innerHTML=jutsuGuideMarkup(s);$('jutsu-guide-grid').append(card);
 const button=document.createElement('button');button.type='button';button.className='guide-skill-button';button.setAttribute('aria-label',s.name+' 선택');button.setAttribute('aria-controls','pinned-guide-content');button.innerHTML=`<span aria-hidden="true">${s.icon}</span><span class="guide-button-copy"><b>${s.name.replace(/^(화둔|수둔|풍둔|토둔|뇌둔) · /,'')}</b><small>${s.seals.length?s.seals.map(k=>SEALS[k].name).join(' → '):'손바닥 펴기 · 인 없음'}</small></span>`;
 button.addEventListener('click',()=>{$('auto-skill').checked=false;selectSkill(i);});guideSkillButtons.push(button);$('guide-skill-tabs').append(button);
});
showJutsuGuide(0);
