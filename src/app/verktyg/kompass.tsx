import { useState } from 'react';
import { View } from 'react-native';
import { backBearing, convertBearing, formatBearing, parseBearing, UNITS, type UnitId } from '../../bearing/bearing';
import { Field, Result, Segmented } from '../../ui/controls';
import { Dial } from '../../ui/Dial';
import { Screen } from '../../ui/Screen';

const SHORT: Record<UnitId, string> = { deg: 'Grader', mil6400: '6400', mil6300: '6300', gon: 'Gon' };

export default function Compass() {
  const [unit, setUnit] = useState<UnitId>('deg');
  const [text, setText] = useState('');
  const value = parseBearing(text, unit);
  const current = UNITS.find((u) => u.id === unit)!;
  const show = (v: number | null, id: UnitId) => {
    if (v === null) return null;
    const { short } = UNITS.find((u) => u.id === id)!;
    return `${formatBearing(v, id)}${short === '°' ? '' : ' '}${short}`;
  };

  return (
    <Screen title="Kompass">
      <Segmented
        label="Enhet"
        options={UNITS.map((u) => ({ id: u.id, label: SHORT[u.id] }))}
        value={unit}
        onChange={(next) => {
          setText(value === null ? '' : formatBearing(convertBearing(value, unit, next), next));
          setUnit(next);
        }}
      />
      <Field
        label={`Bäring i ${current.label.charAt(0).toLowerCase()}${current.label.slice(1)}`}
        value={text}
        onChangeText={setText}
        error={text && value === null ? `Skriv ett tal mellan 0 och ${current.turn}.` : null}
        placeholder={`0–${current.turn}`}
        keyboardType="decimal-pad"
      />
      <Dial degrees={value === null ? null : convertBearing(value, unit, 'deg')} />
      <View>
        <Result
          label="Kontrabäring (streckad linje)"
          value={show(value === null ? null : backBearing(value, unit), unit)}
          note="Skriv en bäring först"
        />
        {value !== null &&
          UNITS.filter((u) => u.id !== unit).map((u) => (
            <Result key={u.id} label={u.label} value={show(convertBearing(value, unit, u.id), u.id)} />
          ))}
      </View>
    </Screen>
  );
}
