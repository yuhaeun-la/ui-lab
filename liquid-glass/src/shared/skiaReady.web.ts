import '@expo/metro-runtime';
import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web';

/**
 * 웹에서는 CanvasKit(Skia 의 브라우저용 판, canvaskit.wasm)을 먼저 불러와야 한다.
 * 파일은 페이지와 같은 폴더에 둔다(`npx setup-skia-web public` 이 public/ 에 복사해 준다).
 */
export const whenSkiaReady = (run: () => void) => {
  void LoadSkiaWeb({ locateFile: (file: string) => `./${file}` }).then(run);
};
