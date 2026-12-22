import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GUTTER, useColors } from './theme';
import { Type } from './Type';

/** A detail screen below the native header. */
export function Screen({ title, children }: { title: string; children: ReactNode }) {
  const c = useColors();
  const { bottom } = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ backgroundColor: c.paper }}
      contentInsetAdjustmentBehavior="automatic"
      automaticallyAdjustKeyboardInsets
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: bottom + 32 }}
    >
      <Type variant="title" style={s.title}>{title}</Type>
      <View style={s.stack}>{children}</View>
    </ScrollView>
  );
}

const s = StyleSheet.create({ title: { marginTop: 4, marginBottom: 16 }, stack: { gap: 18 } });
