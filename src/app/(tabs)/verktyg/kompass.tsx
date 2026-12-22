import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { backBearing, convertBearing, formatBearing, parseBearing, UNITS, type UnitId } from '../../../bearing/bearing';
import { Choice, Field, Result } from '../../../ui/controls';
import { Dial } from '../../../ui/Dial';
import { Screen } from '../../../ui/Screen';

const SHORT: Record<UnitId, string> = { deg: 'Grader', mil6400: '6400', mil6300: '6300', gon: 'Gon' };

export default function Compass() {
  const params = useLocalSearchParams<{ text?: string; unit?: UnitId }>();
  const { width } = useWindowDimensions();
  const [unit, setUnit] = useState<UnitId>(params.unit ?? 'deg');
  const [text, setText] = useState(params.text ?? '47');
  const value = parseBearing(text, unit);
  const current = UNITS.find((u) => u.id === unit)!;
  const show = (v: number, id: UnitId) => {
    const { short } = UNITS.find((u) => u.id === id)!;
    return `${formatBearing(v, id)}${short === '°' ? '' : ' '}${short}`;
  };
  return (
    <Screen tone="aker" leading="back" title="Kompass">
      <Choice
        label="Enhet"
        options={UNITS.map((u) => ({ id: u.id, label: SHORT[u.id] }))}
        value={unit}
        onChange={(next) => {
          setText(value === null ? '' : formatBearing(convertBearing(value, unit, next), next));
          setUnit(next);
        }}
      />
      <View style={{ marginVertical: 20 }}>
        <Dial
          size={Math.min(width - 40, 350)}
          degrees={value === null ? 0 : convertBearing(value, unit, 'deg')}
          onTurn={(d) => setText(formatBearing(convertBearing(d, 'deg', unit), unit))}
        />
      </View>
      <Field
        label={`Bäring i ${current.label.charAt(0).toLowerCase()}${current.label.slice(1)}. Vrid eller skriv`}
        value={text}
        onChangeText={setText}
        error={text && value === null ? `Skriv ett tal mellan 0 och ${current.turn}.` : null}
        placeholder={`0–${current.turn}`}
        keyboardType="decimal-pad"
      />
      {value !== null && (
        <View>
          <Result label="Kontrabäring, streckad linje" value={show(backBearing(value, unit), unit)} />
          {UNITS.filter((u) => u.id !== unit).map((u) => <Result key={u.id} label={u.label} value={show(convertBearing(value, unit, u.id), u.id)} />)}
        </View>
      )}
    </Screen>
  );
}
