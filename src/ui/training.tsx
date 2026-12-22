import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { isDone, latest, type State } from '../store/state';
import type { Aim, Programme } from '../train/programmes';
import type { Session } from '../train/session';
import { reached, TESTS, type TestId } from '../train/tests';
import { Row } from './controls';
import { Icon } from './Icon';
import { Type } from './Type';
import { showValue, unitAfter } from './values';

export const enterResult = (test: TestId) => router.push({ pathname: '/resultat', params: { test } });
export const openSession = (key: string) => router.push({ pathname: '/pass', params: { key } });
/** Long sessions are only known to the nearest five minutes. */
export function duration(exact: number): string {
  const m = exact < 20 ? exact : Math.round(exact / 5) * 5;
  return m < 100 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
}
export const lengthOf = (p: Programme) => (p.weeks ? `${p.weeks} veckor, ${p.perWeek}` : p.id === 'brak' ? '2 till 27 min' : `${p.perWeek} i veckan`);

export function SessionRow({ session, state }: { session: Session; state: State }) {
  const done = isDone(state, session.key);
  return (
    <Row
      onPress={() => openSession(session.key)}
      accessibilityLabel={`${session.title}, ${session.line}, ${duration(session.minutes)}${done ? ', gjort' : ''}`}
      trailing={done ? <Icon name="done" size={26} /> : <Type color="muted">{duration(session.minutes)}</Type>}
    >
      <Type variant="value" color={done ? 'muted' : 'ink'}>{session.title}</Type>
      <Type variant="small" color="muted">{session.line}</Type>
    </Row>
  );
}

/** What to reach for, beside what you have done. Aims without a test are shown but not measured. */
export function AimRow({ aim, state }: { aim: Aim; state: State }) {
  const test = aim.test && TESTS[aim.test];
  const own = aim.test && latest(state, aim.test);
  const met = !!test && !!own && aim.n !== undefined && reached(test, own.v, aim.n);
  const mine = test ? (own ? `${showValue(test, own.v)}${unitAfter(test)}` : 'Testa') : '';
  return (
    <Row
      onPress={aim.test && (() => enterResult(aim.test!))}
      accessibilityLabel={`${aim.label}. Sikta på ${aim.value}.${test ? (own ? ` Du har ${mine}${met ? ', nått' : ''}.` : ' Inget resultat. Skriv in.') : ''}`}
      trailing={
        <View style={s.values}>
          {!!mine && <Type color="muted">{mine}</Type>}
          <Type variant="value" style={s.aim}>{aim.value}</Type>
          {met && <Icon name="check" size={20} />}
        </View>
      }
    >
      <Type>{aim.label}</Type>
    </Row>
  );
}
const s = StyleSheet.create({
  values: { flexDirection: 'row', alignItems: 'center', gap: 14, maxWidth: '62%' },
  aim: { textAlign: 'right', flexShrink: 1 },
});
