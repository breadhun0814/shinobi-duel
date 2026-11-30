# SHINOBI DUEL

**게임 바로가기: [breadhun0814.github.io/shinobi-duel](https://breadhun0814.github.io/shinobi-duel/)**

카메라로 인을 맺고 17가지 술법을 사용하는 수련·컴퓨터 대전 게임입니다. GitHub Pages에서 게임을 직접 실행합니다. 컴퓨터의 판단, 체력·차크라, 공격 판정은 모두 브라우저 안에서 처리하며 별도 게임 서버나 데이터베이스가 필요하지 않습니다. 친구 대전과 방·초대 코드 기능은 제거했습니다.

## 플레이

1. 게임 주소를 Chrome 또는 Edge에서 엽니다. 설치나 GitHub 로그인은 필요하지 않습니다.
2. **내 인 등록·저장**에서 본인의 손 모양을 하나씩 등록하고 저장합니다. 나선환은 인 등록 없이 사용할 수 있습니다.
3. 카메라 수련 또는 **컴퓨터와 대결**을 시작합니다. 왼쪽에서 술법을 고른 뒤 표시된 인을 순서대로 맺습니다.
4. 입으로 발동하는 술법은 결인 뒤 입을 벌립니다. 카메라 없이 해보려면 **버튼으로 대전 체험**을 켭니다.

카메라는 시작 버튼을 누를 때만 사용합니다. 카메라 모델을 불러오려면 인터넷과 카메라 권한이 필요합니다. 영상·얼굴 사진은 서버로 보내지 않습니다. 인 등록값과 설정은 본인의 브라우저에 저장합니다.

이전 다른 사이트 주소에서 저장한 인은 GitHub Pages 주소로 자동 이전되지 않습니다. 새 주소에서 인을 다시 등록하세요.

## 술법과 편의 기능

- 나선환, 치도리, 호화구, 그림자분신술, 소환술, 수란파, 분신술, 봉선화, 대돌파, 토류벽, 물분신술, 그림자 흉내술, 용화, 수탄, 토룡탄, 위암, 수교탄.
- 왼쪽 기술 버튼에 결인 순서를 표시하고 큰 손 그림에서 현재 차례와 완료한 인을 구분합니다. 기술을 바꾸면 결인을 새로 시작합니다.
- 선택한 술법에 필요한 인을 기준으로 판정합니다. 표준·너그럽게·더 너그럽게 설정과 각 인의 편한 모양 추가를 지원합니다. 자동 기술 선택은 고급 설정의 선택 사항입니다.
- 쉬움·보통·어려움 난이도, 느린 공격 준비와 탄속, 공격 예고, 잠깐 쉬기와 재대결을 제공합니다. 인을 재등록하거나 다른 탭으로 이동하면 컴퓨터 대전이 일시정지됩니다.
- 나선환은 피해 5·재사용 10초, 그림자분신은 공격 한 번당 본체 피격 확률 1/3입니다.

## 소스 수정·로컬 확인

Node.js 22.13 이상에서 별도 패키지 설치 없이 실행합니다.

```text
node scripts/build-game.cjs
node tests/recognition.cjs
node tests/frontend.cjs
node tests/battle.cjs
node tests/static.cjs
node scripts/serve-static.cjs
```

로컬 미리보기는 `http://127.0.0.1:8768/shinobi-duel/`입니다. Windows에서는 `실행하기.cmd`로 빌드하고 미리보기를 켤 수 있습니다.

`src/`를 고친 뒤 빌드한 **루트 index.html도 함께 커밋**합니다. GitHub Pages는 main 브랜치의 루트에서 이 파일을 제공합니다. `.nojekyll`은 파일을 그대로 배포하도록 합니다. `lesson7.html`은 같은 게임의 로컬 빌드 결과이며 Git에 올리지 않습니다.

## 확인 범위

합성 손 특징과 모델로 17개 술법 선택·결인·이펙트 좌표, 인 등록과 설정 저장, 컴퓨터 난이도·일시정지·재대결을 검사합니다. 정적 배포 검사에서는 실제 게임이 index.html에 포함되고, 다른 게임 호스팅으로 이동하거나 방 서버를 호출하는 코드가 없는지 확인합니다. 실제 사람의 카메라 인식 정확도를 보장하는 검사는 아닙니다.

## 결인 참고

[기본 인](https://naruto.fandom.com/wiki/Hand_Seal), [용화](https://naruto.fandom.com/wiki/Fire_Release:_Dragon_Fire_Technique), [수탄](https://naruto.fandom.com/wiki/Water_Release:_Water_Bullet_Technique), [토룡탄](https://naruto.fandom.com/wiki/Earth_Release:_Earth_Dragon_Bullet), [위암](https://naruto.fandom.com/wiki/Lightning_Release:_False_Darkness), [수교탄](https://naruto.fandom.com/wiki/Water_Release:_Water_Shark_Bullet_Technique). 작품 장면에 따라 결인이 생략·변형될 수 있습니다.
