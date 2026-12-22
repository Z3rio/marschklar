import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ALPHABETS, type AlphabetId } from '../../signal/alphabets';
import { Segmented } from '../../ui/controls';
import { Screen } from '../../ui/Screen';
import { SourceNote } from '../../ui/SourceNote';
import { useColors } from '../../ui/theme';
import { Type } from '../../ui/Type';

const isDigit = (c: string) => c >= '0' && c <= '9';

export default function Alphabet() {
  const c = useColors();
  const params = useLocalSearchParams<{ id?: string }>();
  const [id, setId] = useState<AlphabetId>(params.id === 'nato' ? 'nato' : 'sv');
  const entries = Object.entries(ALPHABETS[id].words);
  const letters = entries.filter(([k]) => !isDigit(k)).sort(([a], [b]) => a.localeCompare(b, 'sv'));
  const digits = entries.filter(([k]) => isDigit(k));
  const list = (items: [string, string][]) => (
    <View>
      {items.map(([key, word]) => (
        <View key={key} accessible style={[s.row, { borderBottomColor: c.line }]}>
          <Type variant="heading" style={s.letter}>{key}</Type>
          <Type variant="value">{word}</Type>
        </View>
      ))}
    </View>
  );
  return (
    <Screen title="Alfabetet">
      <Segmented label="Alfabet" options={Object.values(ALPHABETS).map((a) => ({ id: a.id, label: a.name }))} value={id} onChange={setId} />
      {id === 'sv' && <Type color="muted">Betona alltid första stavelsen.</Type>}
      {list(letters)}
      {digits.length > 0 && (
        <View>
          <Type variant="heading" style={s.digits}>Siffror</Type>
          {list(digits)}
        </View>
      )}
      <SourceNote source={ALPHABETS[id].source} />
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 50, borderBottomWidth: 1 },
  letter: { width: 56 },
  digits: { marginTop: 10, marginBottom: 4 },
});
