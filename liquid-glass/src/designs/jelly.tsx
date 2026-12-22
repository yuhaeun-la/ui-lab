import { useImage } from '@shopify/react-native-skia';

import { Backdrop } from '../shared/Backdrop';
import { useBodies, type Slot } from '../shared/bodies';
import { Sprites, sheetArt } from '../shared/sprites';
import type { Design, Motion } from '../shared/types';
import { Word } from '../shared/Word';

const SLOTS: readonly Slot[] = [
  // 0, 1, 5번은 닫힌 화면에서도 위쪽에 떠 있다
  { size: 112, from: [0.13, 0.135], to: [0.18, 0.135], tilt: [-0.3, 0.5], pull: 34, bob: 4 },
  { size: 104, from: [0.93, 0.33], to: [0.81, 0.15], tilt: [0.4, -0.3], pull: 28, bob: 5 },
  { size: 90, from: [0.5, 0.865], to: [0.5, 0.125], tilt: [0.1, 0.9], pull: 38, bob: 4 },
  { size: 76, from: [0.79, 0.885], to: [0.14, 0.415], tilt: [0.2, -0.6], pull: 26, bob: 5 },
  { size: 96, from: [0.25, 0.885], to: [0.85, 0.42], tilt: [-0.2, 0.4], pull: 24, bob: 4 },
  { size: 34, from: [0.42, 0.2], to: [0.34, 0.183], tilt: [0, 0.6], pull: 48, bob: 6 },
  { size: 42, from: [0.8, 0.975], to: [0.62, 0.43], tilt: [0, 0.3], pull: 44, bob: 6 },
  { size: 30, from: [0.36, 0.925], to: [0.38, 0.435], tilt: [0, -0.5], pull: 52, bob: 6 },
  { size: 36, from: [0.5, 0.965], to: [0.66, 0.183], tilt: [0, 0.2], pull: 42, bob: 6 },
  // 아래쪽에 남는 과일. 버튼에는 걸치지 않게 띄운다.
  // 닫힌 화면에서는 큰 구의 가장자리에 걸치지 않게 안쪽에 모은다(가장자리에서는 굴절에 길게 늘어난다).
  // 화면 아랫변도 넘기지 않는다(유리가 화면 밖을 읽는 자리라 과일 끝이 줄무늬로 늘어난다)
  { size: 74, from: [0.64, 0.95], to: [0.9, 0.79], tilt: [0.3, 0.1], pull: 30 },
  { size: 38, from: [0.4, 0.97], to: [0.09, 0.775], tilt: [0, 0], pull: 32 },
  { size: 118, from: [-0.02, 0.925], to: [0.14, 0.92], tilt: [0.2, 0.7], pull: 24 },
  { size: 88, from: [0.98, 0.94], to: [0.84, 0.925], tilt: [0, -0.5], pull: 26 },
];
/** 구운 감귤 묶음(assets/scenes/citrus.png): 0 오렌지, 1 자몽, 2 라임, 3 레몬. 아래는 자리마다 쓰는 번호 */
const CITRUS = 4;
const CITRUS_PICK = [0, 1, 2, 3, 2, 3, 0, 2, 3, 2, 3, 1, 0];

// 어두운 화면에서 쓰는 색 행렬. 밝은 과즙 그림을 어두운 자줏빛으로 옮기고 빛 그물의 명암은 절반만 남긴다
const NIGHT_JUICE = [0.5, 0, 0, 0, -0.2958, 0, 0.5, 0, 0, -0.3177, 0, 0, 0.5, 0, -0.1992, 0, 0, 0, 1, 0];
const NIGHT_CITRUS = [0.9, 0, 0, 0, 0, 0, 0.9, 0, 0, 0, 0, 0, 0.9, 0, 0, 0, 0, 0, 1, 0];

/** 바탕과 과일은 미리 구운 그림이다(drafts/v2/tools/app_bake.py). 과일의 자리와 움직임은 SLOTS 가 정한다. */
function Scene({ m }: { m: Motion }) {
  // 덜 단단한 용수철이라 과일도 젤리처럼 출렁인다
  const bodies = useBodies(SLOTS, m, 0.42);
  const citrus = useImage(require('../../assets/scenes/citrus.png'));
  const night = m.palette.night === 1;
  return (
    <>
      <Backdrop
        m={m}
        source={require('../../assets/scenes/juice.jpg')}
        matrix={night ? NIGHT_JUICE : undefined}
      />
      <Word m={m} text="juicy" face="extraBoldItalic" span={0.8} openY={0.29} />
      {citrus && (
        <Sprites
          key={night ? 'night' : 'day'}
          m={m}
          bodies={bodies}
          slots={SLOTS}
          art={sheetArt(citrus, night ? NIGHT_CITRUS : undefined)}
          count={CITRUS}
          pick={CITRUS_PICK}
          shadow={night ? '0,0,0' : '186,57,21'}
        />
      )}
    </>
  );
}

export const jelly: Design = {
  id: 'jelly',
  title: 'Citrus jelly',
  summary: 'The jelly wobbles as you push, and the fruit pops out',
  copy: {
    hint: 'Swipe up',
    headline: 'Soft landings\nonly.',
    action: 'Get started',
    spoken: 'juicy',
  },
  palettes: {
    light: {
      ground: '#FFD9B8',
      ink: '#4A1620',
      accent: '#C4213B',
      night: 0,
      milk: [1, 0.86, 0.83],
      pill: [0.56, 0.05, 0.15],
      label: '#FFF6EE',
      tint: [1, 0.74, 0.72],
    },
    dark: {
      ground: '#33141F',
      ink: '#FFEDE0',
      accent: '#FF8E86',
      night: 1,
      milk: [0.46, 0.17, 0.24],
      pill: [1, 0.62, 0.58],
      label: '#33141F',
      tint: [1, 0.72, 0.74],
    },
  },
  glass: { split: 0.35, wobble: 1 },
  Scene,
};
