import { router } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { ROUND } from '../../../quiz/quiz';
import { SizeMark } from '../../../signs/SymbolView';
import { dots, people, UNIT_SOURCES, UNITS } from '../../../units/units';
import { Button } from '../../../ui/controls';
import { sv } from '../../../ui/format';
import { Screen } from '../../../ui/Screen';
import { SourceNote } from '../../../ui/SourceNote';
import { GUTTER, useColors } from '../../../ui/theme';
import { Type } from '../../../ui/Type';

export default function Units() {
  const c = useColors();
  const { width } = useWindowDimensions();
  const across = 20;
  const step = (width - GUTTER * 2) / across;
  return (
    <Screen leading="back" title="Truppstorlekar" footer={<Button tall label={`Öva, ${ROUND} frågor`} onPress={() => router.push({ pathname: '/quiz', params: { deck: 'forband' } })} />}>
      <Type>Varje nivå byggs av nivån före. Fyllda prickar är det minsta antalet, ringar visar hur stort det kan bli.</Type>
      {UNITS.map((u) => {
        const d = dots(u.people);
        const n = d.sure + d.extra;
        return (
          <View key={u.id} accessible accessibilityLabel={`${u.name}, ${people(u.people)} personer. ${u.made}. ${u.lead}`} style={[s.unit, { borderBottomColor: c.line }]}>
            <View style={s.head}>
              <View style={s.fill}>
                <Type variant="heading">{u.name}</Type>
                <Type variant="option">{people(u.people)} personer</Type>
              </View>
              {u.mark && <SizeMark mark={u.mark} size={62} />}
            </View>
            <Svg width={step * across} height={Math.ceil(n / across) * step} style={s.dots}>
              {Array.from({ length: n }, (_, i) => (
                <Circle key={i} cx={(i % across) * step + step / 2} cy={Math.floor(i / across) * step + step / 2} r={step * 0.3} fill={i < d.sure ? c.ink : 'none'} stroke={i < d.sure ? 'none' : c.muted} strokeWidth={1.2} />
              ))}
            </Svg>
            <Type variant="small" color="muted">{d.each > 1 ? `En prick är ${sv(d.each)} personer. ` : ''}{u.made}. {u.lead}.</Type>
          </View>
        );
      })}
      <View style={s.end}>
        <Type variant="small" color="muted">Antalen är ungefärliga och skiljer mellan truppslag och länder.</Type>
        {UNIT_SOURCES.map((x) => <SourceNote key={x.where} source={x} />)}
      </View>
    </Screen>
  );
}
const s = StyleSheet.create({ fill: { flex: 1 }, unit: { paddingVertical: 20, borderBottomWidth: 1 }, head: { flexDirection: 'row', alignItems: 'center' }, dots: { marginVertical: 10 }, end: { marginTop: 24, gap: 10 } });
