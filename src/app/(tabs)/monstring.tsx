import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { IPROV_SOURCES, PARTS } from '../../iprov/iprov';
import { DAGEN_SOURCES, PACK, STEPS } from '../../monstring/dagen';
import { lengthOf, roleOf, ROLES } from '../../roles/roles';
import { latest, weakest } from '../../store/state';
import { useStore } from '../../store/store';
import { Button, Row } from '../../ui/controls';
import { Icon } from '../../ui/Icon';
import { PrintBand, type PrintName } from '../../ui/Print';
import { SourceNote } from '../../ui/SourceNote';
import { TabPage } from '../../ui/TabPage';
import { GUTTER } from '../../ui/theme';
import { Type } from '../../ui/Type';

const open = (href: string) => () => router.push(href as Href);
const more = <Icon name="right" size={20} />;
const SENSES: [PrintName, string, string][] = [
  ['syn', 'Syn', 'Bokstavstavlan på tre meter'],
  ['farg', 'Färgseende', 'Siffror bland prickar'],
  ['horsel', 'Hörsel', 'Svaga toner i hörlurar'],
];

export default function Assessment() {
  const state = useStore();
  const weak = weakest(state);
  const dual = state.dual.at(-1);
  const cycled = latest(state, 'cykel');
  const packed = PACK.flatMap((l) => l.items).filter(([id]) => state.ticks.includes(id)).length;
  const items = PACK.flatMap((l) => l.items).length;
  return (
    <TabPage title="Mönstring">
      <PrintBand tall print="dagen" title="Så går dagen till" text={`${STEPS.length} moment`} onPress={open('/dagen')} />

      <View style={s.page}>
        <Row onPress={open('/utbildningar')} trailing={more}>
          <Type variant="value">Utbildningar</Type>
          <Type variant="small" color="muted">{ROLES.length} befattningar, med längd, ort och platser</Type>
        </Row>
        {state.roles.flatMap((code) => roleOf(code) ?? []).map((r) => (
          <Row key={r.code} onPress={open(`/utbildning?kod=${r.code}`)} trailing={more}>
            <Type variant="value">{r.name}</Type>
            <Type variant="small" color="muted">Sparad. {[lengthOf(r), r.places.slice(0, 3).join(', ')].filter(Boolean).join(', ')}</Type>
          </Row>
        ))}
      </View>

      <PrintBand print="iprov" title="I-provet" text="Sex delar. Det första du gör på dagen." />
      <View style={s.page}>
        {PARTS.map((p) => {
          const last = state.iprov[p.id]?.at(-1);
          const note = last ? `Senast ${last.v} procent rätt${weak === p.id ? '. Öva mest på den här' : ''}` : p.tests;
          return (
            <Row key={p.id} onPress={open(`/prov?del=${p.id}`)} trailing={more} accessibilityLabel={`${p.name}. ${note}`}>
              <Type variant="value">{p.name}</Type>
              <Type variant="small" color={weak === p.id ? 'mark' : 'muted'}>{note}</Type>
            </Row>
          );
        })}
        <Row onPress={open('/simultan')} trailing={more}>
          <Type variant="value">Simultantestet</Type>
          <Type variant="small" color="muted">{dual ? `Senast ${dual.n} rader och ${dual.v} procent rätt` : 'Två uppgifter samtidigt. Vissa får göra det'}</Type>
        </Row>
        <View style={s.whole}><Button tall label="Gör hela provet på tid, 35 minuter" onPress={open('/prov?del=hela')} /></View>
      </View>

      <PrintBand print="cykel" title="Cykeltestet" text={cycled ? `Senast ${cycled.v} W. Kör det igen med appen` : 'Kör det på gymmet, med appen som testledare'} onPress={open('/cykel')} />
      <PrintBand print="isokai" title="Styrketestet" text="Ett enda drag, från knä till haka" onPress={open('/isokai')} />
      <PrintBand print="samtal" title="Psykologen" text="Öva samtalet högt, med följdfrågor" onPress={open('/samtal')} />
      {SENSES.map(([print, title, text]) => <PrintBand key={print} print={print} title={title} text={text} onPress={open(`/${print}`)} />)}
      <PrintBand print="packa" title="Packlistan" text={packed ? `${packed} av ${items} klart` : 'Och det du gör innan'} onPress={open('/dagen?visa=packa')} />
      <View style={s.sources}>{[DAGEN_SOURCES[1]!, IPROV_SOURCES[1]!].map((x) => <SourceNote key={x.url} source={x} />)}</View>
    </TabPage>
  );
}
const s = StyleSheet.create({
  page: { paddingHorizontal: GUTTER },
  whole: { marginTop: 20, marginBottom: 28 },
  sources: { paddingHorizontal: GUTTER, marginTop: 24, gap: 10 },
});
