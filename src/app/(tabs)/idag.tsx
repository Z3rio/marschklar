import { StatusBar } from 'expo-status-bar';
import { router, useIsFocused, type Href } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { drillFor } from '../../drills/drills';
import { lightLeft } from '../../scene/daylight';
import { useScene } from '../../scene/useScene';
import { follow } from '../../store/state';
import { update } from '../../store/store';
import { aimsNow } from '../../train/programmes';
import { daysUntil, fits, totals } from '../../train/progress';
import { daysToNext, weekday, WEEKDAYS, whenIs } from '../../train/days';
import { tipFor } from '../../train/tips';
import { useTraining } from '../../train/useTraining';
import { Button, Row } from '../../ui/controls';
import { isoDate, longDate, shortDate, sv } from '../../ui/format';
import { Icon } from '../../ui/Icon';
import { Scene } from '../../ui/Scene';
import { IconButton } from '../../ui/Screen';
import { Section } from '../../ui/Section';
import { GUTTER, ToneContext, useTone } from '../../ui/theme';
import { AimRow, duration, openSession, SessionRow } from '../../ui/training';
import { Type } from '../../ui/Type';

const start = (key: string) => router.push({ pathname: '/kor', params: { key } });

export default function Today() {
  const { scene, tone, now } = useScene();
  const c = useTone(tone);
  const { top } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const focused = useIsFocused();
  const [scrolled, setScrolled] = useState(false);
  const { state, programme, week, sessions, next, last } = useTraining();
  const page = useRef<ComponentRef<typeof ScrollView>>(null);
  useEffect(() => page.current?.scrollTo({ y: 0, animated: false }), [programme.id, week, next?.key]);
  const today = isoDate(now);
  const left = lightLeft(now);
  // Only when there is time to finish. The sun is worked out from the date, never from where you are.
  const outdoors = next?.kind === 'marsch' || next?.kind === 'lopning';
  const beforeDark = !!next && outdoors && left > next.minutes / 60 && left < 4;
  const aims = aimsNow(programme, week);
  const sum = totals(state);
  const [tip, from] = tipFor(today);
  const drill = drillFor(today, state.known);
  const days = state.date ? daysUntil(state.date, today) : null;

  const doneToday = state.done.some((x) => x.d === today);
  const wait = daysToNext(state.days, weekday(now), doneToday);
  const resting = !!next && !!wait;
  const hero: [string, string, ReactNode] = !state.goal
    ? ['Vart är du på väg?', 'Välj mål, så får du Försvarsmaktens egna träningsprogram för det.', <Button key="b" tall wide label="Välj mål" onPress={() => router.push('/mal')} />]
    : resting
      ? [doneToday ? 'Klart för i dag.' : 'Vila i dag.', `${next.title} ${whenIs(wait, weekday(now))}. ${next.line}.`, <Pair key="b"><Button tall wide label="Visa passet" onPress={() => openSession(next.key)} /><Button tall quiet label="Kör i dag ändå" onPress={() => start(next.key)} /></Pair>]
    : next
      ? [next.title, `${next.line}${/ min/.test(next.line) ? '' : `. ${duration(next.minutes)}`}${beforeDark ? ', bäst innan det mörknar' : ''}.`, <Pair key="b"><Button tall wide label="Starta" onPress={() => start(next.key)} /><Button tall quiet label="Visa passet" onPress={() => openSession(next.key)} /></Pair>]
      : last
        ? ['Programmet är klart.', `Du har gått igenom hela ${programme.name}.`, <Button key="b" tall wide label="Välj nästa program" onPress={() => router.navigate('/program')} />]
        : [programme.id === 'brak' ? 'Alla passen är gjorda.' : `Vecka ${week} är klar.`, 'Vila ordentligt innan nästa.', <Button key="b" tall wide label={programme.id === 'brak' ? 'Börja om' : `Gå till vecka ${week + 1}`} onPress={() => update((s) => follow(s, programme.id, week + 1))} />];

  return (
    <ToneContext.Provider value={tone}>
      <View style={{ flex: 1, backgroundColor: c.paper }}>
        {focused && <StatusBar style={c.light ? 'dark' : 'light'} />}
        <ScrollView ref={page} scrollEventThrottle={32} onScroll={(e) => setScrolled(e.nativeEvent.contentOffset.y > 24)} bounces={false} overScrollMode="never" contentContainerStyle={s.end} showsVerticalScrollIndicator={false}>
          <Scene id={scene} height={Math.round(height * 0.6)} ground={c.paper} />
          <View style={{ minHeight: height * 0.62, paddingTop: top + 2 }}>
            <View style={s.top}>
              <Type style={s.fill} maxFontSizeMultiplier={1.3}>{longDate(now)}</Type>
              <IconButton name="sok" label="Sök" onPress={() => router.push('/sok')} />
              <IconButton name="settings" label="Om appen" onPress={() => router.push('/installningar')} />
            </View>
            <Type variant="display" style={s.headline}>{hero[0]}</Type>
            <Type variant="option" style={s.line}>{hero[1]}</Type>
            <View style={s.push} />
            <View style={s.row}>{hero[2]}</View>
          </View>

          {!!state.goal && (
            <>
              <Pressable accessibilityRole="button" accessibilityLabel={`${programme.name}. Öppna programmet`} onPress={() => router.push(`/program/${programme.id}`)} style={({ pressed }) => [s.programme, pressed && s.pressed]}>
                <View style={s.fill}>
                  <Type variant="heading">{programme.weeks ? `Vecka ${week} av ${programme.weeks}` : 'Veckan'}</Type>
                  <Type variant="small" color="muted">{programme.name}, {programme.from}</Type>
                </View>
                <Icon name="right" size={20} />
              </Pressable>
              {sessions.map((x) => <SessionRow key={x.key} session={x} state={state} />)}

              <Row onPress={() => router.push('/dagar')} trailing={<Icon name="right" size={20} />}>
                <Type variant="value">Träningsdagar</Type>
                <Type variant="small" color="muted">{state.days.length ? state.days.map((d) => WEEKDAYS[d]!.toLowerCase()).join(', ') : 'Välj dagar, så ser du när det är vila'}</Type>
              </Row>

              {aims?.aims && (
                <Section title={programme.weeks && aims.to < programme.weeks ? `Sikta på, till vecka ${aims.to}` : 'Sikta på'} note="Programmets egna delmål. De tar dig till uttagningen men lovar ingen plats.">
                  {aims.aims.map((a) => <AimRow key={a.label} aim={a} state={state} />)}
                </Section>
              )}
            </>
          )}

          <Section title="I dag också">
            <Row onPress={() => router.push({ pathname: '/quiz', params: { deck: 'dagens' } })} trailing={state.daily === today ? <Icon name="done" size={26} /> : <Icon name="right" size={20} />}>
              <Type variant="value">Fem frågor</Type>
              <Type variant="small" color="muted">{state.daily === today ? 'Klart. Nya i morgon.' : 'Ur allt du kan öva på, det du kan sämst först.'}</Type>
            </Row>
            <Row onPress={() => router.push(`/lage?id=${drill.id}` as Href)} trailing={<Icon name="right" size={20} />}>
              <Type variant="value">{drill.title}</Type>
              <Type variant="small" color="muted">{drill.text}</Type>
            </Row>
            <View style={[s.tip, { borderBottomColor: c.line }]} accessible>
              <Type variant="option">{tip}</Type>
              <Type variant="small" color="muted">{from}</Type>
            </View>
          </Section>

          <Section title={days === null || days < 0 ? 'Dagen det gäller' : days === 0 ? 'Det är i dag' : `${days} ${days === 1 ? 'dag' : 'dagar'} kvar`}>
            <Row onPress={() => router.push('/dag')} trailing={<Icon name="right" size={20} />}>
              {state.date && days !== null ? (
                <><Type variant="value">{shortDate(state.date)}</Type>{!!state.goal && days > 0 && <Type variant="small" color="muted">{fits(programme, week, days)}</Type>}</>
              ) : (
                <><Type variant="value">Lägg in ditt datum</Type><Type variant="small" color="muted">Mönstring, inryck eller uttagning. Du ser om programmet hinns med.</Type></>
              )}
            </Row>
            <Row onPress={() => router.push('/inryck')} trailing={<Icon name="right" size={20} />}>
              <Type variant="value">Inför inryck</Type>
              <Type variant="small" color="muted">Packlista och första dagen</Type>
            </Row>
          </Section>

          {sum.sessions > 0 && (
            <Section title="Hittills">
              <View style={s.sums}>
                <Sum value={sv(sum.sessions)} label="pass" />
                <Sum value={sv(sum.km, sum.km % 1 ? 1 : 0)} label="km marsch" />
                <Sum value={sv(sum.kg)} label="kg tyngst" />
              </View>
              <Row onPress={() => router.push('/framsteg')} trailing={<Icon name="right" size={20} />}>
                <Type variant="value">Framsteg</Type>
                <Type variant="small" color="muted">Tester och vikter över tid</Type>
              </Row>
            </Section>
          )}
        </ScrollView>
        {scrolled && <View style={[s.clock, { height: top, backgroundColor: c.paper }]} />}
      </View>
    </ToneContext.Provider>
  );
}
const Pair = ({ children }: { children: ReactNode }) => <>{children}</>;
const Sum = ({ value, label }: { value: string; label: string }) => (
  <View style={s.fill} accessible accessibilityLabel={`${value} ${label}`}>
    <Type variant="title">{value}</Type>
    <Type variant="small" color="muted">{label}</Type>
  </View>
);

const s = StyleSheet.create({
  fill: { flex: 1 },
  end: { paddingHorizontal: GUTTER, paddingBottom: 36 },
  /** Keeps the phone's own clock readable once the page has moved. */
  clock: { position: 'absolute', top: 0, left: 0, right: 0 },
  top: { flexDirection: 'row', alignItems: 'center', marginRight: -10, minHeight: 46 },
  headline: { marginTop: 4 },
  line: { marginTop: 6, maxWidth: 330 },
  push: { flex: 1, minHeight: 110 },
  row: { flexDirection: 'row', gap: 10 },
  programme: { marginTop: 28, minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12 },
  pressed: { opacity: 0.5 },
  tip: { paddingVertical: 16, gap: 4, borderBottomWidth: 1 },
  sums: { flexDirection: 'row', gap: 12, marginTop: 8 },
});
