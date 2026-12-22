import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AlarmPattern } from '../../../signal/AlarmPattern';
import { ALARM_SOURCES, ALARMS, type Alarm } from '../../../signal/alarms';
import { useMorsePlayer } from '../../../signal/useMorsePlayer';
import { Button } from '../../../ui/controls';
import { IconButton, Screen } from '../../../ui/Screen';
import { Section } from '../../../ui/Section';
import { SourceNote } from '../../../ui/SourceNote';
import { useColors } from '../../../ui/theme';
import { Type } from '../../../ui/Type';

export default function Alarms() {
  const c = useColors();
  const sound = useMorsePlayer();
  const [on, setOn] = useState<string | null>(null);
  const toggle = (a: Alarm) => {
    if (sound.playing && on === a.id) return sound.stop();
    setOn(a.id);
    sound.playPulses(a.pulses, 8000);
  };
  const row = (a: Alarm) => {
    const playing = sound.playing && on === a.id;
    return (
      <View key={a.id} style={[s.alarm, { borderBottomColor: c.line }]}>
        <View style={s.head}>
          <View style={s.fill}>
            <Type variant="heading">{a.name}</Type>
            <Type>{a.rhythm}</Type>
          </View>
          <IconButton name={playing ? 'stop' : 'play'} label={playing ? 'Stoppa' : `Spela upp ${a.name.toLowerCase()}`} onPress={() => toggle(a)} />
        </View>
        <AlarmPattern pulses={a.pulses} part={playing ? sound.part : 0} />
        <Type variant="small" color="muted" style={s.meaning}>{a.meaning}</Type>
      </View>
    );
  };
  return (
    <Screen leading="back" title="Larm och signaler" footer={<Button tall label="Öva, känn igen signalen" onPress={() => { sound.stop(); router.push({ pathname: '/quiz', params: { deck: 'larm' } }); }} />}>
      <Type>Lyssna på rytmen, inte på tonen. I fält ges signalen med det som finns: signalhorn, visselpipa eller något att slå på.</Type>
      <Section title="I fält och ombord">{ALARMS.filter((a) => !a.civil).map(row)}</Section>
      <Section title="I hela samhället">{ALARMS.filter((a) => a.civil).map(row)}</Section>
      <View style={s.end}>
        <Type variant="small" color="muted">Tonen är vår egen och låter inte som en riktig siren, så att ingen tar fel. Använd hörlurar om andra kan höra. Hur länge fältsignalerna låter är vår tolkning av bilden i boken.</Type>
        {ALARM_SOURCES.map((x) => <SourceNote key={x.where} source={x} />)}
      </View>
    </Screen>
  );
}
const s = StyleSheet.create({ fill: { flex: 1 }, alarm: { paddingVertical: 16, borderBottomWidth: 1 }, head: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 }, meaning: { marginTop: 10 }, end: { marginTop: 28, gap: 10 } });
