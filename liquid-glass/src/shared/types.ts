import type { ComponentType } from 'react';
import type { SharedValue } from 'react-native-reanimated';

export type RGB = readonly [number, number, number];

export interface Palette {
  /** 바탕색. 화면이 준비되기 전과 페이드에도 쓴다 */
  ground: string;
  /** 본문 글자 */
  ink: string;
  /** 하나뿐인 강조색 */
  accent: string;
  /** 0 = 밝은 화면, 1 = 어두운 화면 */
  night: 0 | 1;
  /** 맑은 유리(닫힌 화면의 큰 구)에 아주 조금 섞이는 색 */
  milk: RGB;
  /** 버튼이 됐을 때 유리가 띠는 색. 바탕과 밝기가 뚜렷이 달라야 한다 */
  pill: RGB;
  /** 버튼 글자색. pill 과의 명암 대비가 4.5:1 이상이어야 한다 */
  label: string;
  /** 유리를 지난 빛에 곱하는 색. 투명한 유리는 [1, 1, 1] */
  tint: RGB;
}

/** 장면이 화면 상태를 읽는 창구 */
export interface Motion {
  w: number;
  h: number;
  /** 폭 402pt 기준 배율 */
  unit: number;
  palette: Palette;
  reduceMotion: boolean;
  /** 0 = 닫힘(큰 유리), 1 = 열림(버튼) */
  p: SharedValue<number>;
  /** 화면이 켜진 뒤 흐른 시간(초). 이 값을 읽는 장면은 계속 다시 그려진다 */
  seconds: SharedValue<number>;
}

export interface Design {
  id: string;
  /** 목록에 나오는 이름과 한 줄 설명 */
  title: string;
  summary: string;
  copy: { hint: string; headline: string; action: string; spoken: string };
  palettes: { light: Palette; dark: Palette };
  glass: {
    /** 색 갈라짐의 배율. 0이면 갈라지지 않는다 */
    split: number;
    /** 움직임에 따라 출렁이는 정도. 0이면 단단한 유리다 */
    wobble: number;
  };
  /** 큰 유리와 함께 굴절시킬 작은 물방울. [x, y, 반지름, 세로 늘어남] 을 이어 붙인 배열 */
  useDrops?: (m: Motion) => SharedValue<number[]>;
  /** 유리 뒤에 놓이는 그림. Skia Canvas 안에서 그려진다 */
  Scene: ComponentType<{ m: Motion }>;
}
