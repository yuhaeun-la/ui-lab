# UI 실험실

UI 실험을 모아 두는 서랍장입니다. 서랍을 열면 그 자리에서 직접 만져 볼 수 있습니다: <https://yuhaeun-la.github.io/>

## 올라와 있는 실험

| 번호 | 실험 | 화면 |
| --- | --- | --- |
| 01 | [Liquid glass welcome](_experiments/liquid-glass.md): 유리 구를 밀어 올리면 버튼이 되는 웰컴 화면 | [Sand](_posts/2026-12-22-sand.md), [Type](_posts/2026-12-22-type.md), [Koi pond](_posts/2026-12-22-koi.md), [Citrus jelly](_posts/2026-12-22-jelly.md), [Dew](_posts/2026-12-22-dew.md) |

| Sand | Type | Koi pond | Citrus jelly | Dew |
| --- | --- | --- | --- | --- |
| ![Sand](assets/lab/sand/swipe.gif) | ![Type](assets/lab/type/swipe.gif) | ![Koi pond](assets/lab/koi/swipe.gif) | ![Citrus jelly](assets/lab/jelly/swipe.gif) | ![Dew](assets/lab/dew/swipe.gif) |

## 새 실험 올리는 법

실험 하나는 두 곳에 있습니다: 실제로 도는 화면 `demos/<key>/index.html` 과, 서랍 앞판과 메모를 적는 `lab/experiments.js` 의 항목 하나. 규격과 글 규칙, 검사 방법은 [LAB.md](LAB.md)에 있습니다.

```
python3 tools/recent.py          # recent.design 에서 후보 찾기
python3 tools/check.py <key>     # 실제 브라우저로 검사
```

## 참고한 것

읽고 참고한 저장소입니다. 두 곳 모두 코드와 그림을 가져오지는 않았습니다.

- [Appllama/liquid-glass-screens](https://github.com/Appllama/liquid-glass-screens) (GPL-3.0): 유리 셰이더 파일(`src/liquid-glass/glass.ts`)과 `package.json`을 읽고, 장면 전체를 셰이더로 다시 읽어 굴절시키는 방식을 참고했습니다.
- [Appllama/appllama-skills](https://github.com/Appllama/appllama-skills) (MIT): 앱 디자인 지침(`skills/appllama-app-design-skill`)을 읽었습니다.

만드는 데 쓴 것: [React Native Skia](https://github.com/wcandillon/react-native-skia), [Reanimated](https://github.com/software-mansion/react-native-reanimated), [Gesture Handler](https://github.com/software-mansion/react-native-gesture-handler), [Expo](https://github.com/expo/expo), 서체 [Fraunces](https://github.com/undercasetype/Fraunces).

## 폴더

- `liquid-glass/`: 첫 실험의 앱 소스 (Expo, React Native Skia, Reanimated, Gesture Handler)
- `demo/`: 첫 실험의 앱을 브라우저용으로 내보낸 결과 (글에 끼워 넣는 화면)
- `index.html`: 첫 화면(서랍장). 변환 없이 그대로 올라가는 파일입니다
- `lab/experiments.js`: 서랍 목록과 메모
- `demos/`: 실험마다 하나씩 있는 실제로 도는 화면
- `tools/`: 후보 찾기와 검사 도구
- `_experiments/`, `_posts/`, `_layouts/`: 예전 글 주소(`/sand/` 등)를 첫 화면의 서랍으로 넘겨 주는 데만 씁니다
- `assets/lab/`: 글에 넣은 캡처와 녹화

앱을 실행하는 방법은 [liquid-glass/README.md](liquid-glass/README.md)에 있습니다.
