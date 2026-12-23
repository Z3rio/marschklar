import { useMemo, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { DAGEN_SOURCES } from '../monstring/dagen';
import { plate, PLATES } from '../monstring/sinnen';
import { Button, Row } from '../ui/controls';
import { PrintBand } from '../ui/Print';
import { Screen } from '../ui/Screen';
import { SourceNote } from '../ui/SourceNote';
import { GUTTER } from '../ui/theme';
import { Type } from '../ui/Type';

export default function ColourVision() {
  const { width } = useWindowDimensions();
  const [at, setAt] = useState(-1);
  const [right, setRight] = useState(0);
  const p = useMemo(() => (at >= 0 && at < PLATES ? plate(at) : null), [at]);
  const start = () => { setRight(0); setAt(0); };
  if (p) {
    const size = Math.min(width - GUTTER * 2, 330);
    const pick = (o: string | null) => { if (o === p.number) setRight(right + 1); setAt(at + 1); };
    return (
      <Screen leading="close" onLeave={() => setAt(-1)} trailing={<Type variant="value" style={s.count}>{at + 1} av {PLATES}</Type>}>
        <View style={s.plate} accessible accessibilityLabel="En platta med färgade prickar. Kan inte beskrivas i ord.">
          <Svg width={size} height={size} viewBox="-1.02 -1.02 2.04 2.04">
            <Circle r={1.01} fill="#f3f1ea" />
            {p.dots.map((d, i) => <Circle key={i} cx={d.x} cy={d.y} r={d.r} fill={d.fill} />)}
          </Svg>
        </View>
        <Type variant="option">Vilket tal ser du? Svara inom några sekunder.</Type>
        {p.options.map((o) => <Row key={o} onPress={() => pick(o)}><Type variant="heading">{o}</Type></Row>)}
        <Row onPress={() => pick(null)}><Type variant="value">Inget tal</Type></Row>
      </Screen>
    );
  }
  if (at >= PLATES)
    return (
      <Screen leading="close" onLeave={() => setAt(-1)} footer={<Button tall label="Nya plattor" onPress={start} />}>
        <Type variant="giant">{right}</Type>
        <Type variant="title">av {PLATES} rätt</Type>
        <Type variant="option" style={s.lead}>{right >= PLATES - 1 ? 'Du såg talen. Så här går det till också på mönstringen.' : 'Några tal var svåra att se.'}</Type>
        <Type style={s.lead}>{right >= PLATES - 1 ? 'Skärmar återger färg olika, så det här är ingen garanti.' : 'Det kan bero på skärmen, nattläge eller färgfilter. Stäng av dem och prova igen. Är det lika svårt då kan en optiker undersöka det ordentligt.'} Resultatet sparas inte.</Type>
      </Screen>
    );
  return (
    <Screen
      leading="back"
      hero={<PrintBand print="farg" title="Färgseende" text="Tal bland prickar" />} footer={<Button tall label="Prova" onPress={start} />}>
      <Type variant="option" style={s.lead}>Du får se plattor med prickar i olika färg. I prickarna finns ett tal, som är svårt att se för den som blandar ihop rött och grönt.</Type>
      <Type style={s.lead}>Dra upp ljusstyrkan och stäng av nattläge och färgfilter. Plattorna är våra egna och görs på nytt varje gång.</Type>
      <Type style={s.lead}>Vissa befattningar kräver normalt färgseende, men långt ifrån alla. Det går inte att träna upp.</Type>
      <Type variant="small" color="muted" style={s.lead}>Det här visar hur kontrollen går till. Det är ingen undersökning och kan inte säga om du är färgblind.</Type>
      <View style={s.lead}><SourceNote source={DAGEN_SOURCES[1]!} /></View>
    </Screen>
  );
}
const s = StyleSheet.create({
  lead: { marginTop: 18 },
  count: { marginRight: 10 },
  plate: { alignItems: 'center', marginVertical: 14 },
});
