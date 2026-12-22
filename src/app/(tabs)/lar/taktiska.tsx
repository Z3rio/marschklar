import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { ROUND } from '../../../quiz/quiz';
import { BRANCHES, MAP_SIGNS, SIDES, SYMBOL_SOURCES, type Symbol } from '../../../signs/symbols';
import { MapSignView, SymbolView } from '../../../signs/SymbolView';
import { UNITS } from '../../../units/units';
import { Button } from '../../../ui/controls';
import { Pick } from '../../../ui/Pick';
import { Screen } from '../../../ui/Screen';
import { Section } from '../../../ui/Section';
import { SourceNote } from '../../../ui/SourceNote';
import { GUTTER } from '../../../ui/theme';
import { Type } from '../../../ui/Type';

const SIZED = UNITS.filter((u) => u.mark);

export default function Symbols() {
  const [symbol, setSymbol] = useState<Symbol>({ side: 'egen', branch: 'mek', mark: 'I' });
  const { width } = useWindowDimensions();
  const cell = (width - GUTTER * 2 - 20) / 3;
  const side = SIDES.find((x) => x.id === symbol.side)!;
  const branch = BRANCHES.find((x) => x.id === symbol.branch)!;
  const unit = SIZED.find((x) => x.mark === symbol.mark)!;
  const reads = `${side.name}. ${branch.name}. ${unit.name}.`;
  return (
    <Screen leading="back" title="Taktiska tecken" footer={<Button tall label={`Öva, ${ROUND} frågor`} onPress={() => router.push({ pathname: '/quiz', params: { deck: 'taktiska' } })} />}>
      <Type>Ett förbandstecken svarar på tre frågor. Byt svaren och se vad som händer.</Type>
      <View style={s.big} accessible accessibilityLiveRegion="polite" accessibilityLabel={reads}>
        <SymbolView symbol={symbol} size={210} />
        <Type variant="heading">{reads}</Type>
      </View>
      <Section title="Vems är det?" note={`${side.shape}.`}>
        <Pick label="Vems" options={SIDES.map((x) => ({ id: x.id, label: x.name }))} value={symbol.side} onChange={(v) => setSymbol({ ...symbol, side: v })} />
      </Section>
      <Section title="Vad gör det?" note={`${branch.shape}.`}>
        <Pick label="Vad" options={BRANCHES.map((x) => ({ id: x.id, label: x.name }))} value={symbol.branch} onChange={(v) => setSymbol({ ...symbol, branch: v })} />
      </Section>
      <Section title="Hur stort är det?" note="Prickar, streck eller kryss ovanför ramen.">
        <Pick label="Storlek" options={SIZED.map((x) => ({ id: x.mark!, label: x.name }))} value={symbol.mark} onChange={(v) => setSymbol({ ...symbol, mark: v })} />
      </Section>
      <Section title="På kartan och skissen">
        <View style={s.grid}>
          {MAP_SIGNS.map((m) => (
            <View key={m.id} accessible accessibilityLabel={m.name} style={{ width: cell }}>
              <MapSignView id={m.id} size={cell} />
              <Type variant="small" style={s.name}>{m.name}</Type>
            </View>
          ))}
        </View>
      </Section>
      <View style={s.end}>
        <Type variant="small" color="muted">Försvarsmaktens nuvarande handbok för symboler är inte publicerad öppet. Ramarna och tecknen inuti följer därför Natos standard så som den beskrivs öppet, och karttecknen en bok från 2001. Kontrollera mot det du får lära dig vid förbandet.</Type>
        {SYMBOL_SOURCES.map((x) => <SourceNote key={x.where} source={x} />)}
      </View>
    </Screen>
  );
}
const s = StyleSheet.create({
  big: { alignItems: 'center', gap: 6, marginTop: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: 18, marginTop: 12 },
  name: { textAlign: 'center', marginTop: 4 },
  end: { marginTop: 32, gap: 10 },
});
