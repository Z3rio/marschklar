import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ROUND } from '../../../quiz/quiz';
import { PHRASE_GROUPS, PHRASE_SOURCE, PHRASES } from '../../../signal/phrases';
import { Button, Field } from '../../../ui/controls';
import { Screen } from '../../../ui/Screen';
import { Section } from '../../../ui/Section';
import { SourceNote } from '../../../ui/SourceNote';
import { useColors } from '../../../ui/theme';
import { Type } from '../../../ui/Type';

export default function Phrases() {
  const [text, setText] = useState('');
  const c = useColors();
  const q = text.trim().toLowerCase();
  const hits = PHRASES.filter(([p, m]) => `${p} ${m}`.toLowerCase().includes(q));
  return (
    <Screen leading="back" title="Signaleringsuttryck" footer={<Button tall label={`Öva, ${ROUND} frågor`} onPress={() => router.push({ pathname: '/quiz', params: { deck: 'uttryck' } })} />}>
      <Field label="Sök uttryck eller betydelse" value={text} onChangeText={setText} returnKeyType="search" />
      {!hits.length && <Type style={s.none}>Inget uttryck passar.</Type>}
      {PHRASE_GROUPS.filter((g) => hits.some((h) => h[2] === g)).map((g) => (
        <Section key={g} title={g}>
          {hits.filter((h) => h[2] === g).map(([p, m]) => (
            <View key={p} accessible style={[s.row, { borderBottomColor: c.line }]}>
              <Type variant="value">{p[0] + p.slice(1).toLowerCase()}</Type>
              <Type variant="small" color="muted">{m}</Type>
            </View>
          ))}
        </Section>
      ))}
      <View style={s.none}><SourceNote source={PHRASE_SOURCE} /></View>
    </Screen>
  );
}
const s = StyleSheet.create({ none: { marginTop: 24 }, row: { paddingVertical: 11, borderBottomWidth: 1 } });
