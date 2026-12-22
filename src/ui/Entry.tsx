import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { GUTTER, useColors } from './theme';
import { Type } from './Type';

/** A way in: what it is, what it does in a few words, and the thing itself drawn small. */
export function Entry({ title, text, href, children }: { title: string; text: string; href: Href; children?: ReactNode }) {
  const c = useColors();
  return (
    <Pressable
      onPress={() => router.push(href)}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${text}`}
      style={({ pressed }) => [s.entry, { borderBottomColor: c.line, backgroundColor: pressed ? c.sunken : 'transparent' }]}
    >
      <View style={s.words}>
        <Type variant="heading">{title}</Type>
        <Type variant="small" color="muted">{text}</Type>
      </View>
      <View style={s.art} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>{children}</View>
    </Pressable>
  );
}
const s = StyleSheet.create({
  entry: { minHeight: 96, marginHorizontal: GUTTER, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 16, borderBottomWidth: 1 },
  words: { flex: 1, gap: 2 },
  art: { width: 84, alignItems: 'flex-end', justifyContent: 'center' },
});
