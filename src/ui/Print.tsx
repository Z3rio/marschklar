import type { ReactNode } from 'react';
import { Image, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import type { Session } from '../train/session';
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
  armhavning: require('../../assets/images/tryck/armhavning.webp'),
  knaboj: require('../../assets/images/tryck/knaboj.webp'),
  chins: require('../../assets/images/tryck/chins.webp'),
  marklyft: require('../../assets/images/tryck/marklyft.webp'),
  uppsteg: require('../../assets/images/tryck/uppsteg.webp'),
  planka: require('../../assets/images/tryck/planka.webp'),
  lopning: require('../../assets/images/tryck/lopning.webp'),
  marsch: require('../../assets/images/tryck/marsch.webp'),
  hoftlyft: require('../../assets/images/tryck/hoftlyft.webp'),
  vila: require('../../assets/images/tryck/vila.webp'),
} satisfies Record<string, number>;
export type PrintName = keyof typeof PRINTS;

const BY_MOVE: [RegExp, PrintName][] = [
  [/^(armhavning|dips|bankpress|hantelpress|axelpress|burpees)/, 'armhavning'], [/^(chins|rodd|renegade|toes)/, 'chins'], [/^(marklyft|swing|frivandning|draken|stalmannen)/, 'marklyft'],
  [/^(stepup|ladhopp|bulgariska|utfall|enben|tahavning)/, 'uppsteg'], [/(knaboj|sumo|frontboj|buddha|balans)/, 'knaboj'], [/^(hoftlyft|rygg|asnespark|fallskarm|benlyft|haldopp|omvand|cykel)/, 'hoftlyft'],
];
/** The print that fits a session: the kind of it, or for strength the first exercise. Water has none. */
export function printFor(session: Session): PrintName | null {
  if (session.kind !== 'styrka') return session.kind === 'vatten' ? null : session.kind;
  const first = session.groups[0]?.rows[0]?.move ?? '';
  return BY_MOVE.find(([m]) => m.test(first))?.[1] ?? 'planka';
}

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
