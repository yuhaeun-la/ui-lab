import {
  Circle,
  Fill,
  Group,
  Shader,
  Skia,
  Text,
  useTypeface,
  type SkFont,
  type SkTypeface,
} from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { useDerivedValue } from 'react-native-reanimated';

import { Backdrop } from '../shared/Backdrop';
import { useBodies, type Bodies, type Slot } from '../shared/bodies';
import { NOISE, compile } from '../shared/glass';
import { measure } from '../shared/measure';
import type { Design, Motion, RGB } from '../shared/types';
import { FACES } from '../shared/Word';

/**
 * 모눈과 활자 안내선 세 줄(guides = 대문자 높이, 소문자 높이, 기준선의 y). 선이 유리를 지나며 휜다.
 * bare = 1 이면 종이는 그리지 않고 선만 낸다(아래에 깔린 종이 그림 위에 얹을 때).
 */
const paperEffect = compile('모눈종이', `
uniform float2 size;
uniform float3 paper;
uniform float3 rule;
uniform float3 guides;
uniform float night;
uniform float bare;
${NOISE}
float lineAt(float v, float step_, float width) {
  float f = abs(fract(v / step_ + 0.5) - 0.5) * step_;
  return 1.0 - smoothstep(width * 0.5, width * 0.5 + 0.6, f);
}
float guide(float y, float at) {
  return 1.0 - smoothstep(0.8, 1.4, abs(y - at));
}
half4 main(float2 p) {
  float cell = size.x * 0.1;
  float2 o = p - float2(size.x * 0.1, guides.z);
  float fine = max(lineAt(o.x, cell, 0.7), lineAt(o.y, cell, 0.7));
  float inside = step(size.x * 0.06, p.x) * step(p.x, size.x * 0.94);
  float bold = max(guide(p.y, guides.x), max(guide(p.y, guides.y), guide(p.y, guides.z))) * inside;
  if (bare > 0.5) {
    float a = 1.0 - (1.0 - fine * 0.13) * (1.0 - bold * 0.30);
    return half4(half3(rule) * a, a);
  }
  float fibre = noise(p * float2(0.9, 0.12)) * 0.5 + noise(p * 1.7) * 0.5 - 0.5;
  float3 c = paper + fibre * mix(0.018, 0.012, night);
  c = mix(c, rule, fine * mix(0.13, 0.14, night));
  c = mix(c, rule, bold * mix(0.30, 0.30, night));
  return half4(half3(c), 1.0);
}
`);

const WORD = 'Hello';
/** 낱말(마침표 제외)이 화면 폭에서 차지하는 비율 */
const SPAN = 0.68;

// 닫힌 화면에서 글자가 흩어져 있는 자리(비율), 기울기(rad), 용수철 세기. 마지막은 마침표다
const LOOSE: readonly (readonly [number, number])[] = [
  [0.246, 0.891],
  [0.426, 0.957],
  [0.579, 0.881],
  [0.687, 0.962],
  [0.779, 0.886],
  [0.5, 0.8],
];
const TILT = [-0.33, 0.47, -0.73, 1.29, 0.23, 0];
const PULL = [34, 26, 20, 30, 23, 18];

interface Glyph {
  text: string;
  /** 글자의 펜 위치에서 본 글자 그림의 중심 */
  cx: number;
  cy: number;
}

interface Layout {
  font: SkFont;
  glyphs: Glyph[];
  dot: number;
  slots: Slot[];
  guides: [number, number, number];
}

/** 글자마다 제자리(열린 화면)를 재서 자리 목록을 만든다. 글자는 자기 그림의 중심을 축으로 돈다. */
const layoutFor = (typeface: SkTypeface, w: number, h: number): Layout => {
  const probe = measure(Skia.Font(typeface, 100), WORD);
  const size = ((w * SPAN) / probe.width) * 100;
  const font = Skia.Font(typeface, size);
  const box = measure(font, WORD);
  const dot = size * 0.1;
  const cap = -measure(font, 'H').y;
  const xHeight = -measure(font, 'x').y;
  const baseline = h * 0.29 + cap / 2;
  const start = (w - box.width - dot * 2.4) / 2 - box.x;
  const advances = font.getGlyphWidths(font.getGlyphIDs(WORD));

  const glyphs: Glyph[] = [];
  const homes: [number, number][] = [];
  let pen = start;
  WORD.split('').forEach((text, i) => {
    const b = measure(font, text);
    const cx = b.x + b.width / 2;
    const cy = b.y + b.height / 2;
    glyphs.push({ text, cx, cy });
    homes.push([(pen + cx) / w, (baseline + cy) / h]);
    pen += advances[i];
  });
  homes.push([(start + box.x + box.width + dot * 1.3) / w, (baseline - dot) / h]);

  const slots = homes.map((to, i): Slot => ({
    size: 1,
    from: LOOSE[i],
    to,
    tilt: [TILT[i], 0],
    grow: [1.2, 1],
    pull: PULL[i],
  }));
  return { font, glyphs, dot, slots, guides: [baseline - cap, baseline - xHeight, baseline] };
};

