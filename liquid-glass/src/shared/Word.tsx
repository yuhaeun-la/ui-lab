import { Skia, Text, useTypeface } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { useDerivedValue } from 'react-native-reanimated';

import { WORD_ABOVE, crestY } from './glass';
import { mix, smooth } from './math';
import { measure } from './measure';
import type { Motion } from './types';

/** 큰 글자에 쓰는 Fraunces 서체의 굵기·기울임별 파일(큰 크기용, opsz 144) */
export const FACES = {
  regular: require('../../assets/fonts/Fraunces144-Regular.ttf'),
  extraBold: require('../../assets/fonts/Fraunces144-ExtraBold.ttf'),
  lightItalic: require('../../assets/fonts/Fraunces144-LightItalic.ttf'),
  extraBoldItalic: require('../../assets/fonts/Fraunces144-ExtraBoldItalic.ttf'),
} as const;

interface Props {
  m: Motion;
  text: string;
  face: keyof typeof FACES;
  /** 화면 폭에서 글자가 차지하는 비율 */
  span: number;
  /** 열린 화면에서 글자 중심의 세로 위치(높이에 대한 비율) */
  openY: number;
}

/**
 * 큰 글자. 닫힌 화면에서는 큰 구의 꼭대기 바로 위에 온전히 놓이고(구에 걸리면 가장자리 굴절에 뭉개진다),
 * 유리가 올라오기 시작한 뒤에 열린 화면의 자리로 밀려 올라간다.
 */
export function Word({ m, text, face, span, openY }: Props) {
  const { w, h, p, palette, unit } = m;
  const typeface = useTypeface(FACES[face]);
  const word = useMemo(() => {
    if (!typeface) return null;
    const probe = measure(Skia.Font(typeface, 100), text);
    const font = Skia.Font(typeface, ((w * span) / probe.width) * 100);
    const box = measure(font, text);
    return { font, x: (w - box.width) / 2 - box.x, middle: box.y + box.height / 2, bottom: box.y + box.height };
  }, [typeface, span, text, w]);
  const closed = crestY(w, h) - WORD_ABOVE * unit - (word?.bottom ?? 0);
  const open = h * openY - (word?.middle ?? 0);
  const baseline = useDerivedValue(() => mix(closed, open, smooth(0.22, 1, p.get())));
  if (!word) return null;
  return <Text text={text} font={word.font} x={word.x} y={baseline} color={palette.accent} />;
}
