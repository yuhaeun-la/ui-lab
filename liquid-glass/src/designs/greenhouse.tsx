import { useDerivedValue } from 'react-native-reanimated';

import { Backdrop } from '../shared/Backdrop';
import { useBodies, type Slot } from '../shared/bodies';
import { MAX_DROPS } from '../shared/glass';
import { smooth } from '../shared/math';
import type { Design, Motion } from '../shared/types';
import { Word } from '../shared/Word';

/**
 * 잎은 미리 구운 그림 두 장이다. 닫힌 화면용은 글자 뒤가 어둡고, 열린 화면용은 잎이 바깥으로 물러나 있다.
 * 유리를 밀어 올리는 동안 두 장을 겹쳐 바꾼다.
 */
function Foliage({ m }: { m: Motion }) {
  const { p } = m;
  const open = useDerivedValue(() => smooth(0.15, 0.85, p.value));
  return (
    <>
      <Backdrop m={m} source={require('../../assets/scenes/leaves-closed.jpg')} />
      <Backdrop m={m} source={require('../../assets/scenes/leaves-open.jpg')} opacity={open} />
    </>
  );
}

// 닫힌 화면에서 물방울은 큰 글자와 안내 문구를 피해 두 군데에 맺힌다: 위쪽 잎 위, 큰 구의 가장자리.
// 열리면 잎을 타고 올라간다. pull 이 제각각이라 줄줄이 따라간다
const DROPS: readonly Slot[] = [
  // 위쪽 잎 위. 셋째는 왼쪽 잎 끝에 매달려 있다
  { size: 46, from: [0.23, 0.15], to: [0.17, 0.165], tilt: [0, 0], pull: 15, bob: 2 },
  { size: 30, from: [0.86, 0.105], to: [0.83, 0.15], tilt: [0, 0], pull: 22, bob: 2 },
  { size: 38, from: [0.515, 0.41], to: [0.49, 0.165], tilt: [0, 0], pull: 17, bob: 2 },
  { size: 22, from: [0.78, 0.3], to: [0.66, 0.175], tilt: [0, 0], pull: 28, bob: 2 },
  // 큰 구의 가장자리
  { size: 52, from: [0.9, 0.8], to: [0.84, 0.425], tilt: [0, 0], pull: 12, bob: 2 },
  { size: 26, from: [0.1, 0.795], to: [0.13, 0.4], tilt: [0, 0], pull: 25, bob: 2 },
  { size: 34, from: [0.29, 0.742], to: [0.36, 0.43], tilt: [0, 0], pull: 19, bob: 2 },
  { size: 16, from: [0.36, 0.3], to: [0.3, 0.115], tilt: [0, 0], pull: 32, bob: 2 },
  { size: 18, from: [0.79, 0.765], to: [0.6, 0.445], tilt: [0, 0], pull: 30, bob: 2 },
  { size: 14, from: [0.19, 0.772], to: [0.26, 0.45], tilt: [0, 0], pull: 36, bob: 2 },
  // 아래쪽에 남는 방울
  { size: 48, from: [0.05, 0.86], to: [0.2, 0.86], tilt: [0, 0], pull: 14 },
  { size: 28, from: [0.96, 0.88], to: [0.72, 0.82], tilt: [0, 0], pull: 20 },
  { size: 62, from: [0.94, 0.99], to: [0.8, 0.93], tilt: [0, 0], pull: 12 },
  { size: 18, from: [0.03, 0.95], to: [0.42, 0.93], tilt: [0, 0], pull: 24 },
];

const useDrops = (m: Motion) => {
  const { unit } = m;
  const { list, tick } = useBodies(DROPS, m, 0.95);
  return useDerivedValue(() => {
    void tick.value;
    const flat = new Array<number>(MAX_DROPS * 4).fill(0);
    for (let i = 0; i < DROPS.length; i++) {
      const b = list.value[i];
      flat[i * 4] = b.x;
      flat[i * 4 + 1] = b.y;
      flat[i * 4 + 2] = (DROPS[i].size / 2) * unit;
      // 빨리 움직일수록 길게 늘어난다
      flat[i * 4 + 3] = Math.min(1.1, Math.abs(b.vy) / 420);
    }
    return flat;
  });
};

function Scene({ m }: { m: Motion }) {
  return (
    <>
      <Foliage m={m} />
      <Word m={m} text="dew" face="lightItalic" span={0.66} openY={0.29} />
    </>
  );
}

// 밤 장면이라 밝은 모드에서도 같은 색을 쓴다
const NIGHT = {
  ground: '#0B2A23',
  ink: '#EAF4E6',
  accent: '#EAF4E6',
  night: 1,
  milk: [0.17, 0.34, 0.27],
  pill: [0.9, 0.95, 0.89],
  label: '#0B2A23',
  tint: [0.97, 1, 0.98],
} as const;

export const greenhouse: Design = {
  id: 'greenhouse',
  title: 'Dew',
  summary: 'Dew climbs the leaves, and every drop bends the leaf under it',
  copy: {
    hint: 'Swipe up',
    headline: 'Quiet tonight.\nCome in slowly.',
    action: 'Get started',
    spoken: 'dew',
  },
  palettes: { light: NIGHT, dark: NIGHT },
  glass: { split: 1, wobble: 0 },
  useDrops,
  Scene,
};
