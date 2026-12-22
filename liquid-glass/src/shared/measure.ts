import type { SkFont } from '@shopify/react-native-skia';

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * 글자 그림을 꼭 맞게 두르는 상자. 펜 위치가 원점이고 위쪽이 음수다.
 * 웹의 Skia 에는 font.measureText 가 없어서, 거기서는 글리프마다의 상자를 직접 더한다.
 */
export const measure = (font: SkFont, text: string): Box => {
  const raw = (font as unknown as { ref?: { getGlyphBounds?: (ids: number[]) => Float32Array } }).ref;
  if (!raw?.getGlyphBounds) return font.measureText(text);
  const ids = font.getGlyphIDs(text);
  const advances = font.getGlyphWidths(ids);
  const b = raw.getGlyphBounds(ids);
  let pen = 0;
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (let i = 0; i < ids.length; i++) {
    // 빈칸처럼 그림이 없는 글리프는 건너뛴다
    if (b[i * 4 + 2] > b[i * 4]) {
      left = Math.min(left, pen + b[i * 4]);
      top = Math.min(top, b[i * 4 + 1]);
      right = Math.max(right, pen + b[i * 4 + 2]);
      bottom = Math.max(bottom, b[i * 4 + 3]);
    }
    pen += advances[i];
  }
  return { x: left, y: top, width: right - left, height: bottom - top };
};
