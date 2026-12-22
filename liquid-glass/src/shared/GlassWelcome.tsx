import {
  Canvas,
  DisplacementMap,
  Fill,
  Group,
  Paint,
  RuntimeShader,
  Shader,
  Text as SkiaText,
  useFont,
} from '@shopify/react-native-skia';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useMemo, useState } from 'react';
import {
  PixelRatio,
  Platform,
  StyleSheet,
  useColorScheme,
  useWindowDimensions,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useDerivedValue,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import {
  HINT_ABOVE,
  MAX_DROPS,
  crestY,
  dropletGlassEffect,
  gateY,
  glassAt,
  glassEffect,
  openY,
} from './glass';
import { mix, rest, smooth } from './math';
import { WEB_RANGE, webGlass } from './glassWeb';
import { measure } from './measure';
import type { Design, Motion } from './types';

const SETTLE = { stiffness: 130, damping: 19, mass: 1 } as const;
const NO_DROPS = new Array<number>(MAX_DROPS * 4).fill(0);
const useNoDrops = () => useSharedValue(NO_DROPS);

/** 문구의 서체(Fraunces 400, 작은 크기용)와 글자 크기·줄 높이(pt) */
const HEADLINE_FACE = require('../../assets/fonts/Fraunces30-Regular.ttf');
const HEADLINE_SIZE = 30;
const HEADLINE_LINE = 36;

/** 웹에서 손가락으로 밀 때 브라우저가 페이지를 스크롤하거나 글자를 선택하지 않게 한다 */
const WEB_TOUCH = Platform.OS === 'web' ? ({ touchAction: 'none', userSelect: 'none' } as object) : null;

/** 웹에서 무대가 커질 수 있는 한도(pt) */
const STAGE = { w: 430, h: 932 };

const tap = () => {
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
};

interface Props {
  design: Design;
  /** 처음부터 열린 상태로 보여 준다 */
  startOpen?: boolean;
  /** "시작하기"를 눌렀을 때 */
  onStart: () => void;
}

/** 모든 디자인이 함께 쓰는 틀: 밀어 올리는 동작, 유리, 문구, 버튼, 접근성. */
export function GlassWelcome({ design, startOpen = false, onStart }: Props) {
  const win = useWindowDimensions();
  // 넓은 브라우저 창에서는 전화기 크기의 무대를 가운데에 둔다. 화면 폭에 맞춰 키우면 글자와 유리가 너무 커진다
  const w = Platform.OS === 'web' ? Math.min(win.width, STAGE.w) : win.width;
  const h = Platform.OS === 'web' ? Math.min(win.height, STAGE.h) : win.height;
  const palette = design.palettes[useColorScheme() === 'dark' ? 'dark' : 'light'];
  const reduceMotion = useReducedMotion();
  const pd = PixelRatio.get();
  const unit = w / 402;
  const travel = gateY(h) - openY(h);

  // 시스템의 글자 크기 설정을 1.4배까지 따른다
  const fontScale = Math.min(PixelRatio.getFontScale(), 1.4);
  const headlineFont = useFont(HEADLINE_FACE, HEADLINE_SIZE * fontScale);
  const headlineLine = HEADLINE_LINE * fontScale;
  const headlineLines = useMemo(() => design.copy.headline.split('\n'), [design]);

  const [isOpen, setIsOpen] = useState(startOpen);
  const start = startOpen ? 1 : 0;

  // ── 화면을 움직이는 값 ─────────────────────────────────────────────
  const p = useSharedValue(start); // 0 = 닫힘, 1 = 열림
  const side = useSharedValue(0); // 옆으로 끌린 거리(pt)
  const press = useSharedValue(0);
  const veil = useSharedValue(0); // 동작 줄이기에서 쓰는 페이드
  const grabbed = useSharedValue(0);
  const target = useSharedValue(start);
  const reveal = useSharedValue(start); // 문구는 돌이 지나간 뒤에 나온다

  const lagX = useSharedValue(0);
  const lagY = useSharedValue(0);
  const stir = useSharedValue(0);
  const clock = useSharedValue(0);
  const seconds = useSharedValue(0);
  const squash = useSharedValue(0); // 출렁임: 양수면 세로로 늘어난다
  const squashSpeed = useSharedValue(0);
  const last = useSharedValue({ x: w / 2, y: gateY(h) });

  const m = useMemo<Motion>(
    () => ({ w, h, unit, palette, reduceMotion, p, seconds }),
    [w, h, unit, palette, reduceMotion, p, seconds],
  );
  // worklet 에는 숫자만 넘긴다
  const wobble = design.glass.wobble;
  const splitting = design.glass.split;
  const hasDrops = design.useDrops !== undefined;
  const useDrops = design.useDrops ?? useNoDrops;
  const drops = useDrops(m);

  useFrameCallback((frame) => {
    const dt = Math.min(frame.timeSincePreviousFrame ?? 16, 32) / 1000;
    if (dt <= 0) return;
    seconds.set(frame.timeSinceFirstFrame / 1000);
    const glass = glassAt(p.get(), side.get(), w, h);

    // 유리 안쪽 그림은 유리보다 늦게 움직인다
    const vx = (glass.cx - last.get().x) / dt;
    const vy = (glass.cy - last.get().y) / dt;
    last.set({ x: glass.cx, y: glass.cy });
    const follow = 1 - Math.exp(-dt * 11);
    lagX.set(rest(mix(lagX.get(), 24 * Math.tanh(vx / 700), follow)));
    lagY.set(rest(mix(lagY.get(), 24 * Math.tanh(vy / 700), follow)));
    const force = Math.min(1, Math.hypot(vx, vy) / 520);
    stir.set(rest(mix(stir.get(), force, 1 - Math.exp(-dt * (force > stir.get() ? 14 : 3)))));
    if (stir.get() > 0) clock.set(clock.get() + dt);

    if (wobble > 0) {
      const pullTo = Math.tanh(vy / 900) * -0.2 * wobble;
      const v = squashSpeed.get() + ((pullTo - squash.get()) * 300 - squashSpeed.get() * 7) * dt;
      const still = Math.abs(v) < 0.01 && Math.abs(squash.get()) < 0.002;
      squashSpeed.set(still ? 0 : v);
      squash.set(still ? 0 : squash.get() + v * dt);
    }
  }, !reduceMotion);

  // ── 열고 닫기 ──────────────────────────────────────────────────────
  const settle = (open: number, velocity: number) => {
    'worklet';
    const changed = target.get() !== open;
    target.set(open);
    side.set(withSpring(0, SETTLE));
    if (changed) {
      reveal.set(
        open === 1 && !reduceMotion
          ? withDelay(420, withTiming(1, { duration: 280 }))
          : withTiming(open, { duration: 120 }),
      );
    }
    if (reduceMotion) {
      if (!changed) return;
      // 이 페이드는 '동작 줄이기'를 위한 것이므로 그 설정에서도 재생한다
      veil.set(
        withSequence(
          ReduceMotion.Never,
          withTiming(1, { duration: 140, reduceMotion: ReduceMotion.Never }, (done) => {
            'worklet';
            if (!done) return;
            p.set(target.get());
          }),
          withTiming(0, { duration: 200, reduceMotion: ReduceMotion.Never }),
        ),
      );
    } else {
      p.set(withSpring(open, { ...SETTLE, velocity }));
    }
    if (changed) {
      scheduleOnRN(setIsOpen, open === 1);
      scheduleOnRN(tap);
    }
  };

  const pan = Gesture.Pan()
    .activeOffsetY([-6, 6])
    .onStart(() => {
      grabbed.set(p.get());
    })
    .onUpdate((e) => {
      if (reduceMotion) return;
      const raw = grabbed.get() - e.translationY / travel;
      // 끝을 넘으면 손가락의 4분의 1만 따라간다
      p.set(raw > 1 ? 1 + (raw - 1) * 0.25 : raw < 0 ? raw * 0.25 : raw);
      side.set(70 * Math.tanh(e.translationX / 160));
    })
    .onEnd((e) => {
      const speed = -e.velocityY / travel;
      const landing = grabbed.get() - e.translationY / travel + speed * 0.18;
      settle(landing > 0.5 ? 1 : 0, speed);
    })
    .onFinalize((_e, success) => {
      // 전화나 알림 때문에 제스처가 끊겨도 중간에 멈춰 있지 않게 한다
      if (!success && p.get() !== target.get()) settle(target.get(), 0);
    });

  const touch = Gesture.Tap()
    .maxDistance(12)
    .onBegin((e) => {
      const g = glassAt(p.get(), side.get(), w, h);
      const hit = Math.abs(e.x - g.cx) <= g.hw && Math.abs(e.y - g.cy) <= g.hh;
      if (hit) press.set(withTiming(1, { duration: 110 }));
    })
    .onEnd((e) => {
      const g = glassAt(p.get(), side.get(), w, h);
      if (Math.abs(e.x - g.cx) > g.hw || Math.abs(e.y - g.cy) > g.hh) return;
      if (target.get() === 1) {
        if (p.get() > 0.9) scheduleOnRN(onStart);
      } else {
        settle(1, 0);
      }
    })
    .onFinalize(() => {
      press.set(withTiming(0, { duration: 180 }));
    });

  const activate = useCallback(() => {
    if (isOpen) onStart();
    else settle(1, 0);
    // settle 은 shared value 만 다루므로 렌더마다 같은 일을 한다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, onStart]);

  // ── 그리기 ─────────────────────────────────────────────────────────
  const glassUniforms = useDerivedValue(() => {
    const g = glassAt(p.get(), side.get(), w, h);
    const s = squash.get();
    return {
      pd,
      size: [w, h],
      c: [g.cx, g.cy],
      half_: [g.hw * (1 - s), g.hh * (1 + s)],
      lag: [lagX.get(), lagY.get()],
      open: smooth(0.35, 1, p.get()),
      press: press.get(),
      stir: stir.get(),
      time: clock.get(),
      night: palette.night,
      splitting,
      milk: [...palette.milk],
      pill: [...palette.pill],
      tint: [...palette.tint],
      ...(hasDrops ? { drops: drops.get() } : null),
    };
  });

  const hintStyle = useAnimatedStyle(() => ({ opacity: 1 - smooth(0.02, 0.22, p.get()) }));
  const actionStyle = useAnimatedStyle(() => {
    const g = glassAt(p.get(), side.get(), w, h);
    return {
      opacity: smooth(0.78, 0.97, p.get()),
      transform: [
        { translateX: g.cx - w / 2 },
        { translateY: g.cy - 40 },
        { scale: 1 - 0.03 * press.get() },
      ],
    };
  });
  const headlineStyle = useAnimatedStyle(() => ({
    opacity: reveal.get() * smooth(0.66, 0.98, p.get()),
    transform: [{ translateY: 12 * (1 - reveal.get()) }],
  }));
  const veilStyle = useAnimatedStyle(() => ({ opacity: veil.get() }));

  const resting = glassAt(isOpen ? 1 : 0, 0, w, h);
  const web = Platform.OS === 'web' ? webGlass(hasDrops) : null;

  return (
    <View style={[styles.frame, { backgroundColor: palette.ground }]}>
    <GestureDetector gesture={Gesture.Race(pan, touch)}>
      <View style={[styles.root, WEB_TOUCH, { width: w, height: h, backgroundColor: palette.ground }]}>
        <StatusBar style={palette.night ? 'light' : 'dark'} />

        <Canvas style={StyleSheet.absoluteFill} accessible={false}>
          <Group transform={[{ scale: 1 / pd }]}>
            <Group
              transform={[{ scale: pd }]}
              layer={
                web ? (
                  // 웹에는 RuntimeShader 이미지 필터가 없어 displacement map 으로 굴절을 만든다(glassWeb.ts)
                  <Paint>
                    <DisplacementMap channelX="r" channelY="g" scale={WEB_RANGE * pd}>
                      <Shader source={web.field} uniforms={glassUniforms} />
                    </DisplacementMap>
                  </Paint>
                ) : (
                  <Paint>
                    <RuntimeShader
                      source={hasDrops ? dropletGlassEffect : glassEffect}
                      uniforms={glassUniforms}
                    />
                  </Paint>
                )
              }
            >
              <design.Scene m={m} />
            </Group>
          </Group>
          {web && (
            <>
              <Fill blendMode="multiply">
                <Shader source={web.tint} uniforms={glassUniforms} />
              </Fill>
              <Fill>
                <Shader source={web.look} uniforms={glassUniforms} />
              </Fill>
            </>
          )}
        </Canvas>

        {/* 안내 문구는 큰 구의 꼭대기 바로 위, 큰 글자와 구 사이에 둔다 */}
        <Animated.View
          style={[styles.hint, { top: crestY(w, h) - HINT_ABOVE * unit - 8 }, hintStyle]}
          pointerEvents="none"
        >
          <Animated.Text
            style={[styles.hintText, { color: palette.ink }]}
            maxFontSizeMultiplier={1.4}
            accessibilityElementsHidden
          >
            {design.copy.hint}
          </Animated.Text>
        </Animated.View>

        {/* 글자를 키우면 버튼 쪽이 아니라 위로 늘어난다 */}
        <Animated.View
          style={[
            styles.headline,
            { bottom: h - openY(h) + 56, height: headlineLines.length * headlineLine },
            headlineStyle,
          ]}
          pointerEvents="none"
          accessible={isOpen}
          accessibilityRole="header"
          accessibilityLabel={headlineLines.join(' ')}
          accessibilityElementsHidden={!isOpen}
          importantForAccessibility={isOpen ? 'yes' : 'no-hide-descendants'}
        >
          {/* 앱에 넣은 서체는 캔버스에서만 쓸 수 있어 문구를 캔버스에 그린다. 읽어 주는 말은 위의 라벨이 맡는다 */}
          <Canvas style={StyleSheet.absoluteFill} accessible={false}>
            {headlineFont &&
              headlineLines.map((line, i) => {
                const box = measure(headlineFont, line);
                return (
                  <SkiaText
                    key={i}
                    text={line}
                    font={headlineFont}
                    x={(w - 48 - box.width) / 2 - box.x}
                    y={(i + 0.74) * headlineLine}
                    color={palette.ink}
                  />
                );
              })}
          </Canvas>
        </Animated.View>

        <Animated.View style={[styles.action, actionStyle]} pointerEvents="none">
          <Animated.Text
            style={[styles.actionText, { color: palette.label }]}
            maxFontSizeMultiplier={1.4}
            accessibilityElementsHidden
          >
            {design.copy.action}
          </Animated.Text>
        </Animated.View>

        {/* 캔버스 그림은 VoiceOver 가 읽지 못하므로 같은 자리에 버튼을 둔다 */}
        <View
          accessible
          accessibilityRole="button"
          accessibilityLabel={isOpen ? design.copy.action : `${design.copy.spoken}, open`}
          onAccessibilityTap={activate}
          style={{
            position: 'absolute',
            left: resting.cx - resting.hw,
            top: resting.cy - resting.hh,
            width: resting.hw * 2,
            height: Math.min(resting.hh * 2, h - (resting.cy - resting.hh)),
          }}
        />

        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { backgroundColor: palette.ground }, veilStyle]}
        />
      </View>
    </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  root: { overflow: 'hidden' },
  hint: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  hintText: { fontSize: 13, fontWeight: '600', letterSpacing: 1.6, textTransform: 'uppercase' },
  headline: { position: 'absolute', left: 24, right: 24 },
  action: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: { fontSize: 20, fontWeight: '700' },
});
