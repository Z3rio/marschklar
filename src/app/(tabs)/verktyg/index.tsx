import Svg, { Circle, Line, Path } from 'react-native-svg';
import { DialFace } from '../../../ui/Dial';
import { Entry } from '../../../ui/Entry';
import { MorseSign } from '../../../ui/MorseSign';
import { TabPage } from '../../../ui/TabPage';
import { useColors } from '../../../ui/theme';
import { Type } from '../../../ui/Type';

export default function Tools() {
  return (
    <TabPage title="Verktyg">
      <Entry title="Koordinater" text="MGRS, WGS 84 och SWEREF 99. Mät mellan två punkter" href="/verktyg/koordinater"><Grid /></Entry>
      <Entry title="Kompass" text="Grader, streck och kontrabäring" href="/verktyg/kompass"><DialFace size={68} degrees={47} /></Entry>
      <Entry title="Avstånd" text="Räkna ut hur långt bort något är med en kikare" href="/verktyg/avstand"><Reticle /></Entry>
      <Entry title="Marschtid" text="När är du framme?" href="/verktyg/marsch"><Type variant="title">1:50</Type></Entry>
      <Entry title="Bokstavera" text="Ditt namn, i svenska eller Natos alfabet" href="/verktyg/bokstavera"><Type variant="title">Åke</Type></Entry>
      <Entry title="Morse" text="Skriv, läs och spela upp" href="/verktyg/morse"><MorseSign code="...---..." size={5} /></Entry>
    </TabPage>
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
