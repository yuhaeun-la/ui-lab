import {
  BlendMode,
  BlurStyle,
  FilterMode,
  MipmapMode,
  Picture,
  Skia,
  TileMode,
  VertexMode,
  useImage,
  type SkCanvas,
  type SkPath,
  type SkShader,
} from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { useDerivedValue, useFrameCallback, useSharedValue } from 'react-native-reanimated';

import { Backdrop } from '../shared/Backdrop';
import { mix, smooth } from '../shared/math';
import type { Design, Motion } from '../shared/types';
import { Word } from '../shared/Word';

interface Fish {
  /** 몸길이(pt) */
  size: number;
  /** 구운 잉어 묶음에서 몇 번째 그림을 쓸지: 0 홍백 1 주황 2 삼색 3 노랑 4 먹색 */
  row: 0 | 1 | 2 | 3 | 4;
  /** 헤엄치는 길: 닫힌 화면과 열린 화면에서의 중심과 반지름(비율) */
  gate: readonly [number, number, number, number];
  open: readonly [number, number, number, number];
  pace: number;
  start: number;
}

/** 구운 잉어 묶음(assets/scenes/koi.png). 한 마리가 가로 680px, 세로 320px 이고 머리가 왼쪽이다 */
const ART = { w: 680, h: 320, nose: 40, tail: 632 };
/** 그림의 가로 1px 이 등뼈 위에서 차지하는 길이. 코가 k = 0, 꼬리지느러미 끝이 k = 1.42 다 */
const K_PER_PX = 1.42 / (ART.tail - ART.nose);
/** 그림의 반폭을 몸길이로 나눈 값 */
const HALF = (ART.h / 2) * K_PER_PX;
/** 그림을 등뼈를 따라 몇 토막으로 나눠 휠지 */
const RINGS = 16;

// 처음 두 마리는 닫힌 화면에서도 위쪽 물에서 돈다. 나머지는 큰 구 안에 모여 있다
const SCHOOL: readonly Fish[] = [
  { size: 104, row: 0, gate: [0.56, 0.17, 0.2, 0.06], open: [0.5, 0.15, 0.36, 0.04], pace: 0.62, start: 0 },
  { size: 88, row: 1, gate: [0.44, 0.31, 0.18, 0.05], open: [0.46, 0.405, 0.38, 0.025], pace: -0.7, start: 2.1 },
  { size: 96, row: 2, gate: [0.55, 0.92, 0.3, 0.04], open: [0.55, 0.3, 0.44, 0.13], pace: 0.5, start: 3.6 },
  { size: 66, row: 3, gate: [0.45, 0.86, 0.17, 0.035], open: [0.3, 0.14, 0.2, 0.045], pace: -0.9, start: 5 },
  { size: 74, row: 1, gate: [0.52, 0.94, 0.24, 0.035], open: [0.72, 0.395, 0.2, 0.03], pace: 0.8, start: 1.2 },
  { size: 58, row: 4, gate: [0.4, 0.93, 0.18, 0.04], open: [0.34, 0.9, 0.24, 0.05], pace: 0.75, start: 4.2 },
  { size: 78, row: 0, gate: [0.6, 0.9, 0.16, 0.05], open: [0.62, 0.88, 0.28, 0.06], pace: -0.6, start: 0.7 },
];

interface Swimmer {
  x: number;
  y: number;
  heading: number;
  /** 도는 속도(rad/s). 몸이 이만큼 휜다 */
  turn: number;
  phase: number;
  speed: number;
}

const TAU = Math.PI * 2;
const SPINE = [0, 0.09, 0.2, 0.34, 0.5, 0.66, 0.8, 0.9, 1];
const WIDTH = [0.03, 0.098, 0.132, 0.142, 0.126, 0.092, 0.056, 0.034, 0.026];

const goalOf = (f: Fish, rise: number, t: number, w: number, h: number) => {
  'worklet';
  const a = f.start + t * f.pace;
  const c = f.gate;
  const o = f.open;
  return {
    x: (mix(c[0], o[0], rise) + Math.cos(a) * mix(c[2], o[2], rise)) * w,
    y: (mix(c[1], o[1], rise) + Math.sin(a) * mix(c[3], o[3], rise)) * h,
  };
};

