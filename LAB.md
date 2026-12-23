# 실험 하나 넣는 법

이 문서는 UI 실험실에 실험을 넣는 사람과 에이전트가 함께 따르는 규칙이다.

## 이 블로그가 무엇인가

- 컨셉: UI 실험을 모아 두는 서랍장. 서랍 하나가 실험 하나다.
- 다녀간 사람에게 남길 인상(주인의 말): "이 사람 진짜 감각적인 UI/UX에 관심이 많구나". 잘 만든 결과물을 자랑하는 곳이 아니라, 눈에 들어온 상호작용을 직접 만들어 보며 파고드는 사람의 서랍이다. 여러 시도를 꾸준히 한다는 것도 함께 보여야 한다.
- 그래서 실험마다 세 가지가 보여야 한다: 무엇이 눈에 들어왔는지(`why`), 손에 닿는 느낌을 어떻게 만들었는지(`how`), 아직 마음에 걸리는 것(`fix`).
- 블로그의 틀은 조용하다(어두운 서랍장). 색과 움직임은 서랍 안의 실험에만 있다.
- 서랍은 한 번 누르면 끝난다. 열린 그 자리에서 바로 만질 수 있고, 메모도 그 자리에서 읽힌다. 다른 페이지로 보내지 않는다.
- 주인이 거절한 것: 정돈만 한 템플릿("전혀 디자인틱하지 않다"), 기본 서체를 키우기만 한 것("너무 투박해"), 안내문 말투("너무 설명이 ai 틱함").

## 실험 하나는 두 곳에 있다

1. `demos/<key>/index.html`: 실제로 도는 실험. 파일 하나, 빌드 없는 순수 HTML/CSS/JS.
2. `lab/experiments.js` 의 항목 하나: 서랍 앞판과 메모.

```js
{no:5,key:'zip',title:'Zip to confirm',sub:'Slide to confirm, as a zipper',date:'2026-12-23',bg:'#c8431f',band:120,
 what:'One line. What it is.',
 why:'One line. What about the interaction caught your eye.',
 how:'Two sentences at most. How it works.',   // 길어지면 문단 배열 ['...','...'] 로 써도 된다
 steps:['What you tried first.','Why you changed.'],   // 선택. "How it got here" 로 나온다
 fix:'One line. What still bothers you.',
 ref:{title:'원작 제목',by:'만든 사람',url:'원문 주소',via:'https://recent.design/i/<id>-<slug>'}},
```

- `no`: 지금 가장 큰 번호에 1을 더한다. 큰 번호가 맨 위에 나온다. 항목은 배열 맨 앞에 넣는다.
- `key`: 영문 소문자와 하이픈. 폴더 이름이자 주소(`/#key`)다.
- `title` 은 짧은 이름, `sub` 는 앞판에 나오는 한 줄(40자 안쪽).
- `bg`: 무대 배경색. 불러오는 동안 보인다. `band`: 닫힌 서랍에서 보일 띠의 높이(px, 80~140).
- `ref`: 참고한 원작이 있으면 반드시 적는다. `via` 로 이미 쓴 원작을 가려낸다.
- 휴대폰 화면 여러 개를 나란히 보여 주는 서랍(001)은 `screens` 를 쓰는 다른 형식이다. 새로 만들 때는 위 형식을 쓴다.

## 무대 규격

- 실험은 iframe 안에서 돈다. 폭 100%, 높이 100vh 를 꽉 채우고 스크롤이 생기지 않는다. 기준 크기는 1440×460 과 390×460 이다.
- 서랍이 닫혀 있으면 세로 가운데를 지나는 가로 띠만 보인다(데스크톱 약 120px, 휴대폰 약 84px). 핵심 그림은 크고 세로 가운데에 걸쳐 있어야 한다. 띠만 봐도 의도된 그림처럼 보이고 움직임이 보여야 한다.
- 닫힌 서랍에는 포인터 입력이 오지 않는다. 그래서 처음과, 입력이 2.5초 없을 때 스스로 천천히 반복해 움직인다. 손을 대면 즉시 멈추고 입력을 따른다.
- `window` 의 message 로 문자열 `lab:pause` 를 받으면 그리기를 멈추고 `lab:play` 를 받으면 다시 돈다.
- 배경은 무대 전체를 채우는 뚜렷한 색 세계 하나다. 이미 있는 서랍들과 겹치지 않게 고른다.

## 품질

