import { Skia } from '@shopify/react-native-skia';

import { clamp01, mix } from './math';

// ── 모양 ─────────────────────────────────────────────────────────────

export interface Glass {
  cx: number;
  cy: number;
  /** 가로·세로 반지름. 둘이 같으면 구, 다르면 알약 모양이다 */
  hw: number;
  hh: number;
}

export const gateY = (h: number) => {
  'worklet';
  return h * 1.02;
};

export const openY = (h: number) => {
  'worklet';
  return h * 0.68;
};

/** 닫힌 화면에서 큰 구의 꼭대기가 있는 높이(pt) */
export const crestY = (w: number, h: number) => {
  'worklet';
  return gateY(h) - w * 0.6;
};

/** 닫힌 화면에서 구의 꼭대기 위로 띄우는 거리(폭 402pt 기준 pt): 안내 문구의 중심, 큰 글자의 아랫변 */
export const HINT_ABOVE = 34;
export const WORD_ABOVE = 78;

/** p = 0 이면 바닥의 큰 구, p = 1 이면 "시작하기" 버튼이다. */
export const glassAt = (p: number, dx: number, w: number, h: number): Glass => {
  'worklet';
  const t = clamp01(p);
  return {
    cx: w / 2 + dx,
    cy: mix(gateY(h), openY(h), p),
    hw: mix(w * 0.6, Math.min(w * 0.36, 160), t),
    hh: mix(w * 0.6, 32, t),
  };
};

// ── 셰이더 ───────────────────────────────────────────────────────────

export const compile = (name: string, source: string) => {
  const effect = Skia.RuntimeEffect.Make(source);
  if (!effect) throw new Error(`${name} 셰이더를 컴파일하지 못했습니다`);
  return effect;
};

export const NOISE = `
float hash(float2 q) {
  float3 v = fract(float3(q.xyx) * 0.1031);
  v += dot(v, v.yzx + 33.33);
  return fract((v.x + v.y) * v.z);
}
float noise(float2 q) {
  float2 i = floor(q), f = fract(q);
  float2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + float2(1, 0)), u.x),
             mix(hash(i + float2(0, 1)), hash(i + float2(1, 1)), u.x), u.y);
}
`;

/** 작은 물방울의 최대 개수 */
export const MAX_DROPS = 14;

/**
 * 유리. 뒤에 그려진 장면 전체(image)를 받아 픽셀을 밀어서(displacement) 다시 그린다.
 *
 * 1. 안쪽: 중심 쪽으로 당겨 읽어 확대한다.
 * 2. 가장자리(bezel): 볼록한 단면의 기울기만큼 안쪽으로 세게 밀어 읽는다.
 * 3. 빨강·초록·파랑을 조금씩 다른 거리에서 읽어 테두리에 색이 갈라진다.
 * 4. 움직이는 동안 안쪽 그림이 유리보다 늦게 따라온다(lag).
 *
 * 필터는 물리 픽셀로 돌기 때문에 pd(화면 배율)로 pt 와 px 를 오간다.
 * drops 가 있으면 작은 물방울을 함께 계산하고, 가까이 닿으면 큰 유리와 이어 붙인다.
 */
/** 버튼에 색을 섞는 세기: 가장자리와 가운데. 낮출수록 뒤 그림이 더 비치고 명암 대비는 내려간다 */
export const FILL_RIM = '0.32';
export const FILL_CORE = '0.72';

