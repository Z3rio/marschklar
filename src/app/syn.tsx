import { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { ACUITY, CARD_MM, letterMm, letters } from '../monstring/sinnen';
import { DAGEN_SOURCES } from '../monstring/dagen';
import { Button, Stepper } from '../ui/controls';
import { PrintBand } from '../ui/Print';
import { Screen } from '../ui/Screen';
import { Section } from '../ui/Section';
import { SourceNote } from '../ui/SourceNote';
import { sv } from '../ui/format';
import { FONT, GUTTER, useColors, useTone } from '../ui/theme';
import { Type } from '../ui/Type';

/** The part of the font size that a capital letter fills in Schibsted Grotesk. */
const CAP = 0.7;
type Eye = 'höger' | 'vänster';

export default function Sight() {
  const { width } = useWindowDimensions();
  const [mode, setMode] = useState<'start' | 'kort' | 'tavla' | 'klar'>('start');
  // Points per millimetre. Phones are close to 6.3, and the bank card corrects the rest.
  const [scale, setScale] = useState(6.3);
  const [eye, setEye] = useState<Eye>('höger');
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState<Record<Eye, number>>({ höger: 0, vänster: 0 });
  const [row, setRow] = useState<string[]>([]);
  const c = useColors();
  const chart = useTone('tavla');
  const deal = (i: number) => setRow(letters(i < 2 ? 1 : i < 4 ? 3 : 5));
  const begin = (e: Eye) => { setEye(e); setAt(0); deal(0); setMode('tavla'); };
  const answer = (right: boolean) => {
    if (right) setSeen({ ...seen, [eye]: ACUITY[at]! });
    if (right && at + 1 < ACUITY.length) { setAt(at + 1); deal(at + 1); } else if (eye === 'höger') begin('vänster');
    else setMode('klar');
  };

  if (mode === 'kort') {
    const wide = Math.min(CARD_MM * scale, width - 8);
    return (
      <Screen leading="back" onLeave={() => setMode('start')} footer={<Button tall label="Kortet passar" onPress={() => begin('höger')} />}>
        <Type variant="heading">Håll ett bankkort mot skärmen, på högkant. Ändra tills rutan är lika bred.</Type>
        <View style={[s.card, { width: wide, height: wide * 1.3, borderColor: c.ink }]} />
        <Stepper label="Rutans bredd" value={`${Math.round((scale / 6.3) * 100)} %`} variant="title" onStep={(d) => setScale((x) => Math.min(8, Math.max(4.8, x + d * 0.03)))} />
      </Screen>
    );
  }
  if (mode === 'tavla') {
    const size = (letterMm(ACUITY[at]!) * scale) / CAP;
    return (
        <Screen tone="tavla" leading="close" onLeave={() => setMode('start')} scroll={false} trailing={<Type variant="value" style={s.count}>{sv(ACUITY[at]!, 1)}</Type>}
          footer={<View style={s.pair}><Button tall wide label="Läste rätt" onPress={() => answer(true)} /><Button tall quiet label="Gick inte" onPress={() => answer(false)} /></View>}>
          <Type>Täck {eye === 'höger' ? 'vänster' : 'höger'} öga. Läs med det {eye === 'höger' ? 'högra' : 'vänstra'}, från tre meter.</Type>
          <View style={s.chart}>
            <View style={s.letters}>{row.map((l, i) => <Text key={i} allowFontScaling={false} style={{ fontFamily: FONT.semibold, fontSize: size, lineHeight: size * 1.2, color: chart.ink, marginHorizontal: size * 0.16 }}>{l}</Text>)}</View>
          </View>
        </Screen>
    );
  }
  if (mode === 'klar') {
    const [best, worst] = [Math.max(seen.höger, seen.vänster), Math.min(seen.höger, seen.vänster)];
    const enough = best >= 0.8 && worst >= 0.1;
    return (
      <Screen leading="close" onLeave={() => setMode('start')} footer={<Button tall label="Gör om" onPress={() => begin('höger')} />}>
        <Type variant="title">{enough ? 'Du läste raderna som kravet gäller' : 'Du läste inte ner till kravet'}</Type>
        <Type variant="option" style={s.lead}>Höger öga {seen.höger ? sv(seen.höger, 1) : 'under 0,1'}, vänster öga {seen.vänster ? sv(seen.vänster, 1) : 'under 0,1'}.</Type>
        <Type style={s.lead}>{enough ? 'En telefon är ingen syntavla, så se det som en fingervisning.' : 'Det kan bero på ljuset, avståndet eller skärmen. Boka tid hos en optiker i god tid före mönstringen, och ta med receptet dit.'} Resultatet sparas inte.</Type>
      </Screen>
    );
  }
  return (
    <Screen
      leading="back"
      hero={<PrintBand print="syn" title="Syn" text="Bokstavstavlan" />} footer={<Button tall label="Prova" onPress={() => setMode('kort')} />}>
      <Type variant="option" style={s.lead}>Be någon hålla telefonen tre meter bort, i ögonhöjd och i bra ljus. Du täcker ett öga och läser högt. Den som håller trycker om det blev rätt.</Type>
      <Section title="Kravet">
        <Type>Med glasögon eller linser: minst 0,8 på det bästa ögat och 0,1 på det sämsta. Utan: minst 0,1 på varje öga.</Type>
      </Section>
      <Section title="Kom ihåg">
        <Type>Ta med glasögon eller linser och receptet. Har du starkare än +7 eller −8 får receptet vara högst två år gammalt. Nattlinser får du inte använda veckan innan.</Type>
      </Section>
      <Type variant="small" color="muted" style={s.lead}>Det här visar hur kontrollen går till. Det är ingen synundersökning.</Type>
      <View style={s.lead}><SourceNote source={DAGEN_SOURCES[1]!} /></View>
    </Screen>
  );
}
const s = StyleSheet.create({
  lead: { marginTop: 18 },
  count: { marginRight: 10 },
  pair: { flexDirection: 'row', gap: 10 },
  card: { borderWidth: 2, borderRadius: 14, alignSelf: 'center', marginVertical: 24 },
  chart: { flex: 1, alignItems: 'center', justifyContent: 'center', marginHorizontal: -GUTTER },
  letters: { flexDirection: 'row' },
});
