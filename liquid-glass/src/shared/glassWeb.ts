import { FILL_CORE, FILL_RIM, MAX_DROPS, compile } from './glass';

/**
 * 웹용 유리.
 *
 * 웹의 Skia(CanvasKit)에는 glass.ts 가 쓰는 RuntimeShader 이미지 필터가 없다. 그래서 같은 유리를 세 번에 나눠 그린다.
 *
 * 1. field: "이 픽셀은 얼마나 밀어서 읽을지"를 빨강(가로)과 초록(세로)에 적은 그림.
 *    displacement map 필터가 이 그림대로 장면을 밀어 그린다. 굴절은 여기서 생긴다.
 * 2. tint: 유리를 지난 빛에 곱하는 색. 곱하기(modulate)로 덧그린다. multiply 로 하면 장면이 비어 있는
 *    가장자리 픽셀까지 색이 칠해져 점선처럼 보인다.
 * 3. look: 그림자, 버튼 색, 테두리 빛, 반사광. 보통의 덧그리기다.
 *
 * 모양과 숫자는 glass.ts 와 같게 맞춰 둔다. 한쪽을 바꾸면 다른 쪽도 바꾼다.
 * glass.ts 와 다른 점: 밀림을 256단계로만 적을 수 있어 잡음을 섞고, 색 갈라짐은 없다.
 */

/** field 가 적을 수 있는 밀림의 폭(pt). 가운데 값이 "밀지 않음"이라 양쪽으로 절반씩 쓴다 */
export const WEB_RANGE = 200;

const head = (drops: boolean) => `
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
`;

