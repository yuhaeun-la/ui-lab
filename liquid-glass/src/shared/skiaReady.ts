/** Skia 를 쓸 수 있게 되면 run 을 부른다. iOS 와 Android 에서는 처음부터 쓸 수 있다. */
export const whenSkiaReady = (run: () => void) => run();
