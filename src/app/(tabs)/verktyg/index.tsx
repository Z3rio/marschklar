import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { MAPS } from '../../../ui/Course';
import { DialFace } from '../../../ui/Dial';
import { MorseSign } from '../../../ui/MorseSign';
import { TabPage } from '../../../ui/TabPage';
import { useDark, useTone } from '../../../ui/theme';
import { Tile, Tiles } from '../../../ui/Tile';
import { Type } from '../../../ui/Type';

export default function Tools() {
  const { width } = useWindowDimensions();
  const dark = useDark();
  const c = useTone('papper');
  return (
    <TabPage title="Verktyg">
      <Tiles>
        <Tile tone="papper" title="" href="/verktyg/koordinater" height={250}>
          <Image source={MAPS[dark ? 'dark' : 'light'][1]} style={{ position: 'absolute', top: -170, width: width + 2, height: (width * 1700) / 1290 }} />
          <Svg width={width} height={250} style={StyleSheet.absoluteFill}>
            <Path d={`M${width * 0.62} 250V96M0 96H${width}M${width * 0.62} 0V96`} stroke={c.mark} strokeWidth={3} />
            <Circle cx={width * 0.62} cy={96} r={17} stroke={c.mark} strokeWidth={3} fill="none" />
          </Svg>
          <View style={[s.legend, { backgroundColor: c.paper, borderColor: c.ink }]}>
            <Type variant="title">Koordinater</Type>
            <Type variant="small">Räkna om, eller mät mellan två punkter</Type>
          </View>
        </Tile>
        <Tile half tone="aker" title="Kompass" href="/verktyg/kompass" height={204}>
          <View style={s.dial}><DialFace size={230} degrees={47} /></View>
        </Tile>
        <Tile half tone="sjo" title="Avstånd" href="/verktyg/avstand" height={204}><Reticle /></Tile>
        <Tile half tone="skog" title="Marschtid" href="/verktyg/marsch" height={184}>
          <Type variant="number" style={s.time}>1:50</Type>
        </Tile>
        <Tile half tone="natt" title="Morse" href="/verktyg/morse" height={184}>
          <View style={s.morse}>{['...', '---', '...'].map((m, i) => <MorseSign key={i} code={m} size={14} color="#ffc448" />)}</View>
        </Tile>
        <Tile tone="lila" title="Bokstavera" href="/verktyg/bokstavera" height={168}>
          <Type variant="heading" style={s.spell}>Bertil Olof Petter{'\n'}Kalle Adam</Type>
        </Tile>
      </Tiles>
    </TabPage>
  );
}
/** Tick marks as in a pair of binoculars. */
function Reticle() {
  const c = useTone('sjo');
  return (
    <Svg width="100%" height={150} viewBox="0 0 190 150">
      <Line x1={0} x2={190} y1={78} y2={78} stroke={c.ink} strokeWidth={2} />
      {Array.from({ length: 13 }, (_, i) => (
        <Line key={i} x1={11 + i * 14} x2={11 + i * 14} y1={78} y2={78 - (i === 6 ? 46 : i % 2 ? 11 : 22)} stroke={c.ink} strokeWidth={2} />
      ))}
    </Svg>
  );
}
const s = StyleSheet.create({
  legend: { position: 'absolute', left: 14, bottom: 14, borderWidth: 2, paddingHorizontal: 12, paddingTop: 4, paddingBottom: 9 },
  dial: { position: 'absolute', left: 30, top: -84 },
  time: { position: 'absolute', left: 14, top: 8 },
  morse: { position: 'absolute', left: 16, top: 24, gap: 16 },
  spell: { position: 'absolute', left: 16, top: 16, opacity: 0.85 },
});
