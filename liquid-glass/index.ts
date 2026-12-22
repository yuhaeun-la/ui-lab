import { registerRootComponent } from 'expo';

import { whenSkiaReady } from './src/shared/skiaReady';

// App 은 불러오는 순간 셰이더를 컴파일하므로, Skia 가 준비된 뒤에 불러온다(웹에서는 조금 늦다)
whenSkiaReady(() => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  registerRootComponent(require('./App').default);
});
