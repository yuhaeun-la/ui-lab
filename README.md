# UI 실험실

화면 하나를 정해 놓고 여러 방식으로 만들어 보는 기록입니다. 글은 블로그에 있고, 글마다 브라우저에서 직접 만져 볼 수 있는 화면이 들어 있습니다: <https://yuhaeun-la.github.io/ui-lab/>

## 첫 주제: 유리 구를 밀어 올리는 웰컴 화면

아래에 반쯤 보이는 유리 구를 위로 밀면 구가 줄어들어 "Get started" 버튼이 됩니다. 유리는 뒤에 그린 장면의 픽셀을 실제로 옮겨 그립니다. 같은 틀에 소재만 바꿔 다섯 개를 만들었습니다.

| Sand | Type | Koi pond | Citrus jelly | Dew |
| --- | --- | --- | --- | --- |
| ![Sand](assets/lab/sand/swipe.gif) | ![Type](assets/lab/type/swipe.gif) | ![Koi pond](assets/lab/koi/swipe.gif) | ![Citrus jelly](assets/lab/jelly/swipe.gif) | ![Dew](assets/lab/dew/swipe.gif) |
| [글](_posts/2026-12-22-sand.md) | [글](_posts/2026-12-22-type.md) | [글](_posts/2026-12-22-koi.md) | [글](_posts/2026-12-22-jelly.md) | [글](_posts/2026-12-22-dew.md) |

## 참고한 것

읽고 참고한 저장소입니다. 두 곳 모두 코드와 그림을 가져오지는 않았습니다.

- [Appllama/liquid-glass-screens](https://github.com/Appllama/liquid-glass-screens) (GPL-3.0): 유리 셰이더 파일(`src/liquid-glass/glass.ts`)과 `package.json`을 읽고, 장면 전체를 셰이더로 다시 읽어 굴절시키는 방식을 참고했습니다.
- [Appllama/appllama-skills](https://github.com/Appllama/appllama-skills) (MIT): 앱 디자인 지침(`skills/appllama-app-design-skill`)을 읽었습니다.

만드는 데 쓴 것: [React Native Skia](https://github.com/wcandillon/react-native-skia), [Reanimated](https://github.com/software-mansion/react-native-reanimated), [Gesture Handler](https://github.com/software-mansion/react-native-gesture-handler), [Expo](https://github.com/expo/expo), 서체 [Fraunces](https://github.com/undercasetype/Fraunces).

## 폴더

- `liquid-glass/`: 앱 소스 (Expo, React Native Skia, Reanimated, Gesture Handler)
- `demo/`: 앱을 브라우저용으로 내보낸 결과 (블로그 글에 끼워 넣는 화면)
- `_layouts/`, `assets/site.css`: 블로그의 틀과 꾸밈 (서체는 Fraunces와 Pretendard)
- `_posts/`: 화면마다 하나씩 쓴 글
- `assets/lab/`: 글에 넣은 캡처와 녹화

앱을 실행하는 방법은 [liquid-glass/README.md](liquid-glass/README.md)에 있습니다.
