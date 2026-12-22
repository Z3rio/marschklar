import { router, useLocalSearchParams } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { DECKS, ROUND, type DeckId } from '../../../quiz/quiz';
import { DECK_TONE } from '../../../quiz/tones';
import { Insignia } from '../../../ranks/Insignia';
import { RANK_GROUPS, RANK_SOURCE, RANKS } from '../../../ranks/ranks';
import { ALPHABETS } from '../../../signal/alphabets';
import { MORSE, MORSE_SOURCE } from '../../../signal/morse';
import { useStore } from '../../../store/store';
import { Button } from '../../../ui/controls';
import { Icon } from '../../../ui/Icon';
import { MorseSign } from '../../../ui/MorseSign';
import { Screen } from '../../../ui/Screen';
import { SourceNote } from '../../../ui/SourceNote';
import { useTone } from '../../../ui/theme';
import { Type } from '../../../ui/Type';

/** Letters first, then digits, then punctuation. */
const order = (k: string) => (/[A-ZÅÄÖ]/.test(k) ? 0 : /\d/.test(k) ? 1 : 2);
const byLetter = ([a]: [string, unknown], [b]: [string, unknown]) => order(a) - order(b) || a.localeCompare(b, 'sv');
const spoken = (code: string) => [...code].map((m) => (m === '-' ? 'lång' : 'kort')).join(' ');

export default function Topic() {
  const params = useLocalSearchParams<{ deck: string }>();
  const deck = (params.deck in DECKS ? params.deck : 'sv') as DeckId;
  const { known } = useStore();
  const tone = DECK_TONE[deck];
  const c = useTone(tone);
  const sits = (key: string) => (known[`${deck}:${key}`] ?? 0) >= 2 && <Icon name="done" size={22} />;
  const row = (key: string, first: ReactNode, second: ReactNode, label?: string) => (
    <View key={key} accessible accessibilityLabel={label} style={[s.row, { borderBottomColor: c.line }]}>
      <View style={s.first}>{first}</View>
      <View style={s.second}>{second}</View>
      {sits(key)}
    </View>
  );
  return (
    <Screen
      tone={tone}
      leading="back"
      title={DECKS[deck].name}
      footer={<Button tall label={`Öva, ${ROUND} frågor`} onPress={() => router.push({ pathname: '/quiz', params: { deck } })} />}
    >
      {(deck === 'sv' || deck === 'nato') && (
        <>
          {deck === 'sv' && <Type style={s.lead}>Betona alltid första stavelsen.</Type>}
          {Object.entries(ALPHABETS[deck].words).sort(byLetter).map(([key, word]) =>
            row(key, <Type variant="heading">{key}</Type>, <Type variant="option">{word}</Type>))}
          <View style={s.source}><SourceNote source={ALPHABETS[deck].source} /></View>
        </>
      )}
      {deck === 'morse' && (
        <>
          {Object.entries(MORSE).sort(byLetter).map(([key, code]) =>
            row(key, <Type variant="heading">{key}</Type>, <MorseSign code={code} size={10} />, `${key}: ${spoken(code)}`))}
          <View style={s.source}><SourceNote source={MORSE_SOURCE} /></View>
        </>
      )}
      {deck === 'grader' && (
        <>
          {RANK_GROUPS.map((group) => (
            <View key={group} style={s.group}>
              <Type variant="heading">{group}</Type>
              {RANKS.filter((r) => r.group === group).map((r) => (
                <Pressable
                  key={r.id}
                  accessibilityRole="button"
                  onPress={() => router.push({ pathname: '/grad', params: { id: r.id } })}
                  style={({ pressed }) => [s.rank, { borderBottomColor: c.line, opacity: pressed ? 0.6 : 1 }]}
                >
                  <Insignia id={r.id} width={40} />
                  <View style={s.second}>
                    <Type variant="value">{r.name}</Type>
                    <Type variant="small" color="muted">{r.short}, {r.code}{r.navy ? `. I flottan: ${r.navy.toLowerCase()}` : ''}</Type>
                  </View>
                  {sits(r.id)}
                </Pressable>
              ))}
            </View>
          ))}
          <SourceNote source={RANK_SOURCE} />
        </>
      )}
      {deck === 'logik' && (
        <View style={s.logic}>
          <Type variant="option">Hitta regeln i en serie tal eller figurer och välj vad som kommer härnäst.</Type>
          <Type>Efter varje fråga får du veta regeln, så att du lär dig se den nästa gång.</Type>
          <Type>Uppgifterna är våra egna. De är inte frågor från Pliktverkets I-prov och säger inget om vilket resultat du skulle få där.</Type>
        </View>
      )}
    </Screen>
  );
}
const s = StyleSheet.create({
  lead: { marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 62, borderBottomWidth: 1 },
  first: { width: 62 },
  second: { flex: 1 },
  source: { marginTop: 20 },
  group: { marginBottom: 30 },
  rank: { flexDirection: 'row', alignItems: 'center', gap: 18, paddingVertical: 10, borderBottomWidth: 1 },
  logic: { gap: 16, marginTop: 8 },
});
