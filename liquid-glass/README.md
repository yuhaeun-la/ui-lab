# liquid-glass

유리 구를 밀어 올리면 "Get started" 버튼이 되는 웰컴 화면 다섯 개를 모은 Expo 앱입니다. 첫 화면은 목록이고, 하나를 고르면 그 화면이 열립니다.

## 실행

```bash
npm install
npx expo run:ios
```

- iOS 시뮬레이터(iPhone 17 Pro, iOS 26.2)에서 `npx expo run:ios`로 빌드해 확인했습니다. Android, 실제 기기, Expo Go에서는 확인하지 않았습니다.
- 폴더 경로에 공백이 있으면 iOS 빌드가 실패할 수 있습니다. 공백이 없는 경로에 두세요.
- 화면 하나를 바로 열려면 실행 인자를 줍니다. `id`는 `pebbles`, `type`, `pond`, `jelly`, `greenhouse` 중 하나입니다.

```bash
xcrun simctl launch booted com.example.liquidglass -design pond -open 1
```

## 고칠 곳

| 바꿀 것 | 파일 |
| --- | --- |
| 화면별 문구, 색, 버튼 색(`pill`, `label`), 소재의 자리 | `src/designs/*.tsx` |
| 굴절 세기, 색 갈라짐, 버튼에 색을 섞는 세기 | `src/shared/glass.ts` |
| 밀기와 누르기 동작, 문구와 버튼의 자리 | `src/shared/GlassWelcome.tsx` |
| 목록 화면 | `App.tsx` |

## 그림과 서체

- `assets/scenes`의 그림은 캔버스 코드로 그려 미리 구운 것입니다.
- 서체는 Fraunces이고, SIL Open Font License 문서를 `assets/fonts/OFL.txt`에 함께 두었습니다.
