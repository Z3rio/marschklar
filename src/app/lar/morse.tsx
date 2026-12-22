import { StyleSheet, View } from 'react-native';
import { MORSE, MORSE_SOURCE } from '../../signal/morse';
import { MorseSign } from '../../ui/MorseSign';
import { Screen } from '../../ui/Screen';
import { SourceNote } from '../../ui/SourceNote';
import { useColors } from '../../ui/theme';
import { Type } from '../../ui/Type';

const spoken = (code: string) => [...code].map((m) => (m === '-' ? 'lång' : 'kort')).join(' ');

export default function MorseTable() {
  const c = useColors();
  const all = Object.entries(MORSE);
  const groups: [string, typeof all][] = [
    ['Bokstäver', all.filter(([k]) => /[A-ZÅÄÖ]/.test(k)).sort(([a], [b]) => a.localeCompare(b, 'sv'))],
    ['Siffror', all.filter(([k]) => /\d/.test(k)).sort(([a], [b]) => a.localeCompare(b))],
    ['Skiljetecken', all.filter(([k]) => /[^A-ZÅÄÖ\d]/.test(k))],
  ];
  return (
    <Screen title="Morsetabellen">
      {groups.map(([title, items]) => (
        <View key={title}>
          <Type variant="heading">{title}</Type>
          {items.map(([key, code]) => (
            <View key={key} accessible accessibilityLabel={`${key}: ${spoken(code)}`} style={[s.row, { borderBottomColor: c.line }]}>
              <Type variant="heading" style={s.key}>{key}</Type>
              <MorseSign code={code} />
            </View>
          ))}
        </View>
      ))}
      <SourceNote source={MORSE_SOURCE} />
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 48, borderBottomWidth: 1 },
  key: { width: 56 },
});
