import { useImage } from '@shopify/react-native-skia';

import { Backdrop } from '../shared/Backdrop';
import { useBodies, type Slot } from '../shared/bodies';
import { Sprites, sheetArt } from '../shared/sprites';
import type { Design, Motion } from '../shared/types';
import { Word } from '../shared/Word';

const SLOTS: readonly Slot[] = [
  // 처음 셋(0, 5, 7번)은 닫힌 화면에서도 위쪽 모래 위에 놓여 있다. 0번은 갈퀴 자국 동심원의 한가운데다
  { size: 104, from: [0.22, 0.13], to: [0.2, 0.155], tilt: [-0.2, -0.2], pull: 26, bob: 5 },
  { size: 78, from: [0.66, 0.9], to: [0.53, 0.115], tilt: [0.25, 0.25], pull: 34, bob: 5 },
  { size: 92, from: [0.78, 0.92], to: [0.83, 0.175], tilt: [0.12, 0.12], pull: 22, bob: 5 },
  { size: 66, from: [0.47, 0.93], to: [0.13, 0.405], tilt: [0.3, 0.3], pull: 30, bob: 5 },
  { size: 84, from: [0.14, 0.95], to: [0.42, 0.425], tilt: [-0.15, -0.15], pull: 20, bob: 5 },
  { size: 58, from: [0.84, 0.4], to: [0.67, 0.385], tilt: [0.1, 0.1], pull: 38, bob: 5 },
  { size: 88, from: [0.6, 0.945], to: [0.89, 0.42], tilt: [-0.28, -0.28], pull: 24, bob: 5 },
  { size: 44, from: [0.39, 0.215], to: [0.36, 0.205], tilt: [0.2, 0.2], pull: 42, bob: 5 },
  { size: 32, from: [0.8, 0.85], to: [0.68, 0.195], tilt: [-0.3, -0.3], pull: 46, bob: 5 },
  { size: 28, from: [0.36, 0.95], to: [0.27, 0.46], tilt: [0.1, 0.1], pull: 44, bob: 5 },
  // 아래 네 개는 아래쪽에 남는다. 버튼에는 걸치지 않게 띄운다(반쯤 걸치면 잘린 것처럼 보인다).
  // 닫힌 화면에서는 화면 아랫변을 넘기지 않는다(유리가 화면 밖을 읽는 자리라 돌 끝이 줄무늬로 늘어난다)
  { size: 96, from: [0.9, 0.94], to: [0.86, 0.9], tilt: [0.15, 0.15], pull: 18 },
  { size: 70, from: [0.08, 0.86], to: [0.12, 0.8], tilt: [-0.1, -0.1], pull: 18 },
  { size: 112, from: [0.26, 0.93], to: [0.27, 0.93], tilt: [0.2, 0.2], pull: 16 },
  { size: 46, from: [0.92, 0.83], to: [0.9, 0.775], tilt: [-0.2, -0.2], pull: 20 },
];
/** 구운 돌 묶음(assets/scenes/stones.png)의 돌 개수와, 자리마다 쓰는 돌의 번호. 큰 자리에 큰 돌을 둔다 */
const STONES = 14;
const STONE_PICK = [0, 1, 3, 5, 7, 10, 9, 4, 6, 13, 11, 12, 8, 2];

// 어두운 화면에서 쓰는 색 행렬. 밝은 모래 그림을 어두운 청회색으로 옮기고 갈퀴 자국의 명암은 절반만 남긴다
const NIGHT_SAND = [0.5, 0, 0, 0, -0.3466, 0, 0.5, 0, 0, -0.2943, 0, 0, 0.5, 0, -0.2476, 0, 0, 0, 1, 0];
const NIGHT_STONES = [0.8, 0, 0, 0, 0, 0, 0.8, 0, 0, 0, 0, 0, 0.8, 0, 0, 0, 0, 0, 1, 0];

/** 바탕과 돌은 미리 구운 그림이다(drafts/v2/tools/app_bake.py). 돌의 자리와 움직임은 SLOTS 가 정한다. */
function Scene({ m }: { m: Motion }) {
  const bodies = useBodies(SLOTS, m);
  const stones = useImage(require('../../assets/scenes/stones.png'));
  const night = m.palette.night === 1;
  return (
    <>
      <Backdrop
        m={m}
        source={require('../../assets/scenes/sand.jpg')}
        matrix={night ? NIGHT_SAND : undefined}
      />
      <Word m={m} text="hello" face="regular" span={0.66} openY={0.29} />
      {stones && (
        <Sprites
          key={night ? 'night' : 'day'}
          m={m}
          bodies={bodies}
          slots={SLOTS}
          art={sheetArt(stones, night ? NIGHT_STONES : undefined)}
          count={STONES}
          pick={STONE_PICK}
          shadow={night ? '0,0,0' : '66,40,12'}
        />
      )}
    </>
  );
}

export const pebbles: Design = {
  id: 'pebbles',
  title: 'Pebbles',
  summary: 'Stones on raked sand bend behind the glass',
  copy: {
    hint: 'Swipe up',
    headline: 'Take your time.\nLook around.',
    action: 'Get started',
    spoken: 'hello',
  },
  palettes: {
    light: {
      ground: '#E8DECE',
      ink: '#22302E',
      accent: '#0E4A47',
      night: 0,
      milk: [1, 0.99, 0.965],
      pill: [0.04, 0.25, 0.24],
      label: '#F6F0E4',
      tint: [1, 1, 1],
    },
    dark: {
      ground: '#1D2322',
      ink: '#EFE8DB',
      accent: '#8FD0C6',
      night: 1,
      milk: [0.2, 0.26, 0.25],
      pill: [0.62, 0.86, 0.82],
      label: '#10302D',
      tint: [1, 1, 1],
    },
  },
  glass: { split: 1, wobble: 0 },
  Scene,
};
