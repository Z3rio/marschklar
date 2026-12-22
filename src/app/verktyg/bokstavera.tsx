import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ALPHABETS, spell, type AlphabetId } from '../../signal/alphabets';
import { Field, Segmented } from '../../ui/controls';
import { Screen } from '../../ui/Screen';
import { SourceNote } from '../../ui/SourceNote';
import { Type } from '../../ui/Type';

export default function Spell() {
  const [id, setId] = useState<AlphabetId>('sv');
  const [text, setText] = useState('');
  const spelled = spell(text, id);
  return (
    <Screen title="Bokstavera">
      <Segmented label="Alfabet" options={Object.values(ALPHABETS).map((a) => ({ id: a.id, label: a.name }))} value={id} onChange={setId} />
      <Field label="Text" value={text} onChangeText={setText} placeholder="Namn eller ord" autoCapitalize="characters" maxLength={60} returnKeyType="done" />
      <View>
        {spelled.map((l, i) => (
          <View key={i} style={s.row} accessible>
            <Type variant="heading" style={s.letter}>{l.character}</Type>
            <Type variant={l.word ? 'heading' : 'body'} color={l.word ? 'ink' : 'muted'} style={s.word}>
              {l.word ?? `Finns inte i ${id === 'nato' ? 'Natos' : 'det svenska'} alfabetet`}
            </Type>
          </View>
        ))}
      </View>
      <SourceNote source={ALPHABETS[id].source} />
    </Screen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
  letter: { width: 48, opacity: 0.55 },
  word: { flex: 1 },
});
