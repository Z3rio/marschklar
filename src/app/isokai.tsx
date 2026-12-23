import { StyleSheet, View } from 'react-native';
import { FYSIK_SOURCE, LIFT, NEED } from '../monstring/fysik';
import { PrintBand } from '../ui/Print';
import { Screen } from '../ui/Screen';
import { Section } from '../ui/Section';
import { SourceNote } from '../ui/SourceNote';
import { useColors } from '../ui/theme';
import { Type } from '../ui/Type';

const HOW: [string, string][] = [
  ['Utgångsläget', 'Böjda ben, framåtlutad rygg och raka armar. Stången är vid knähöjd, ungefär 30 cm från golvet.'],
  ['Draget', 'Sträck benen och dra stången rakt upp till bröst och hals i en enda rörelse. Sluta inte när du står upp: armarna ska med hela vägen.'],
  ['Motståndet', 'Maskinen håller farten jämn. Ju mer du tar i, desto mer trycker den emot, så ta i så hårt du kan från första centimetern.'],
  ['Resultatet', 'Det är medelkraften genom hela lyftet som räknas, inte toppen. Ett jämnt drag slår ett ryck.'],
];
const TRAIN: [string, string][] = [
  ['Marklyft och kronlyft', 'Benen och ryggen, första halvan av draget.'],
  ['Rodd och drag till hakan', 'Överkroppen, där de flesta tappar kraft.'],
  ['Militärpress och bänkpress', 'Axlar och armar.'],
];
const need = (level: number) => (level >= 6 ? 'höga krav' : level >= 3 ? 'måttliga krav' : 'låga krav');

export default function Lift() {
  const c = useColors();
  return (
    <Screen
      leading="back"
      hero={<PrintBand print="isokai" title="Styrketestet" text="Isokai" />}>
      <Type variant="option" style={s.lead}>Som ett marklyft där du fortsätter dra ända upp till hakan. Du får instruktioner och provlyft innan det räknas.</Type>
      <Section title="Så går det till">
        {HOW.map(([head, text]) => <View key={head} style={[s.row, { borderBottomColor: c.line }]}><Type variant="value">{head}</Type><Type>{text}</Type></View>)}
      </Section>
      <Section title="Kapacitet" note={`Medelkraft i newton, samma tabell för alla. Kapacitet ${NEED.lift} är det lägsta för grundutbildning med värnplikt, enligt skriften från 2023.`}>
        {LIFT.map(([level, from]) => (
          <View key={level} accessible style={[s.level, { borderBottomColor: c.line }]}>
            <Type variant="heading" style={s.number}>{level}</Type>
            <Type style={s.fill}>från {from} N</Type>
            <Type variant="small" color="muted">{need(level)}</Type>
          </View>
        ))}
      </Section>
      <Section title="Träna för det" note="Tre till fem set. Börja med 8–15 repetitioner, och gå mot fem tunga när tekniken sitter.">
        {TRAIN.map(([head, text]) => <View key={head} style={[s.row, { borderBottomColor: c.line }]}><Type variant="value">{head}</Type><Type variant="small" color="muted">{text}</Type></View>)}
        <Type style={s.lead}>Det går inte att räkna om marklyft till newton säkert. Skriften gissar att 90 kg i marklyft ungefär räcker till kapacitet 6 för en man, och 80 kg till kapacitet 3 för en kvinna.</Type>
      </Section>
      <View style={s.source}><SourceNote source={FYSIK_SOURCE} /></View>
    </Screen>
  );
}
const s = StyleSheet.create({
  lead: { marginTop: 18 },
  row: { paddingVertical: 11, gap: 2, borderBottomWidth: 1 },
  level: { minHeight: 46, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1 },
  number: { width: 40 },
  fill: { flex: 1 },
  source: { marginTop: 28 },
});