/** 유리의 모양을 구한다: 테두리까지의 거리 d, 바깥 방향 n, 그리고 큰 유리인지 작은 물방울인지(bead) */
const shape = (drops: boolean, point: string) => `
  float2 p = ${point};
  float2 q = p - c;
  float d = sdf(q);
  float2 n = grad(q);
  float R = min(half_.x, half_.y);
  float bezel = mix(R * 0.34, R * 0.80, open);
  float push = mix(17.0, 13.0, open);
  float body = open;
  float bead = 0.0;
  ${drops ? `
  for (int k = 0; k < ${MAX_DROPS}; k++) {
    float4 o = drops[k];
    if (o.z < 0.5) continue;
    float2 e = p - o.xy;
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
`;

const field = (drops: boolean) => head(drops) + `
half4 main(float2 xy) {
  ${shape(drops, 'xy / pd')}
  float zero = 128.0 / 255.0;
  if (d > 0.0) return half4(zero, zero, 0.0, 1.0);

  float t = clamp(-d / bezel, 0.0, 1.0);
  float inv = 1.0 - t;
  float slope = min(inv * inv * inv / sqrt(max(1.0 - inv * inv * inv * inv, 0.02)), 2.6);
  float zoom = mix(0.26, 0.10, body) + press * 0.06;
  float core = smoothstep(0.0, 1.0, clamp(-d / R, 0.0, 1.0));
  float even = mix(0.12 + 0.88 * smoothstep(0.05, 0.75, -d / R), 1.0, max(body, bead));
  float2 zq = mix(float2(q.x, p.y - min(c.y, size.y)), q, bead);
  float2 back = zq * mix(zoom * even, 1.45, bead) + n * slope * push + lag * core * (1.0 - bead);

  float2 e = float2(zero) - back / ${WEB_RANGE}.0;
  // 색 한 단계가 0.8pt 쯤이라 그대로 두면 계단이 진다. 한 단계 크기의 잡음을 섞어 고르게 편다
  float2 nz = float2(fract(52.9829189 * fract(dot(xy, float2(0.06711056, 0.00583715)))),
                     fract(52.9829189 * fract(dot(xy + 17.0, float2(0.00583715, 0.06711056))))) - 0.5;
  e += nz / 255.0;
  return half4(clamp(e, 0.0, 1.0), 0.0, 1.0);
}
`;

const tintOf = (drops: boolean) => head(drops) + `
half4 main(float2 xy) {
  ${shape(drops, 'xy')}
  // 곱하기(modulate)로 덧그리므로 유리 밖은 흰색(곱해도 그대로)을 낸다
  if (d > 0.0) return half4(1.0);
  float core = smoothstep(0.0, 1.0, clamp(-d / R, 0.0, 1.0));
  float3 k = mix(float3(1.0), tint, (0.55 + 0.45 * core) * (1.0 - 0.35 * body));
  return half4(half3(mix(float3(1.0), k, clamp(-d, 0.0, 1.0))), 1.0);
}
`;

const look = (drops: boolean) => head(drops) + `
half4 main(float2 xy) {
  ${shape(drops, 'xy')}
  if (d > 0.0) {
    float reach = mix(mix(34.0, 16.0, open), 7.0, bead);
    float fall = d - n.y * reach * 0.45;
    float shade = exp(-max(fall, 0.0) / reach) * mix(0.20, 0.42, night);
    float glow = exp(-d / 9.0) * smoothstep(0.2, 1.0, n.y) * 0.16 * (1.0 - night * 0.6);
    return half4(half3(glow), max(shade, glow)) * half(clamp(d, 0.0, 1.0));
  }
  float t = clamp(-d / bezel, 0.0, 1.0);
  float inv = 1.0 - t;

  // 색: 맑은 유리에는 milk 를 조금, 버튼에는 pill 을 가운데일수록 진하게
  float hazeW = mix(0.07, 0.05, night) * (1.0 - body) * (1.0 - bead);
  float pillW = mix(${FILL_RIM}, ${FILL_CORE}, smoothstep(0.10, 0.70, t)) * body * (1.0 - bead);
  float3 rgb = milk * hazeW * (1.0 - pillW) + pill * pillW;
  float a = pillW + hazeW * (1.0 - pillW);

  // 밀 때 생기는 빛무늬
  float wave = ripples(q / 34.0 + 6.0) * stir * (1.0 - body) * (1.0 - bead)
             * mix(0.42, 0.20, night) * smoothstep(0.0, 0.25, t);
  rgb = rgb * (1.0 - wave) + float3(1.0, 0.98, 0.90) * wave;
  a = a + wave * (1.0 - a);

  // 그늘: 가장자리 안쪽, 물방울의 위쪽
  float under = inv * inv * smoothstep(-0.2, 1.0, n.y) * mix(0.16, 0.08, body);
  float cap = bead * 0.28 * smoothstep(0.3, -1.0, q.y / R);
  float dark = 1.0 - (1.0 - under) * (1.0 - cap);
  rgb *= 1.0 - dark;
  a = a + dark * (1.0 - a);

  // 빛: 테두리 선, 비스듬한 반사, 버튼의 위쪽 띠와 아래쪽 빛, 물방울의 반짝임
  float line = 1.0 - smoothstep(0.0, 1.6, -d);
  float2 key = normalize(float2(-0.5, -0.86));
  float lit = pow(clamp(dot(n, key), 0.0, 1.0), 1.6) + 0.55 * pow(clamp(dot(n, -key), 0.0, 1.0), 2.4);
  float L = line * (0.14 + 0.72 * lit) * mix(1.0, 0.62, night) * mix(1.0, 0.45, bead);
  float sheen = smoothstep(0.0, 0.10, t) * (1.0 - smoothstep(0.10, 0.62, t));
  L += sheen * pow(clamp(dot(n, key), 0.0, 1.0), 3.0) * mix(0.20, 0.14, night) * (1.0 - bead);
  float gloss = smoothstep(0.06, 0.20, t) * (1.0 - smoothstep(0.20, 0.60, t)) * smoothstep(0.25, 0.95, -n.y);
  float pool = smoothstep(0.03, 0.14, t) * (1.0 - smoothstep(0.14, 0.42, t)) * smoothstep(0.25, 0.95, n.y);
  L += (gloss * 0.34 + pool * 0.22) * body * (1.0 - bead);
  float2 spot = q / R - float2(-0.34, -0.42);
  L += bead * 0.9 * (1.0 - smoothstep(0.10, 0.20, length(spot * float2(1.0, 1.4))));
  L += bead * 0.22 * smoothstep(0.35, 0.95, n.y) * smoothstep(0.05, 0.3, t) * (1.0 - smoothstep(0.3, 0.8, t));
  L = clamp(L, 0.0, 1.0);
  rgb = rgb * (1.0 - L) + float3(L);
  a = a + L * (1.0 - a);

  return half4(half3(rgb), half(a)) * half(clamp(-d, 0.0, 1.0));
}
`;

const make = (drops: boolean) => ({
  field: compile('웹 유리 밀림', field(drops)),
  tint: compile('웹 유리 색', tintOf(drops)),
  look: compile('웹 유리 겉모습', look(drops)),
});

/** 웹에서만 쓴다. 처음 쓸 때 컴파일한다 */
let plain: ReturnType<typeof make> | undefined;
let withDrops: ReturnType<typeof make> | undefined;
export const webGlass = (drops: boolean) =>
  drops ? (withDrops ??= make(true)) : (plain ??= make(false));