/** 등뼈 위의 한 점. 꼬리로 갈수록 크게 흔들리고, 도는 쪽으로 휜다. */
const spineAt = (s: Swimmer, len: number, k: number, side: number) => {
  'worklet';
  // 그림은 코보다 조금 앞에서 시작한다. 그 구간은 휘지 않는다
  const kk = Math.max(k, 0);
  const sway = Math.sin(s.phase - kk * 3.4) * 0.085 * Math.pow(kk, 1.5) * len;
  const bend = -s.turn * 0.11 * kk * kk * len;
  const along = (0.42 - k) * len;
  const across = sway + bend + side;
  const cos = Math.cos(s.heading);
  const sin = Math.sin(s.heading);
  return { x: s.x + cos * along - sin * across, y: s.y + sin * along + cos * across };
};

const bodyPath = (s: Swimmer, len: number): SkPath => {
  'worklet';
  const left: { x: number; y: number }[] = [];
  const right: { x: number; y: number }[] = [];
  for (let i = 0; i < SPINE.length; i++) {
    left.push(spineAt(s, len, SPINE[i], -WIDTH[i] * len));
    right.push(spineAt(s, len, SPINE[i], WIDTH[i] * len));
  }
  const ring = left.concat(right.reverse());
  const n = ring.length;
  const b = Skia.PathBuilder.Make();
  b.moveTo((ring[n - 1].x + ring[0].x) / 2, (ring[n - 1].y + ring[0].y) / 2);
  for (let i = 0; i < n; i++) {
    const next = ring[(i + 1) % n];
    b.quadTo(ring[i].x, ring[i].y, (ring[i].x + next.x) / 2, (ring[i].y + next.y) / 2);
  }
  b.close();
  return b.detach();
};

const finPath = (points: { x: number; y: number }[]): SkPath => {
  'worklet';
  const b = Skia.PathBuilder.Make();
  b.moveTo(points[0].x, points[0].y);
  for (let i = 1; i + 1 < points.length; i += 2) {
    b.quadTo(points[i].x, points[i].y, points[i + 1].x, points[i + 1].y);
  }
  b.close();
  return b.detach();
};

/** 구운 잉어 그림을 등뼈를 따라 띠 모양 그물망에 입혀 그린다. 그래서 헤엄칠 때 몸이 휜다. */
const drawFish = (canvas: SkCanvas, f: Fish, s: Swimmer, unit: number, skin: SkShader) => {
  'worklet';
  const len = f.size * unit;
  const at = (k: number, side: number) => {
    'worklet';
    return spineAt(s, len, k, side * len);
  };
  const paint = Skia.Paint();
  paint.setAntiAlias(true);

  // 바닥에 떨어진 그림자. 몸통과 꼬리의 윤곽만 흐리게 찍는다
  const body = bodyPath(s, len);
  const tail = finPath([
    at(0.94, 0), at(1.12, -0.05), at(1.42, -0.17), at(1.3, -0.04), at(1.26, 0),
    at(1.3, 0.04), at(1.42, 0.17), at(1.12, 0.05), at(0.94, 0),
  ]);
  canvas.save();
  canvas.translate(9 * unit, 17 * unit);
  paint.setColor(Skia.Color('rgba(0,17,30,0.5)'));
  paint.setMaskFilter(Skia.MaskFilter.MakeBlur(BlurStyle.Normal, 5 * unit, true));
  canvas.drawPath(body, paint);
  canvas.drawPath(tail, paint);
  paint.setMaskFilter(null);
  canvas.restore();

  const positions: { x: number; y: number }[] = [];
  const texs: { x: number; y: number }[] = [];
  const top = f.row * ART.h;
  for (let j = 0; j <= RINGS; j++) {
    const x = (ART.w * j) / RINGS;
    const k = (x - ART.nose) * K_PER_PX;
    positions.push(at(k, -HALF), at(k, HALF));
    texs.push({ x, y: top + 0.5 }, { x, y: top + ART.h - 0.5 });
  }
  paint.setColor(Skia.Color('white'));
  paint.setShader(skin);
  canvas.drawVertices(
    Skia.MakeVertices(VertexMode.TriangleStrip, positions, texs),
    BlendMode.SrcOver,
    paint,
  );
};

