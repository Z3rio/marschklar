import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useScene } from '../scene/useScene';
import { FONT, useTone } from './theme';
import { Type } from './Type';

const TABS: Record<string, string> = { trana: 'Träna', lar: 'Lär', verktyg: 'Verktyg', sok: 'Sök' };
export const TAB_HEIGHT = 52;

/** Four words. The bar stands on the same ground as the page above it. */
export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { tone } = useScene();
  const c = useTone(state.routes[state.index]?.name === 'trana' ? tone : 'papper');
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={[s.bar, { backgroundColor: c.paper, paddingBottom: Math.max(bottom - 8, 4) }]} accessibilityRole="tablist">
      {state.routes.map((route, i) => {
        const label = TABS[route.name];
        if (!label) return null;
        const on = state.index === i;
        const press = () => {
          const e = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!on && !e.defaultPrevented) navigateToTab(route.key);
        };
        return (
          <Pressable key={route.key} onPress={press} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={label} style={s.tab}>
            <Type color={on ? 'ink' : 'muted'} style={{ color: on ? c.ink : c.muted, fontFamily: on ? FONT.semibold : FONT.regular }} maxFontSizeMultiplier={1.2}>{label}</Type>
          </Pressable>
        );
      })}
    </View>
  );
}
const s = StyleSheet.create({
  bar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 12 },
  tab: { height: TAB_HEIGHT, paddingHorizontal: 14, justifyContent: 'center' },
});