const source = (drops: boolean) => `
uniform shader image;
uniform float pd;
uniform float2 size;
uniform float2 c;
uniform float2 half_;
uniform float2 lag;
uniform float open;
uniform float press;
uniform float stir;
uniform float time;
uniform float night;
uniform float splitting;
uniform float3 milk;
uniform float3 pill;
uniform float3 tint;
${drops ? `uniform float4 drops[${MAX_DROPS}];` : ''}

float sdf(float2 q) {
  float r = min(half_.x, half_.y);
  float2 b = half_ - r;
  float2 e = abs(q) - b;
  return length(max(e, 0.0)) + min(max(e.x, e.y), 0.0) - r;
}
float2 grad(float2 q) {
  float r = min(half_.x, half_.y);
  float2 v = q - clamp(q, r - half_, half_ - r);
  float l = length(v);
  return l > 1e-3 ? v / l : float2(0.0, -1.0);
}
// 물결이 바닥에 만드는 빛무늬
float ripples(float2 q) {
  float2 i = q;
  float a = 0.0;
  for (int k = 0; k < 3; k++) {
    float t = time * (0.55 - 0.12 * float(k));
    i = q + float2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x));
    a += 1.0 / length(float2(q.x / (sin(i.x + t) * 160.0 + 1e-3), q.y / (cos(i.y + t) * 160.0 + 1e-3)));
  }
  return smoothstep(0.35, 1.0, clamp(a / 90.0, 0.0, 1.0));
}
// 화면 밖에는 그림이 없으므로 가장자리에서 멈춘다
half4 sceneAt(float2 q) {
  return image.eval(clamp(q, float2(0.5), size - 0.5) * pd);
}

half4 main(float2 xy) {
  float2 p = xy / pd;
  float2 q = p - c;
  float d = sdf(q);
  float2 n = grad(q);
  float R = min(half_.x, half_.y);
  float bezel = mix(R * 0.34, R * 0.80, open);
  float push = mix(17.0, 13.0, open);
  float body = open;    // 1이면 뿌연 버튼, 0이면 맑은 유리
  float bead = 0.0;     // 1이면 작은 물방울

  ${drops ? `
  for (int k = 0; k < ${MAX_DROPS}; k++) {
    float4 o = drops[k];
    if (o.z < 0.5) continue;
    float2 e = p - o.xy;
    // 흘러내리는 방울은 위쪽이 가늘고 길다
    e.y /= 1.0 + o.w * smoothstep(0.4, -1.0, e.y / o.z);
    float dl = length(e);
    if (dl > o.z + 60.0) continue;
    float dd = dl - o.z;
    float2 dn = e / max(dl, 1e-3);
    float s = 12.0;
    float m = clamp(0.5 + 0.5 * (d - dd) / s, 0.0, 1.0);
    d = mix(d, dd, m) - s * m * (1.0 - m);
    n = mix(n, dn, m);
    q = mix(q, e, m);
    R = mix(R, o.z, m);
    bezel = mix(bezel, o.z * 0.95, m);
    push = mix(push, o.z * 0.40, m);
    body = mix(body, 0.0, m);
    bead = mix(bead, 1.0, m);
  }
  n /= max(length(n), 1e-3);
  ` : ''}

  if (d > 0.0) {
    half4 bg = image.eval(xy);
    float reach = mix(mix(34.0, 16.0, open), 7.0, bead);
    float fall = d - n.y * reach * 0.45;
    float shade = exp(-max(fall, 0.0) / reach) * mix(0.20, 0.42, night);
    // 유리를 지난 빛이 바로 아래에 모인다
    float glow = exp(-d / 9.0) * smoothstep(0.2, 1.0, n.y) * 0.16;
    half3 o = bg.rgb * half(1.0 - shade) + half(glow * (1.0 - night * 0.6));
    return half4(mix(bg.rgb, o, half(clamp(d * pd, 0.0, 1.0))), 1.0);
  }

  float t = clamp(-d / bezel, 0.0, 1.0);
  float inv = 1.0 - t;
  float slope = inv * inv * inv / sqrt(max(1.0 - inv * inv * inv * inv, 0.02));
  slope = min(slope, 2.6);

  float zoom = mix(0.26, 0.10, body) + press * 0.06;
  float core = smoothstep(0.0, 1.0, clamp(-d / R, 0.0, 1.0));
  // 테두리 근처는 덜 확대해야 유리에 걸친 글자가 안쪽에서도 이어져 보인다
  float even = mix(0.12 + 0.88 * smoothstep(0.05, 0.75, -d / R), 1.0, max(body, bead));
  // 작은 물방울은 볼록렌즈라 뒤의 그림이 뒤집혀 보인다
  // 확대의 중심은 화면 안에 둔다. 큰 구의 중심은 화면 아래에 있어서, 그대로 쓰면 맨 아래 몇 pt 가
  // 화면 밖을 읽게 되고 끝 줄이 세로로 늘어난다
  float2 zq = mix(float2(q.x, p.y - min(c.y, size.y)), q, bead);
  float2 back = zq * mix(zoom * even, 1.45, bead) + n * slope * push + lag * core * (1.0 - bead);
  float split = mix(0.030, 0.08, max(body, bead * 0.5)) * (0.25 + 0.75 * inv) * splitting;
  // 색이 갈라지는 폭은 1.6pt 까지만. 가장자리에서는 밀림이 커서 그대로 두면 무지개 띠가 넓게 퍼진다
  split *= min(1.0, 1.6 / max(length(back) * split, 1e-3));
  float3 o = float3(sceneAt(p - back * (1.0 + split)).r,
                    sceneAt(p - back).g,
                    sceneAt(p - back * (1.0 - split)).b);

  // 색이 있는 유리는 두꺼운 가운데가 더 진하다
  o *= mix(float3(1.0), tint, (0.55 + 0.45 * core) * (1.0 - 0.35 * body));
  // 맑은 유리일 때는 milk 를 아주 조금만 섞는다
  o = mix(o, milk, mix(0.07, 0.05, night) * (1.0 - body) * (1.0 - bead));
  // 버튼이 되면 화면마다 정한 색(pill)을 띤 유리가 된다. 바탕과 같은 색으로 두면 버튼이 바탕에 묻힌다.
  // 글자가 놓이는 가운데는 색을 더 섞고(FILL_CORE), 가장자리는 덜 섞어(FILL_RIM) 뒤 그림이 비치게 한다
  float fill = mix(${FILL_RIM}, ${FILL_CORE}, smoothstep(0.10, 0.70, t));
  o = mix(o, pill, fill * body * (1.0 - bead));

  // 밀 때 생기는 빛무늬. 남은 밝기 여유에만 더해서 하얗게 날아가지 않게 한다
  float light = ripples(q / 34.0 + 6.0) * stir * (1.0 - body) * (1.0 - bead);
  o += (1.0 - o) * light * mix(0.42, 0.20, night) * float3(1.0, 0.98, 0.90) * smoothstep(0.0, 0.25, t);

  // 두께: 가장자리 안쪽 그늘과 테두리 빛
  float under = inv * inv * smoothstep(-0.2, 1.0, n.y);
  o *= 1.0 - under * mix(0.16, 0.08, body);
  o *= 1.0 - bead * 0.28 * smoothstep(0.3, -1.0, q.y / R);
  float line = 1.0 - smoothstep(0.0, 1.6, -d);
  float2 key = normalize(float2(-0.5, -0.86));
  float lit = pow(clamp(dot(n, key), 0.0, 1.0), 1.6) + 0.55 * pow(clamp(dot(n, -key), 0.0, 1.0), 2.4);
  o += line * (0.14 + 0.72 * lit) * mix(1.0, 0.62, night) * mix(1.0, 0.45, bead);
  float sheen = smoothstep(0.0, 0.10, t) * (1.0 - smoothstep(0.10, 0.62, t));
  o += sheen * pow(clamp(dot(n, key), 0.0, 1.0), 3.0) * mix(0.20, 0.14, night) * (1.0 - bead);
  // 버튼의 반사광: 위쪽 안에 밝은 띠, 아래쪽 안에 유리를 지나 모인 빛
  float gloss = smoothstep(0.06, 0.20, t) * (1.0 - smoothstep(0.20, 0.60, t)) * smoothstep(0.25, 0.95, -n.y);
  float pool = smoothstep(0.03, 0.14, t) * (1.0 - smoothstep(0.14, 0.42, t)) * smoothstep(0.25, 0.95, n.y);
  o += (1.0 - o) * (gloss * 0.34 + pool * 0.22) * body * (1.0 - bead);
  // 물방울에 맺힌 반짝임
  float2 spot = q / R - float2(-0.34, -0.42);
  o += bead * 0.9 * (1.0 - smoothstep(0.10, 0.20, length(spot * float2(1.0, 1.4))));
  o += bead * 0.22 * smoothstep(0.35, 0.95, n.y) * smoothstep(0.05, 0.3, t) * (1.0 - smoothstep(0.3, 0.8, t));

  half4 bg = image.eval(xy);
  return half4(mix(bg.rgb, half3(clamp(o, 0.0, 1.0)), half(clamp(-d * pd, 0.0, 1.0))), 1.0);
}
`;

export const glassEffect = compile('유리', source(false));
export const dropletGlassEffect = compile('물방울 유리', source(true));