- 손으로 만질 때의 감촉이 핵심이다: 관성, 용수철, 그림자, 재질. 흔한 컴포넌트 모음처럼 보이면 다시 만든다.
- 마우스와 터치 모두(pointer events, 조작부에 `touch-action:none`). 핵심 동작은 키보드로도 된다. focus 표시가 보인다.
- `prefers-reduced-motion` 이면 스스로 도는 시연을 멈추고, 조작은 된다.
- 1440×460, devicePixelRatio 2 에서 초당 60프레임. canvas 는 DPR 2 까지만.
- 그림은 모두 코드로 그린다(SVG, canvas, CSS). 외부 자원은 Google Fonts 만 쓴다. 내려받은 이미지와 상표 이름을 쓰지 않는다.
- 390 폭에서도 깨지지 않고 조작된다.

## 글

- 화면의 글은 영어다. 한글은 블로그 이름 "UI 실험실"뿐이다.
- 실험 안에는 조작부가 직접 말하는 글자만 넣는다(예: "Slide to confirm"). 제목, 사용법, 설명문을 넣지 않는다. 글자는 15px 보다 작지 않다.
- `why` 는 쓰는 사람이 느끼는 것을 적는다(예: "The handle tells you what will happen before you read the label."). 꾸미는 말("delightful", "beautiful")을 쓰지 않는다.
- 메모(`what`, `why`, `how`, `fix`)는 만든 사람이 적어 둔 작업 메모처럼 짧게 쓴다. 소개하거나 권하는 말투를 쓰지 않는다.
  - 좋음: "Soft glass. It keeps wobbling after you let go."
  - 나쁨: "This experiment explores a delightful jelly-like interaction."
- 여기까지 온 과정(`steps`)을 적는다: 먼저 해 본 것, 왜 바꿨는지, 무엇이 통했는지. 잘 된 것만 적지 않는다. 주인의 말: "만든 과정쓸떄 꼭 이런것도 적어줘".
- em dash(—)와 느낌표를 쓰지 않는다.

## 남의 작업을 참고할 때

- 아이디어 하나만 가져와 다시 해석한다. 원작의 그림, 문구, 색 배치, 구성을 베끼지 않는다. 가능하면 원작에 없는 것을 하나 더한다(직접 조작, 조절 장치, 다른 재질).
- `ref` 에 원작 제목, 만든 사람, 원문 주소를 적는다. 서랍의 Reference 칸에 그대로 나온다.
- 원작 영상은 동작을 이해하는 데만 보고, 저장소에 넣지 않는다.

## recent.design 에서 하나 고르기

```
python3 tools/recent.py                 # Interface, Motion 의 최근 글. 이미 쓴 것은 "쓴 것"으로 표시된다
python3 tools/recent.py <id>-<slug>     # 설명, 만든 사람, 원문 주소, 영상 주소
```

고르는 기준:
1. 보기 좋은 것보다 쓰는 느낌이 좋은 것. 직접 만질 수 있는 상호작용이다(보기만 하는 영상, 3D 렌더, 앱 화면 모음, 아이콘 묶음은 고르지 않는다).
2. 코드로 그려서 웹에서 60프레임으로 만들 수 있다.
3. 가로로 긴 띠에서 보기 좋다.
4. 이미 있는 서랍들과 종류와 재질이 다르다. 비슷한 것을 연달아 넣지 않는다.

영상이 있으면 내려받아 프레임을 뽑아 본다(`ffmpeg -i v.mp4 -vf "fps=6/<길이>,scale=420:-2,tile=6x1" -frames:v 1 sheet.jpg`). ffmpeg 가 없으면 설명과 포스터 그림으로 판단한다.

## 검사

```
pip install playwright pillow            # 처음 한 번. Chrome 이 없으면: python3 -m playwright install chromium
python3 tools/check.py <key>             # 실험과 첫 화면을 실제 브라우저로 검사하고 그림을 남긴다
```

- "실패"가 하나라도 있으면 올리지 않는다.
- `/tmp/lab_check_<key>.jpg` 와 `/tmp/lab_check_site.jpg` 를 직접 본다. 냉정한 아트 디렉터로서 못 미치는 곳을 고치고 다시 찍는다. 보고 고치기를 최소 두 번 한다.
- 검사는 Jekyll 없이 돈다. 첫 화면과 실험은 변환 없이 그대로 올라가는 정적 파일이다.

## 올리기

- `main` 에 올리면 GitHub Pages 가 1~2분 안에 반영한다.
- 커밋은 실험 하나에 하나. 제목은 한국어 한 줄로 쓴다(예: `실험 005 Zip to confirm 추가`). 본문에 참고한 원작의 주소를 적는다.
- 바꾸는 곳은 `demos/<key>/` 와 `lab/experiments.js` 뿐이다. `index.html`, 다른 실험, `demo/`, `liquid-glass/` 는 건드리지 않는다.
