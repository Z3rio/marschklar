import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from './Icon';
import { FONT, useTone } from './theme';
import { Type } from './Type';

const TABS: Record<string, { label: string; icon: IconName; on: IconName }> = {
  trana: { label: 'Träna', icon: 'trana', on: 'tranaOn' },
  lar: { label: 'Lär', icon: 'lar', on: 'larOn' },
  verktyg: { label: 'Verktyg', icon: 'verktyg', on: 'verktygOn' },
  sok: { label: 'Sök', icon: 'sok', on: 'sokOn' },
};

export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const c = useTone('papper');
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={[s.bar, { backgroundColor: c.paper, borderTopColor: c.ink, paddingBottom: Math.max(bottom, 8) }]} accessibilityRole="tablist">
      {state.routes.map((route, i) => {
        const tab = TABS[route.name];
        if (!tab) return null;
        const on = state.index === i;
        const press = () => {
          const e = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!on && !e.defaultPrevented) navigateToTab(route.key);
        };
        return (
          <Pressable key={route.key} onPress={press} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={tab.label} style={s.tab}>
            <Icon name={on ? tab.on : tab.icon} size={27} color={on ? c.mark : c.muted} />
            <Type color={on ? c.mark : c.muted} style={{ fontSize: 12, lineHeight: 16, fontFamily: on ? FONT.bold : FONT.semibold }} maxFontSizeMultiplier={1.2}>
              {tab.label}
            </Type>
          </Pressable>
        );
      })}
    </View>
  );
}
const s = StyleSheet.create({
  bar: { flexDirection: 'row', borderTopWidth: 2, paddingTop: 8 },
  tab: { flex: 1, alignItems: 'center', gap: 2, minHeight: 48 },
});
