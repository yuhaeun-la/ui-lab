import {
  Atlas,
  Circle,
  ColorMatrix,
  Group,
  Image,
  RadialGradient,
  rect,
  useRSXformBuffer,
  useTexture,
  vec,
  type SkImage,
} from '@shopify/react-native-skia';
import { useMemo, type ReactElement } from 'react';
import { useDerivedValue, withTiming } from 'react-native-reanimated';

import type { Bodies, Slot } from './bodies';
import { smooth } from './math';
import type { Motion } from './types';

/** 그림 한 칸의 크기(px)와 칸 안에서 물체가 차지하는 지름의 비율 */
export const CELL = 360;
export const CELL_FILL = 0.86;
const COLS = 3;

export const cellAt = (i: number) => ({ x: (i % COLS) * CELL, y: Math.floor(i / COLS) * CELL });

const cellRect = (i: number) => {
  const c = cellAt(i);
  return rect(c.x, c.y, CELL, CELL);
};

/**
 * 미리 구운 묶음 그림(COLS 열, 한 칸 CELL px)을 통째로 art 로 쓴다.
 * 그림이 다 불러와진 뒤에 Sprites 를 올려야 한다(Sprites 는 처음 한 번만 그림을 찍는다).
 * matrix 는 그림의 색을 바꾸는 4x5 색 행렬이다. 바꾸려면 Sprites 의 key 도 바꿔 새로 올린다.
 */
export const sheetArt = (sheet: SkImage, matrix?: number[]) => (i: number) =>
  i === 0 ? (
    <Image key="sheet" image={sheet} x={0} y={0} width={sheet.width()} height={sheet.height()} fit="fill">
      {matrix && <ColorMatrix matrix={matrix} />}
    </Image>
  ) : (
    <Group key={i} />
  );

interface Props {
  m: Motion;
  bodies: Bodies;
  slots: readonly Slot[];
  /** 물체 그림들. i 번째 그림은 cellAt(i) 칸에 그린다 */
  art: (index: number) => ReactElement;
  count: number;
  /** 자리마다 몇 번째 그림을 쓸지 */
  pick: readonly number[];
  shadow: string;
}

/** 물체를 한 번만 그려 이미지로 만들고, 프레임마다 위치만 바꿔 찍는다. */
export function Sprites({ m, bodies, slots, art, count, pick, shadow }: Props) {
  const { p, unit } = m;
  const { list, tick } = bodies;
  const size = useMemo(
    () => ({ width: COLS * CELL, height: Math.ceil((count + 1) / COLS) * CELL }),
    [count],
  );
  const s = cellAt(count);
  const middle = vec(s.x + CELL / 2, s.y + CELL / 2);
  const atlas = useTexture(
    <Group>
      {Array.from({ length: count }, (_, i) => art(i))}
      <Circle c={middle} r={CELL / 2}>
        <RadialGradient
          c={middle}
          r={CELL / 2}
          colors={[`rgba(${shadow},0.62)`, `rgba(${shadow},0.44)`, `rgba(${shadow},0)`]}
          positions={[0, 0.55, 1]}
        />
      </Circle>
    </Group>,
    size,
  );
  const opacity = useDerivedValue(() => withTiming(atlas.value ? 1 : 0, { duration: 260 }));
  const sprites = useMemo(() => pick.map(cellRect), [pick]);
  const shadows = useMemo(() => pick.map(() => cellRect(count)), [pick, count]);

  const place = useRSXformBuffer(slots.length, (xf, i) => {
    'worklet';
    void tick.value;
    const b = list.value[i];
    const scale = (slots[i].size * unit * b.scale) / (CELL * CELL_FILL);
    const cos = Math.cos(b.angle) * scale;
    const sin = Math.sin(b.angle) * scale;
    const half = CELL / 2;
    xf.set(cos, sin, b.x - cos * half + sin * half, b.y - sin * half - cos * half);
  });

  const shade = useRSXformBuffer(slots.length, (xf, i) => {
    'worklet';
    void tick.value;
    const b = list.value[i];
    const d = slots[i].size * unit * b.scale;
    // 떠오른 물체일수록 그림자가 멀고 넓다
    const up = slots[i].bob ? smooth(0.12, 0.95, p.value) : 0;
    const scale = (d * (1.12 + 0.14 * up)) / CELL;
    const half = (CELL / 2) * scale;
    xf.set(scale, 0, b.x - half + d * 0.05, b.y - half + d * (0.09 + 0.2 * up));
  });

  return (
    <Group opacity={opacity}>
      <Atlas image={atlas} sprites={shadows} transforms={shade} />
      <Atlas
        image={atlas}
        sprites={sprites}
        transforms={place}
        sampling={{ filter: 1, mipmap: 0 }}
      />
    </Group>
  );
}