function School({ m }: { m: Motion }) {
  const { w, h, unit, p, reduceMotion } = m;
  const koi = useImage(require('../../assets/scenes/koi.png'));
  const skin = useMemo(
    () => koi?.makeShaderOptions(TileMode.Clamp, TileMode.Clamp, FilterMode.Linear, MipmapMode.None) ?? null,
    [koi],
  );
  const tick = useSharedValue(0);
  const swimmers = useSharedValue<Swimmer[]>(
    SCHOOL.map((f) => {
      const g = goalOf(f, 0, 0, w, h);
      return { x: g.x, y: g.y, heading: f.start + (f.pace > 0 ? 1.57 : -1.57), turn: 0, phase: f.start, speed: 30 };
    }),
  );

  useFrameCallback((frame) => {
    const dt = Math.min(frame.timeSincePreviousFrame ?? 16, 32) / 1000;
    if (dt <= 0) return;
    const t = frame.timeSinceFirstFrame / 1000;
    const rise = smooth(0.1, 0.8, p.get());
    const all = swimmers.get();
    for (let i = 0; i < SCHOOL.length; i++) {
      const f = SCHOOL[i];
      const s = all[i];
      // 조금 앞의 목표를 바라보고, 멀수록 빨리 헤엄친다
      const g = goalOf(f, rise, t + 0.5, w, h);
      const dx = g.x - s.x;
      const dy = g.y - s.y;
      const far = Math.hypot(dx, dy);
      const want = Math.min(620 * unit, 14 + far * 2.1);
      s.speed = mix(s.speed, want, 1 - Math.exp(-dt * 5));
      let diff = Math.atan2(dy, dx) - s.heading;
      diff -= Math.round(diff / TAU) * TAU;
      const limit = 2.4 + s.speed * 0.02;
      const turn = Math.max(-limit, Math.min(limit, diff * 5));
      s.turn = mix(s.turn, turn, 1 - Math.exp(-dt * 9));
      s.heading += s.turn * dt;
      s.x += Math.cos(s.heading) * s.speed * dt;
      s.y += Math.sin(s.heading) * s.speed * dt;
      s.phase += dt * (4.5 + Math.min(s.speed, 420) * 0.045);
    }
    tick.set(tick.get() + 1);
  }, !reduceMotion);

  const picture = useDerivedValue(() => {
    void tick.value;
    const recorder = Skia.PictureRecorder();
    const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, w, h));
    for (let i = 0; skin && i < SCHOOL.length; i++) {
      let s = swimmers.value[i];
      if (reduceMotion) {
        // 동작 줄이기: 헤엄치지 않고 열림·닫힘에 맞는 자리에 떠 있는다
        const g = goalOf(SCHOOL[i], p.value > 0.5 ? 1 : 0, 0, w, h);
        s = { ...s, x: g.x, y: g.y };
      }
      drawFish(canvas, SCHOOL[i], s, unit, skin);
    }
    return recorder.finishRecordingAsPicture();
  });
  return <Picture picture={picture} />;
}

function Scene({ m }: { m: Motion }) {
  return (
    <>
      <Backdrop m={m} source={require('../../assets/scenes/water.jpg')} />
      <School m={m} />
      <Word m={m} text="swim" face="lightItalic" span={0.68} openY={0.29} />
    </>
  );
}

// 구운 물 그림이 어두운 청록이라 밝은 모드에서도 같은 색을 쓴다
const DEEP = {
  ground: '#0A4A50',
  ink: '#F3EFE4',
  accent: '#F3EFE4',
  night: 1,
  milk: [0.1, 0.34, 0.36],
  pill: [1, 0.97, 0.9],
  label: '#0A4A50',
  tint: [0.96, 1, 1],
} as const;

export const pond: Design = {
  id: 'pond',
  title: 'Koi pond',
  summary: 'Slide the bowl up and the koi swim out across the screen',
  copy: {
    hint: 'Swipe up',
    headline: "The water\u2019s fine.\nCome on in.",
    action: 'Get started',
    spoken: 'swim',
  },
  palettes: { light: DEEP, dark: DEEP },
  glass: { split: 1, wobble: 0 },
  Scene,
};
