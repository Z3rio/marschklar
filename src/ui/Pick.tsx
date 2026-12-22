import { Pressable, StyleSheet, View } from 'react-native';
import { useColors } from './theme';
import { Type } from './Type';

/** A few words to choose between, when there are too many for one line. */
export function Pick<T extends string>({ label, options, value, onChange }: { label: string; options: readonly { id: T; label: string }[]; value: T | null; onChange: (id: T) => void }) {
  const c = useColors();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={s.row}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable key={o.id} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => onChange(o.id)} style={[s.item, { borderColor: on ? c.ink : c.line, backgroundColor: on ? c.ink : 'transparent' }]}>
            <Type variant="value" color={on ? 'paper' : 'ink'} maxFontSizeMultiplier={1.4}>{o.label}</Type>
          </Pressable>
        );
      })}
    </View>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  item: { minHeight: 46, paddingHorizontal: 16, borderRadius: 23, borderWidth: 1.5, justifyContent: 'center' },
});
