import { StatusBar } from 'expo-status-bar';
import { useIsFocused } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GUTTER, useColors, useDark } from './theme';
import { Type } from './Type';

/** The first page of a tab: a large title, and content that reaches the edges. */
export function TabPage({ title, children }: { title: string; children: ReactNode }) {
  const c = useColors();
  const dark = useDark();
  const { top } = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: c.paper, paddingTop: top }}>
      {useIsFocused() && <StatusBar style={dark ? 'light' : 'dark'} />}
      <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" overScrollMode="never">
        <View style={[s.head, { borderBottomColor: c.ink }]}><Type variant="display">{title}</Type></View>
        {children}
      </ScrollView>
    </View>
  );
}
const s = StyleSheet.create({ head: { paddingHorizontal: GUTTER, paddingTop: 14, paddingBottom: 6, borderBottomWidth: 2 } });
