import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useColors } from './theme';

const PHOTOS = { is: require('../../assets/images/foton/pass-is.webp'), natt: require('../../assets/images/foton/pass-natt.webp') };
const [WIDTH, HEIGHT] = [1170, 2532];
/** Where the people in both pictures stand, from the top of the picture and of the screen. */
export const GROUND = 0.717;

/** A full-screen picture placed so that the ground is always at the same height, whatever the phone's shape. */
export function Ground({ light }: { light: boolean }) {
  const { width, height } = useWindowDimensions();
  const scale = Math.max(width / WIDTH, height / HEIGHT);
  const size = { position: 'absolute' as const, width: WIDTH * scale, height: HEIGHT * scale, left: (width - WIDTH * scale) / 2, top: GROUND * (height - HEIGHT * scale) };
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      {/* Both stay loaded, so changing between hard and easy never flashes. */}
      <Image source={PHOTOS.natt} style={[size, { opacity: light ? 0 : 1 }]} fadeDuration={0} />
      <Image source={PHOTOS.is} style={[size, { opacity: light ? 1 : 0 }]} fadeDuration={0} />
    </View>
  );
}

/** The ground itself is the session: the thick part is behind you, and the raised marks are the hard parts. */
export function GroundLine({ parts, done }: { parts: { size: number; hard?: boolean }[]; done: number }) {
  const c = useColors();
  const total = parts.reduce((t, p) => t + p.size, 0);
  return (
    <View style={s.line} accessible={false}>
      <View style={s.parts}>
        {parts.map((p, i) => <View key={i} style={{ flex: p.size, height: 1.5, opacity: p.hard ? 0.75 : 0.3, backgroundColor: c.ink }} />)}
      </View>
      <View style={[s.done, { width: `${Math.min(100, (done / total) * 100)}%`, backgroundColor: c.ink }]} />
    </View>
  );
}
const s = StyleSheet.create({
  line: { height: 5, justifyContent: 'center' },
  parts: { flexDirection: 'row', gap: 3 },
  done: { position: 'absolute', left: 0, height: 5 },
});
