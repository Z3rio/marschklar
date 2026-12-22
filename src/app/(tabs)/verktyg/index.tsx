import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { CHECKLISTS, FORMS } from '../../../forms/forms';
import { SizeMark } from '../../../signs/SymbolView';
import { Row } from '../../../ui/controls';
import { DialFace } from '../../../ui/Dial';
import { Entry } from '../../../ui/Entry';
import { Icon } from '../../../ui/Icon';
import { MorseSign } from '../../../ui/MorseSign';
import { TabPage } from '../../../ui/TabPage';
import { GUTTER, useColors } from '../../../ui/theme';
import { Type } from '../../../ui/Type';

export default function Tools() {
  return (
    <TabPage title="Fält">
      <Group title="Karta och terräng" />
      <Entry title="Koordinater" text="MGRS, WGS 84 och SWEREF 99. Mät mellan två punkter" href="/verktyg/koordinater"><Grid /></Entry>
      <Entry title="Kompass" text="Grader, streck och kontrabäring" href="/verktyg/kompass"><DialFace size={68} degrees={47} /></Entry>
      <Entry title="Avstånd" text="Räkna ut hur långt bort något är med en kikare" href="/verktyg/avstand"><Reticle /></Entry>
      <Entry title="Marschtid" text="När är du framme?" href="/verktyg/marsch"><Type variant="title">1:50</Type></Entry>
      <Entry title="Målangivning" text="Mät och peka ut ett mål så att andra ser det" href={'/verktyg/malangivning' as Href}><Aim /></Entry>
      <Group title="Samband" />
      <Entry title="Passa radion" text="När du ska lyssna, och hur länge" href={'/verktyg/passning' as Href}><Listen /></Entry>
      <Entry title="Bokstavera" text="Ditt namn, i svenska eller Natos alfabet" href="/verktyg/bokstavera"><Type variant="title">Åke</Type></Entry>
      <Entry title="Morse" text="Skriv, läs och spela upp" href="/verktyg/morse"><MorseSign code="...---..." size={5} /></Entry>
      <Group title="Skriv och läs upp" text="Fyll i, läs upp i rätt ordning. Inget sparas." />
      <Links items={FORMS.map((f) => [f.name, f.text, `/verktyg/skriv/${f.id}`])} />
      <Group title="Läget i gruppen" />
      <Entry title="Stridsvärde" text="Kan ni lösa uppgiften? Sex delar, tre färger" href={'/verktyg/stridsvarde' as Href}><SizeMark mark="o" size={50} /></Entry>
      <Group title="Listor att bocka av" />
      <Links items={CHECKLISTS.map((l) => [l.name, l.text, `/verktyg/lista/${l.id}`])} />
    </TabPage>
  );
}
const Group = ({ title, text }: { title: string; text?: string }) => (
  <View style={s.group}>
    <Type variant="title">{title}</Type>
    {text && <Type variant="small" color="muted">{text}</Type>}
  </View>
);
const Links = ({ items }: { items: [string, string, string][] }) => (
  <View style={s.links}>
    {items.map(([title, text, href]) => (
      <Row key={href} onPress={() => router.push(href as Href)} trailing={<Icon name="right" size={20} />} accessibilityLabel={`${title}. ${text}`}>
        <Type variant="value">{title}</Type>
        <Type variant="small" color="muted">{text}</Type>
      </Row>
    ))}
  </View>
);
function Aim() {
  const c = useColors();
  return (
    <Svg width={66} height={44}>
      <Path d="M8 34V20A9 9 0 0 1 26 20V34ZM16 34V42" stroke={c.ink} strokeWidth={2} fill="none" />
      <Path d="M30 28H56M50 22L56 28L50 34" stroke={c.mark} strokeWidth={2.2} fill="none" />
      <Circle cx={62} cy={28} r={3.5} fill={c.ink} />
    </Svg>
  );
}
function Listen() {
  const c = useColors();
  return (
    <Svg width={64} height={64} viewBox="0 0 64 64">
      <Circle cx={32} cy={32} r={29} fill="none" stroke={c.ink} strokeWidth={1.5} />
      {[0, 90, 180, 270].map((a) => <Path key={a} d="M32 32V3A29 29 0 0 1 46.5 6.9Z" fill={c.ink} transform={`rotate(${a} 32 32)`} />)}
    </Svg>
  );
}
function Grid() {
  const c = useColors();
  return (
    <Svg width={66} height={66}>
      <Path d="M1 1H65V65H1ZM17 1V65M33 1V65M49 1V65M1 17H65M1 33H65M1 49H65" stroke={c.ink} strokeWidth={0.8} opacity={0.5} fill="none" />
      <Path d="M42 65V24H1" stroke={c.mark} strokeWidth={2} fill="none" />
      <Circle cx={42} cy={24} r={5} fill={c.mark} />
    </Svg>
  );
}
/** Tick marks as in a pair of binoculars. */
function Reticle() {
  const c = useColors();
  return (
    <Svg width={76} height={40}>
      <Line x1={0} x2={76} y1={34} y2={34} stroke={c.ink} strokeWidth={1.5} />
      {Array.from({ length: 11 }, (_, i) => (
        <Line key={i} x1={3 + i * 7} x2={3 + i * 7} y1={34} y2={34 - (i === 5 ? 28 : i % 5 ? 8 : 16)} stroke={c.ink} strokeWidth={1.5} />
      ))}
    </Svg>
  );
}
const s = StyleSheet.create({ group: { paddingHorizontal: GUTTER, paddingTop: 30, paddingBottom: 4 }, links: { paddingHorizontal: GUTTER } });
