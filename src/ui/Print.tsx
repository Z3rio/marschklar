import type { ReactNode } from 'react';
import { Image, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GUTTER, ToneContext, useTone } from './theme';
import { Type } from './Type';

/** The prints: our own pictures in spruce, sand and rust, for what cannot be photographed. */
export const PRINTS = {
  dagen: require('../../assets/images/tryck/dagen.webp'),
  iprov: require('../../assets/images/tryck/iprov.webp'),
  cykel: require('../../assets/images/tryck/cykel.webp'),
  isokai: require('../../assets/images/tryck/isokai.webp'),
  syn: require('../../assets/images/tryck/syn.webp'),
  farg: require('../../assets/images/tryck/farg.webp'),
  horsel: require('../../assets/images/tryck/horsel.webp'),
  samtal: require('../../assets/images/tryck/samtal.webp'),
  packa: require('../../assets/images/tryck/packa.webp'),
} satisfies Record<string, number>;
export type PrintName = keyof typeof PRINTS;

/** A picture from edge to edge, with the words in the empty part to the left. The whole band opens the page. */
export function PrintBand({ print, title, text, onPress, tall, children }: { print: PrintName; title: string; text?: string; onPress?: () => void; tall?: boolean; children?: ReactNode }) {
  const c = useTone('gran');
  const { width } = useWindowDimensions();
  const height = Math.round(width * (tall ? 0.66 : 0.5));
  return (
    <ToneContext.Provider value="gran">
      <Pressable
        disabled={!onPress}
        onPress={onPress}
        accessibilityRole={onPress ? 'button' : 'header'}
        accessibilityLabel={text ? `${title}. ${text}` : title}
        style={({ pressed }) => [s.band, tall && s.top, { minHeight: height, backgroundColor: c.paper }, pressed && s.pressed]}
      >
        <Image source={PRINTS[print]} style={[s.picture, { width: height * 1.5, height }]} resizeMode="contain" fadeDuration={0} accessible={false} />
        <View style={[s.words, { maxWidth: width * (tall ? 0.54 : 0.5) }]}>
          <Type variant={tall ? 'title' : 'heading'}>{title}</Type>
          {text && <Type variant="small" color="muted">{text}</Type>}
          {children}
        </View>
      </Pressable>
    </ToneContext.Provider>
  );
}
const s = StyleSheet.create({
  band: { justifyContent: 'flex-end', overflow: 'hidden' },
  top: { justifyContent: 'flex-start' },
  picture: { position: 'absolute', right: 0, top: 0 },
  words: { paddingLeft: GUTTER, paddingBottom: 18, paddingTop: 18, gap: 3 },
  pressed: { opacity: 0.85 },
});
