import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { decodeMorse, encodeMorse, looksLikeMorse } from '../../signal/morse';
import { useMorsePlayer } from '../../signal/useMorsePlayer';
import { Button, Field, Result, Segmented } from '../../ui/controls';
import { MorseText } from '../../ui/MorseSign';
import { Screen } from '../../ui/Screen';
import { Type } from '../../ui/Type';

const SPEEDS = [
  { id: '5', label: 'Långsam' },
  { id: '12', label: 'Normal' },
  { id: '20', label: 'Snabb' },
] as const;

export default function Morse() {
  const [text, setText] = useState('');
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]['id']>('12');
  const { play, stop, playing, lit } = useMorsePlayer();
  const reading = looksLikeMorse(text);
  const encoded = encodeMorse(text);
  const decoded = reading ? decodeMorse(text) : '';
  const code = reading ? encodeMorse(decoded).code : encoded.code;

  return (
    <Screen title="Morse">
      <Field
        label="Text eller morse"
        value={text}
        onChangeText={(t) => {
          stop();
          setText(t);
        }}
        placeholder="SOS eller ... --- ..."
        autoCapitalize="characters"
        maxLength={80}
        returnKeyType="done"
      />
      <Result label={reading ? 'Text' : 'Morse'} value={(reading ? decoded : code) || null} note="Skriv något först">
        {!reading && <MorseText code={code} />}
      </Result>
      {!reading && encoded.skipped.length > 0 && (
        <Type variant="small" color="muted">Finns inte i morse: {encoded.skipped.join(' ')}</Type>
      )}
      <Segmented label="Hastighet" options={[...SPEEDS]} value={speed} onChange={(next) => { stop(); setSpeed(next); }} />
      <View
        accessible={false}
        style={[s.lamp, lit && s.lit]}
      />
      <Button
        icon={playing ? 'stop' : 'play'}
        label={playing ? 'Stoppa' : 'Spela upp'}
        disabled={!code}
        onPress={() => (playing ? stop() : play(code, Number(speed)))}
      />
      <Type variant="small" color="muted">{speed} ord i minuten. Rutan lyser i takt med ljudet.</Type>
    </Screen>
  );
}

const s = StyleSheet.create({
  // A lamp in the dark, whatever the phone's theme.
  lamp: { height: 112, borderRadius: 14, backgroundColor: '#0b1512' },
  lit: { backgroundColor: '#fff4cf' },
});
