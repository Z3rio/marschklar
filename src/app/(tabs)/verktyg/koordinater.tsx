import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { between } from '../../../geo/distance';
import { sv } from '../../../ui/format';
import { read, write, type System } from '../../../geo/coordinates';
import { Button, Field, Result, Choice } from '../../../ui/controls';
import { GridSquare } from '../../../ui/GridSquare';
import { Screen } from '../../../ui/Screen';
import { Type } from '../../../ui/Type';
import { View } from 'react-native';

const SYSTEMS: { id: System; label: string; example: string }[] = [
  { id: 'mgrs', label: 'MGRS', example: '34V CL 33035 80767' },
  { id: 'wgs84', label: 'WGS 84', example: '59.33260, 18.06490' },
  { id: 'sweref99', label: 'SWEREF 99', example: 'N 6581101, E 674345' },
];
const RESULT_LABEL: Record<System, string> = { mgrs: 'MGRS', wgs84: 'WGS 84', sweref99: 'SWEREF 99 TM' };
const MISSING: Record<System, string> = {
  mgrs: 'Finns inte nära polerna',
  wgs84: '',
  sweref99: 'Gäller bara i Sverige',
};
const sizeText = (m: number) => (m >= 1000 ? `${m / 1000} km` : `${m} m`);

export default function Coordinates() {
  const params = useLocalSearchParams<{ text?: string; system?: System }>();
  const [system, setSystem] = useState<System>(params.system ?? 'mgrs');
  const [text, setText] = useState(params.text ?? '');
  const [to, setTo] = useState('');
  const [left, setLeft] = useState(false);
  const result = useMemo(() => (text.trim() ? read(system, text) : null), [system, text]);
  const value = result?.ok ? result.value : null;

  const target = useMemo(() => (value && to.trim() ? read(system, to) : null), [system, to, value]);
  const leg = value && target?.ok ? between(value.point, target.value.point) : null;

  const change = (next: System) => {
    // Carry the point over, so switching system never loses it.
    setText((value && write(next, value)) ?? '');
    setTo((target?.ok && write(next, target.value)) || '');
    setLeft(false);
    setSystem(next);
  };

  return (
    <Screen leading="back" title="Koordinater">
      <View style={{ gap: 18 }}>
      <Choice label="Koordinatsystem" options={SYSTEMS} value={system} onChange={change} />
      <Field
        label={RESULT_LABEL[system]}
        value={text}
        onChangeText={(t) => {
          setText(t);
          setLeft(false);
        }}
        onBlur={() => setLeft(true)}
        error={left && result && !result.ok ? result.error : null}
        placeholder={SYSTEMS.find((s) => s.id === system)!.example}
        autoCapitalize="characters"
        returnKeyType="done"
        keyboardType={system !== 'mgrs' && Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default'}
      />
      {value ? (
        <>
          {value.mgrs && <GridSquare mgrs={{ ...value.mgrs, cell: Math.max(value.cell, value.mgrs.cell) }} />}
          <View>
            {SYSTEMS.filter((s) => s.id !== system).map((s) => (
              <Result key={s.id} label={RESULT_LABEL[s.id]} value={write(s.id, value)} note={MISSING[s.id]} />
            ))}
          </View>
          <Type variant="heading">Mät till en punkt</Type>
          <Field
            label={`Den andra punkten, ${RESULT_LABEL[system]}`}
            value={to}
            onChangeText={setTo}
            error={to.trim() && target && !target.ok && to.length > 9 ? target.error : null}
            autoCapitalize="characters"
            returnKeyType="done"
          />
          {leg && (
            <View>
              <Result label="Fågelvägen" value={leg.metres < 1000 ? `${Math.round(leg.metres)} m` : `${sv(leg.metres / 1000, 2)} km`} />
              <Result label="Bäring från rättvisande norr" value={`${sv(leg.degrees, 1)}°`} />
            </View>
          )}
          <Type variant="small" color="muted">
            {value.cell > 1
              ? `Du har angett en ruta på ${sizeText(value.cell)}. Svaren gäller rutans mitt.`
              : 'WGS 84 och SWEREF 99 räknas som samma sak. Skillnaden är under en meter.'}
          </Type>
        </>
      ) : (
        !text && (
          <>
            <Type color="muted">
              Skriv en position så räknas den om medan du skriver. Appen kan inte läsa av var du är.
            </Type>
            <Button label="Visa ett exempel" onPress={() => setText(SYSTEMS.find((s) => s.id === system)!.example)} />
          </>
        )
      )}
      </View>
    </Screen>
  );
}
