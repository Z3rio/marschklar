import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from './Icon';
import { useScene } from '../scene/useScene';
import { FONT, useTone } from './theme';
import { Type } from './Type';

const TABS: Record<string, [label: string, icon: IconName, on: IconName]> = {
  idag: ['I dag', 'idag', 'idagOn'],
  program: ['Program', 'program', 'programOn'],
  monstring: ['Mönstring', 'monstring', 'monstringOn'],
  lar: ['Lär dig', 'lar', 'larOn'],
  verktyg: ['Fält', 'verktyg', 'verktygOn'],
};
const TAB_HEIGHT = 56;

/** Five equal parts, always in the same place, so the thumb learns them. The bar stands on the same ground as the page. */
export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { tone } = useScene();
  const c = useTone(state.routes[state.index]?.name === 'idag' ? tone : 'papper');
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={[s.bar, { backgroundColor: c.paper, borderTopColor: c.line, paddingBottom: Math.max(bottom, 6) }]} accessibilityRole="tablist">
      {state.routes.map((route, i) => {
        const tab = TABS[route.name];
        if (!tab) return null;
        const [label, icon, filled] = tab;
        const on = state.index === i;
        const colour = on ? c.ink : c.muted;
        const press = () => {
          const e = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!on && !e.defaultPrevented) navigateToTab(route.key);
        };
        return (
          <Pressable key={route.key} onPress={press} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={label} style={({ pressed }) => [s.tab, pressed && s.pressed]}>
            <Icon name={on ? filled : icon} size={26} color={colour} />
            <Type color={colour} numberOfLines={1} maxFontSizeMultiplier={1.2} style={{ fontSize: 12.5, lineHeight: 17, fontFamily: on ? FONT.semibold : FONT.medium }}>{label}</Type>
          </Pressable>
        );
      })}
    </View>
  );
}
const s = StyleSheet.create({
  bar: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth },
  tab: { flex: 1, minHeight: TAB_HEIGHT, paddingTop: 6, alignItems: 'center', justifyContent: 'center', gap: 2 },
  pressed: { opacity: 0.5 },
});
