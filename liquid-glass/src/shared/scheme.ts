import { Platform, useColorScheme } from 'react-native';

/**
 * 웹에서는 주소로 밝은 화면과 어두운 화면을 정할 수 있다: ?scheme=dark 또는 ?scheme=light.
 * 블로그처럼 바탕이 정해진 페이지에 끼워 넣을 때, 보는 사람의 기기 설정과 상관없이 맞추려고 쓴다.
 */
const forced = (() => {
  if (Platform.OS !== 'web') return null;
  const search = (globalThis as { location?: { search?: string } }).location?.search ?? '';
  const value = new URLSearchParams(search).get('scheme');
  return value === 'dark' || value === 'light' ? value : null;
})();

/** 지금 쓸 화면 밝기. 주소로 정한 값이 없으면 기기 설정을 따른다 */
export const useScheme = (): 'light' | 'dark' => {
  const system = useColorScheme();
  return forced ?? (system === 'dark' ? 'dark' : 'light');
};
