import { StatusBar } from 'expo-status-bar';
import { router, useIsFocused } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconButton } from './Screen';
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
      <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" overScrollMode="never" contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={s.head}>
          <Type variant="display" style={s.title}>{title}</Type>
          <IconButton name="sok" label="Sök" onPress={() => router.push('/sok')} />
        </View>
        {children}
      </ScrollView>
    </View>
  );
}
const s = StyleSheet.create({ head: { flexDirection: 'row', alignItems: 'center', paddingLeft: GUTTER, paddingRight: GUTTER - 10, paddingTop: 16, paddingBottom: 14 }, title: { flex: 1 } });
