import { ColorMatrix, Image, useImage } from '@shopify/react-native-skia';
import type { SharedValue } from 'react-native-reanimated';

import type { Motion } from './types';

interface Props {
  m: Motion;
  /** require('…jpg') 로 넘긴 그림 */
  source: Parameters<typeof useImage>[0];
  opacity?: SharedValue<number>;
  /** 그림의 색을 바꾸는 4x5 색 행렬. 어두운 화면에서 밝은 그림을 어둡게 쓸 때 넘긴다 */
  matrix?: number[];
}

/** 미리 구운 바탕 그림 한 장을 화면에 꽉 채운다. 불러오기 전에는 palette.ground 색이 보인다. */
export function Backdrop({ m, source, opacity, matrix }: Props) {
  const image = useImage(source);
  if (!image) return null;
  return (
    <Image image={image} x={0} y={0} width={m.w} height={m.h} fit="cover" opacity={opacity}>
      {matrix && <ColorMatrix matrix={matrix} />}
    </Image>
  );
}
