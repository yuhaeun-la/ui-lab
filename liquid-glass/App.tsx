import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  Settings,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { DESIGNS } from './src/designs';
import { GlassWelcome } from './src/shared/GlassWelcome';
import { useScheme } from './src/shared/scheme';
import type { Design } from './src/shared/types';

const COLORS = {
  light: { page: '#F4F2EE', card: '#FFFFFF', ink: '#1B1B1B', soft: '#6A6763' },
  dark: { page: '#111212', card: '#1D1E1F', ink: '#F3F1EC', soft: '#A3A09A' },
};

function Gallery({ onPick }: { onPick: (design: Design) => void }) {
  const c = COLORS[useScheme()];
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ backgroundColor: c.page }}
      contentContainerStyle={[
        styles.list,
        { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
      ]}
    >
      <StatusBar style="auto" />
      <Text style={[styles.title, { color: c.ink }]} accessibilityRole="header">
        UI Lab
      </Text>
      <Text style={[styles.lead, { color: c.soft }]}>Five welcome screens behind a glass you swipe up</Text>
      {DESIGNS.map((design) => {
        const swatch = design.palettes.light;
        return (
          <Pressable
            key={design.id}
            accessibilityRole="button"
            accessibilityLabel={design.title}
            accessibilityHint={design.summary}
            onPress={() => onPick(design)}
            style={({ pressed }) => [
              styles.row,
              { backgroundColor: c.card, opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <View style={[styles.swatch, { backgroundColor: swatch.ground }]}>
              <View style={[styles.dot, { backgroundColor: swatch.accent }]} />
            </View>
            <View style={styles.words}>
              <Text style={[styles.name, { color: c.ink }]}>{design.title}</Text>
              <Text style={[styles.summary, { color: c.soft }]}>{design.summary}</Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/**
 * 바로 열 화면을 고를 수 있다. 녹화와 화면 점검, 블로그에 넣는 시연에 쓴다.
 *   iOS: xcrun simctl launch booted com.example.liquidglass -design pond -open 1
 *   웹:  주소 뒤에 ?design=pond&open=1 (밝기는 &scheme=dark 또는 &scheme=light)
 * 웹에서 embed=1 을 붙이면 목록 없이 그 화면만 보여 주고, "Get started"를 누르면 닫힌 화면으로 돌아간다.
 */
const fromUrl = () => {
  const search = (globalThis as { location?: { search?: string } }).location?.search ?? '';
  const q = new URLSearchParams(search);
  return { id: q.get('design'), open: q.get('open'), embed: q.get('embed') === '1' };
};
const launch =
  Platform.OS === 'ios'
    ? { id: Settings.get('design'), open: Settings.get('open'), embed: false }
    : Platform.OS === 'web'
      ? fromUrl()
      : null;
const first = DESIGNS.find((d) => d.id === launch?.id) ?? null;

export default function App() {
  const [design, setDesign] = useState<Design | null>(first);
  // embed 에서 화면을 처음 상태로 되돌릴 때마다 늘린다
  const [round, setRound] = useState(0);
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        {design ? (
          // "시작하기"를 누르면 목록으로 돌아온다
          <GlassWelcome
            key={`${design.id}-${round}`}
            design={design}
            startOpen={design === first && round === 0 && String(launch?.open) === '1'}
            onStart={() => (launch?.embed ? setRound((r) => r + 1) : setDesign(null))}
          />
        ) : (
          <Gallery onPick={setDesign} />
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  list: { paddingHorizontal: 20, gap: 12, width: '100%', maxWidth: 520, alignSelf: 'center' },
  title: { fontSize: 34, fontWeight: '800' },
  lead: { fontSize: 17, marginBottom: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderRadius: 20,
    borderCurve: 'continuous',
  },
  swatch: {
    width: 56,
    height: 56,
    borderRadius: 16,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: 22, height: 22, borderRadius: 11 },
  words: { flex: 1, gap: 4 },
  name: { fontSize: 20, fontWeight: '700' },
  summary: { fontSize: 15, lineHeight: 20 },
});
