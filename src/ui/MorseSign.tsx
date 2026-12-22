import { StyleSheet, View } from 'react-native';
import { useColors } from './theme';

/** Drawn marks are easier to tell apart than typed dots and dashes. */
export function MorseSign({ code, size = 8, color }: { code: string; size?: number; color?: string }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', gap: size * 0.75 }}>
      {[...code].map((m, i) => (
        <View key={i} style={{ width: m === '-' ? size * 3 : size, height: size, backgroundColor: color ?? c.ink, borderRadius: m === '-' ? 0 : size / 2 }} />
      ))}
    </View>
  );
}

/** A whole message: letters keep together when the line wraps, and words get a wider gap. */
export const MorseText = ({ code }: { code: string }) => (
  <View style={s.words}>
    {code.split(' / ').map((word, w) => (
      <View key={w} style={s.word}>
        {word.split(' ').map((sign, i) => <MorseSign key={i} code={sign} />)}
      </View>
    ))}
  </View>
);
const s = StyleSheet.create({
  words: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 44, rowGap: 14, paddingVertical: 8 },
  word: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 20, rowGap: 14 },
});
