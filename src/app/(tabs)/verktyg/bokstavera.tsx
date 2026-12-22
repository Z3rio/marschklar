import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ALPHABETS, spell, type AlphabetId } from '../../../signal/alphabets';
import { Field, Choice } from '../../../ui/controls';
import { Screen } from '../../../ui/Screen';
import { SourceNote } from '../../../ui/SourceNote';
import { Type } from '../../../ui/Type';

export default function Spell() {
  const params = useLocalSearchParams<{ text?: string }>();
  const [id, setId] = useState<AlphabetId>('sv');
  const [text, setText] = useState(params.text ?? '');
  const spelled = spell(text, id);
  return (
    <Screen tone="lila" leading="back" title="Bokstavera">
      <View style={s.stack}>
      <Choice label="Alfabet" options={Object.values(ALPHABETS).map((a) => ({ id: a.id, label: a.name }))} value={id} onChange={setId} />
      <Field label="Text" value={text} onChangeText={setText} placeholder="Namn eller ord" autoCapitalize="characters" maxLength={60} returnKeyType="done" />
      <View>
        {spelled.map((l, i) => (
          <View key={i} style={s.row} accessible>
            <Type variant="title" style={s.letter}>{l.character}</Type>
            <Type variant={l.word ? 'title' : 'body'} color={l.word ? 'ink' : 'muted'} style={s.word}>
              {l.word ?? `Finns inte i ${id === 'nato' ? 'Natos' : 'det svenska'} alfabetet`}
            </Type>
          </View>
        ))}
      </View>
      <SourceNote source={ALPHABETS[id].source} />
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  stack: { gap: 18 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 52 },
  letter: { width: 58, opacity: 0.7 },
  word: { flex: 1 },
});
