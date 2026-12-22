import { useKeepAwake } from 'expo-keep-awake';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { addResult } from '../store/state';
import { update, useStore } from '../store/store';
import { atBeat, LONGEST } from '../train/beat';
import { finalAims, PROGRAMMES } from '../train/programmes';
import { GOALS, type TestId } from '../train/tests';
import { useBeat } from '../train/useBeat';
import { Button, Choice } from '../ui/controls';
import { isoDate } from '../ui/format';
import { Screen } from '../ui/Screen';
import { SourceNote } from '../ui/SourceNote';
import { Type } from '../ui/Type';

const KINDS = [{ id: 'armhavningar', label: 'Armhävning' }, { id: 'situps', label: 'Situps' }, { id: 'ryggres', label: 'Rygg' }] as const;
const HOW: Record<(typeof KINDS)[number]['id'], string> = {
  armhavningar: 'Ner på det långa ljudet, upp på det korta. Rak kropp hela vägen.',
  situps: 'Upp på ett ljud, ner på nästa. Fötterna i golvet.',
  ryggres: 'Upp på ett ljud, ner på nästa. Nävarna vid tinningarna och tårna i golvet.',
};
const READY = 4000;

/** Push-ups to a beat are another thing than push-ups at your own pace. This is how they are tested. */
export default function InTime() {
  useKeepAwake();
  const { sound } = useStore();
  const [kind, setKind] = useState<TestId>('armhavningar');
  const [since, setSince] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [saved, setSaved] = useState<number | null>(null);
  const beat = useBeat();
  const started = useRef(false);
  const ms = since === null ? 0 : now - since - READY;
  const { reps, down } = atBeat(Math.max(0, ms));
  const floor = GOALS.rojdyk.floor.find((f) => f.test === kind)!.value;
  const aim = finalAims(PROGRAMMES['rojdyk-lop']).find((a) => a.test === kind)!.n!;

  useEffect(() => {
    if (since === null) return;
    const id = setInterval(() => {
      setNow(Date.now());
      if (!started.current && Date.now() - since >= READY) {
        started.current = true;
        if (sound) beat.start();
      }
    }, 50);
    return () => clearInterval(id);
  }, [since, sound, beat.start]);
  useEffect(() => {
    if (reps >= LONGEST) stop();
  }, [reps]);

  const start = () => {
    started.current = false;
    setSaved(null);
    setNow(Date.now());
    setSince(Date.now());
  };
  const stop = () => {
    beat.stop();
    setSince(null);
    if (reps > 0) setSaved(reps);
  };
  const running = since !== null;
  const count = running ? (ms < 0 ? Math.ceil(-ms / 1000) : reps) : (saved ?? 0);
  return (
    <Screen
      leading="back"
      title="I takt"
      footer={
        <View style={s.buttons}>
          <Button tall wide label={running ? 'Stopp' : saved ? 'En gång till' : 'Börja'} onPress={running ? stop : start} />
          {!running && !!saved && <Button tall quiet label="Spara" onPress={() => { update((x) => addResult(x, kind, saved, isoDate(new Date()))); setSaved(null); }} />}
        </View>
      }
    >
      <View pointerEvents={running ? 'none' : 'auto'} style={running && s.dim}><Choice label="Övning" options={KINDS} value={kind as (typeof KINDS)[number]['id']} onChange={(k) => { setKind(k); setSaved(null); }} /></View>
      <Type variant="giant" style={s.count} numberOfLines={1} adjustsFontSizeToFit>{count}</Type>
      <Type variant="title">{running ? (ms < 0 ? 'Gör dig redo' : kind === 'armhavningar' ? (down ? 'Ner' : 'Upp') : down ? 'Upp' : 'Ner') : saved ? 'i rätt takt' : '25 i minuten'}</Type>
      <Type style={s.how}>{HOW[kind as keyof typeof HOW]} Tryck stopp när du tappar takten.</Type>
      <Type color="muted" style={s.how}>Sikta på {aim}. Under {floor} är du ute på röjdykarnas uttagning.</Type>
      <View style={s.source}><SourceNote source={GOALS.rojdyk.sources[0]!} /></View>
    </Screen>
  );
}
const s = StyleSheet.create({
  buttons: { flexDirection: 'row', gap: 10 },
  dim: { opacity: 0.4 },
  count: { marginTop: 12 },
  how: { marginTop: 12 },
  source: { marginTop: 24 },
});
