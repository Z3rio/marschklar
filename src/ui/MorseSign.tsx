import { StyleSheet, View } from 'react-native';
import { useColors } from './theme';

/** Drawn marks are easier to tell apart than typed dots and dashes. */
export function MorseSign({ code }: { code: string }) {
  const c = useColors();
  return (
    <View style={s.sign}>
      {[...code].map((m, i) => (
        <View key={i} style={{ width: m === '-' ? 24 : 8, height: 8, borderRadius: 4, backgroundColor: c.ink }} />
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
  sign: { flexDirection: 'row', gap: 6 },
  words: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 44, rowGap: 14, paddingVertical: 8 },
  word: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 20, rowGap: 14 },
});
