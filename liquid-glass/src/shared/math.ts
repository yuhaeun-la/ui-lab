export const clamp01 = (v: number) => {
  'worklet';
  return Math.min(1, Math.max(0, v));
};

export const smooth = (a: number, b: number, v: number) => {
  'worklet';
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export const mix = (a: number, b: number, t: number) => {
  'worklet';
  return a + (b - a) * t;
};

/** 거의 0이면 0으로 만든다. 값이 멈춰야 캔버스도 다시 그리기를 멈춘다. */
export const rest = (v: number) => {
  'worklet';
  return Math.abs(v) < 0.004 ? 0 : v;
};