function Piece({ bodies, i, children }: { bodies: Bodies; i: number; children: React.ReactNode }) {
  const { list, tick } = bodies;
  const transform = useDerivedValue(() => {
    void tick.value;
    const b = list.value[i];
    return [{ translateX: b.x }, { translateY: b.y }, { rotate: b.angle }, { scale: b.scale }];
  });
  return <Group transform={transform}>{children}</Group>;
}

function Letters({ m, layout }: { m: Motion; layout: Layout }) {
  const bodies = useBodies(layout.slots, m, 0.8);
  const { palette } = m;
  return (
    <>
      {layout.glyphs.map((g, i) => (
        <Piece key={i} bodies={bodies} i={i}>
          <Text text={g.text} font={layout.font} x={-g.cx} y={-g.cy} color={palette.ink} />
        </Piece>
      ))}
      <Piece bodies={bodies} i={layout.glyphs.length}>
        <Circle cx={0} cy={0} r={layout.dot} color={palette.accent} />
      </Piece>
    </>
  );
}

const PAPER: Record<0 | 1, { paper: RGB; rule: RGB }> = {
  0: { paper: [0.975, 0.97, 0.955], rule: [0.93, 0.42, 0.26] },
  1: { paper: [0.075, 0.075, 0.08], rule: [0.8, 0.36, 0.22] },
};

function Scene({ m }: { m: Motion }) {
  const { w, h, palette } = m;
  const typeface = useTypeface(FACES.extraBold);
  const layout = useMemo(() => (typeface ? layoutFor(typeface, w, h) : null), [typeface, w, h]);
  const { paper, rule } = PAPER[palette.night];
  // 밝은 화면에서는 미리 구운 종이 그림을 깔고 선만 얹는다. 어두운 화면은 셰이더가 종이까지 그린다
  const baked = palette.night === 0;
  return (
    <>
      {baked && <Backdrop m={m} source={require('../../assets/scenes/paper.jpg')} />}
      <Fill>
        <Shader
          source={paperEffect}
          uniforms={{
            size: [w, h],
            paper: [...paper],
            rule: [...rule],
            // 서체를 불러오기 전에는 안내선을 화면 밖에 둔다
            guides: layout?.guides ?? [-9, -9, -9],
            night: palette.night,
            bare: baked ? 1 : 0,
          }}
        />
      </Fill>
      {/* 화면 크기가 바뀌면 자리 목록이 달라지므로 글자를 새로 올린다 */}
      {layout && <Letters key={`${w}x${h}`} m={m} layout={layout} />}
    </>
  );
}

export const letters: Design = {
  id: 'type',
  title: 'Type',
  summary: 'Loose letters rise and line up as “Hello.”',
  copy: {
    hint: 'Swipe up',
    headline: 'Five letters,\none good start.',
    action: 'Get started',
    spoken: 'Hello',
  },
  palettes: {
    light: {
      ground: '#F9F7F4',
      ink: '#161616',
      accent: '#E8501F',
      night: 0,
      milk: [1, 1, 0.99],
      pill: [0, 0, 0],
      label: '#F9F7F4',
      tint: [1, 1, 1],
    },
    dark: {
      ground: '#131314',
      ink: '#F4F1EA',
      accent: '#FF6A36',
      night: 1,
      milk: [0.23, 0.22, 0.22],
      pill: [0.96, 0.94, 0.9],
      label: '#161616',
      tint: [1, 1, 1],
    },
  },
  glass: { split: 1.3, wobble: 0 },
  Scene,
};
