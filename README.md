# UI 실험실

UI를 이것저것 만들어 보고 남기는 블로그입니다. 캡처 대신 실제로 도는 화면을 올립니다: <https://yuhaeun-la.github.io/ui-lab/>

## 올라와 있는 실험

| 번호 | 실험 | 화면 |
| --- | --- | --- |
| 01 | [Liquid glass welcome](_experiments/liquid-glass.md): 유리 구를 밀어 올리면 버튼이 되는 웰컴 화면 | [Sand](_posts/2026-12-22-sand.md), [Type](_posts/2026-12-22-type.md), [Koi pond](_posts/2026-12-22-koi.md), [Citrus jelly](_posts/2026-12-22-jelly.md), [Dew](_posts/2026-12-22-dew.md) |

| Sand | Type | Koi pond | Citrus jelly | Dew |
| --- | --- | --- | --- | --- |
| ![Sand](assets/lab/sand/swipe.gif) | ![Type](assets/lab/type/swipe.gif) | ![Koi pond](assets/lab/koi/swipe.gif) | ![Citrus jelly](assets/lab/jelly/swipe.gif) | ![Dew](assets/lab/dew/swipe.gif) |

## 새 실험 올리는 법

실험 하나가 `_experiments` 폴더의 파일 하나입니다. 첫 화면에는 번호가 큰 실험부터 나옵니다.

1. `_experiments/_template.md`를 복사해 이름을 바꾸고(예: `02-card-flip.md`), 머리의 `key`, `number`, `title`, `date`, `summary`를 채웁니다.
2. 보여 줄 화면을 넣습니다. 둘 중 하나를 고릅니다.
   - **화면이 한두 개일 때**: 머리의 `demos`에 바로 적습니다. `src`(끼워 넣을 페이지), `video`(영상), `image`(그림) 가운데 하나를 줍니다.
   - **화면마다 글을 쓸 때**: `_posts`에 글을 만들고 머리에 `experiment: <key>`를 적습니다. 끼워 넣을 페이지는 `demo_src`에 적습니다.
3. 브라우저에서 도는 화면은 `demos/<이름>/index.html`처럼 이 저장소 안에 두면 됩니다. HTML과 CSS만으로 만든 화면도 그대로 올릴 수 있습니다.
4. `main`에 올리면 GitHub Pages가 사이트를 다시 만듭니다.

## 참고한 것

읽고 참고한 저장소입니다. 두 곳 모두 코드와 그림을 가져오지는 않았습니다.

- [Appllama/liquid-glass-screens](https://github.com/Appllama/liquid-glass-screens) (GPL-3.0): 유리 셰이더 파일(`src/liquid-glass/glass.ts`)과 `package.json`을 읽고, 장면 전체를 셰이더로 다시 읽어 굴절시키는 방식을 참고했습니다.
- [Appllama/appllama-skills](https://github.com/Appllama/appllama-skills) (MIT): 앱 디자인 지침(`skills/appllama-app-design-skill`)을 읽었습니다.

만드는 데 쓴 것: [React Native Skia](https://github.com/wcandillon/react-native-skia), [Reanimated](https://github.com/software-mansion/react-native-reanimated), [Gesture Handler](https://github.com/software-mansion/react-native-gesture-handler), [Expo](https://github.com/expo/expo), 서체 [Fraunces](https://github.com/undercasetype/Fraunces).

## 폴더

- `liquid-glass/`: 첫 실험의 앱 소스 (Expo, React Native Skia, Reanimated, Gesture Handler)
- `demo/`: 첫 실험의 앱을 브라우저용으로 내보낸 결과 (글에 끼워 넣는 화면)
- `_layouts/`, `assets/site.css`: 블로그의 틀과 꾸밈 (서체는 Fraunces와 Pretendard)
- `_experiments/`: 실험마다 하나씩 있는 글 (첫 화면에 나오는 단위)
- `_posts/`: 실험에 딸린 화면마다 하나씩 쓴 글
- `assets/lab/`: 글에 넣은 캡처와 녹화

앱을 실행하는 방법은 [liquid-glass/README.md](liquid-glass/README.md)에 있습니다.
