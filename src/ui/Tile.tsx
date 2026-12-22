import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ToneContext, useTone, type Tone } from './theme';
import { Type } from './Type';

/** A field on the map: flat colour from edge to edge, with the thing itself drawn large. */
export function Tile({ tone, title, text, href, height, half, children }: {
  tone: Tone;
  title: string;
  text?: string;
  href: Href;
  height: number;
  half?: boolean;
  children?: ReactNode;
}) {
  const c = useTone(tone);
  const outer = useTone('papper');
  return (
    <ToneContext.Provider value={tone}>
      <Pressable
        onPress={() => router.push(href)}
        accessibilityRole="button"
        accessibilityLabel={text ? `${title}. ${text}` : title}
        style={({ pressed }) => [s.tile, { height, backgroundColor: c.paper, borderColor: outer.ink, width: half ? '50%' : '100%' }, pressed && s.pressed]}
      >
        <View style={StyleSheet.absoluteFill} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>{children}</View>
        <Type variant={half ? 'heading' : 'title'}>{title}</Type>
        {text && <Type variant="small">{text}</Type>}
      </Pressable>
    </ToneContext.Provider>
  );
}
/** Tiles share their borders, like fields share fences. */
export const Tiles = ({ children }: { children: ReactNode }) => <View style={s.tiles}>{children}</View>;

const s = StyleSheet.create({
  tiles: { flexDirection: 'row', flexWrap: 'wrap', marginLeft: -2 },
  tile: { borderLeftWidth: 2, borderBottomWidth: 2, padding: 16, paddingBottom: 13, justifyContent: 'flex-end', overflow: 'hidden' },
  pressed: { opacity: 0.8 },
});
