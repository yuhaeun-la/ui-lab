import {
  useAnimatedReaction,
  useFrameCallback,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';

import { mix, smooth } from './math';
import type { Motion } from './types';

/** 물체 하나가 닫힌 화면과 열린 화면에서 있을 자리. 위치는 폭·높이에 대한 비율이다. */
export interface Slot {
  size: number;
  from: readonly [number, number];
  to: readonly [number, number];
  /** 기울기(rad): [닫힘, 열림] */
  tilt: readonly [number, number];
  /** 크기 배율: [닫힘, 열림] */
  grow?: readonly [number, number];
  /** 용수철 세기. 작을수록 늦게 따라온다 */
  pull: number;
  /** 열린 뒤 제자리에서 떠다니는 거리(pt) */
  bob?: number;
}

export interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  scale: number;
}

export interface Bodies {
  list: SharedValue<Body[]>;
  /** 물체가 움직인 프레임마다 늘어난다. 이 값이 바뀔 때만 다시 그린다 */
  tick: SharedValue<number>;
}

/**
 * 각 물체를 제자리로 당기는 용수철 계산. UI 스레드에서 돈다.
 * firmness 1 = 흔들리지 않고 멈춤, 작을수록 출렁인다.
 */
export function useBodies(slots: readonly Slot[], m: Motion, firmness = 0.72): Bodies {
  const { w, h, p, reduceMotion } = m;
  const list = useSharedValue<Body[]>(
    slots.map((s) => ({
      x: s.from[0] * w,
      y: s.from[1] * h,
      vx: 0,
      vy: 0,
      angle: s.tilt[0],
      scale: s.grow?.[0] ?? 1,
    })),
  );
  const tick = useSharedValue(0);

  useFrameCallback((frame) => {
    const dt = Math.min(frame.timeSincePreviousFrame ?? 16, 32) / 1000;
    if (dt <= 0) return;
    const seconds = frame.timeSinceFirstFrame / 1000;
    const rise = smooth(0.12, 0.95, p.get());
    let moving = 0;
    // 배열을 제자리에서 고치고 tick 으로 알린다
    const all = list.get();
    for (let i = 0; i < slots.length; i++) {
      const s = slots[i];
      const b = all[i];
      const bob = (s.bob ?? 0) * rise;
      const gx = mix(s.from[0], s.to[0], rise) * w + Math.sin(seconds * 0.55 + i * 1.7) * 0.6 * bob;
      const gy = mix(s.from[1], s.to[1], rise) * h + Math.sin(seconds * 0.8 + i * 2.3) * bob;
      const damp = 2 * Math.sqrt(s.pull) * firmness;
      b.vx += ((gx - b.x) * s.pull - b.vx * damp) * dt;
      b.vy += ((gy - b.y) * s.pull - b.vy * damp) * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      const lean = Math.max(-0.35, Math.min(0.35, b.vx * 0.0016 + b.vy * 0.0004));
      b.angle = mix(s.tilt[0], s.tilt[1], rise) + lean;
      b.scale = mix(s.grow?.[0] ?? 1, s.grow?.[1] ?? 1, rise);
      moving = Math.max(moving, Math.abs(b.vx), Math.abs(b.vy));
    }
    if (moving > 0.05) tick.set(tick.get() + 1);
  }, !reduceMotion);

  // 동작 줄이기: 중간 과정 없이 자리만 바꾼다. 장면 전체의 페이드는 GlassWelcome 이 맡는다
  useAnimatedReaction(
    () => (reduceMotion ? (p.get() > 0.5 ? 1 : 0) : -1),
    (state) => {
      if (state < 0) return;
      const open = state === 1 ? 1 : 0;
      const all = list.get();
      for (let i = 0; i < slots.length; i++) {
        const s = slots[i];
        const spot = open ? s.to : s.from;
        all[i].x = spot[0] * w;
        all[i].y = spot[1] * h;
        all[i].angle = s.tilt[open];
        all[i].scale = s.grow?.[open] ?? 1;
      }
      tick.set(tick.get() + 1);
    },
  );

  return { list, tick };
}
