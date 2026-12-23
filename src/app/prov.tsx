import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, Alert, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { CubeView, FoldView, NetView, SheetView } from '../iprov/Drawings';
import { IPROV_SOURCES, isPart, PART, PARTS, PRACTICE, tasks, TIMED, type PartId, type Shown, type Task } from '../iprov/iprov';
import { addRound } from '../store/state';
import { update, useStore } from '../store/store';
import { Button } from '../ui/controls';
import { clock, isoDate } from '../ui/format';
import { Icon } from '../ui/Icon';
import { Screen } from '../ui/Screen';
import { SourceNote } from '../ui/SourceNote';
import { GUTTER, useColors } from '../ui/theme';
import { Type } from '../ui/Type';
import { useBackGuard } from '../ui/useBackGuard';

type Answered = { task: Task; picked: number | null };
const isRight = (a: Answered) => a.picked === a.task.answer;
const save = (part: PartId, list: Answered[]) => update((x) => addRound(x, part, list.filter(isRight).length, list.length, isoDate(new Date())));

export default function Test() {
  const { del } = useLocalSearchParams<{ del: string }>();
  return del === 'hela' ? <Whole /> : <One key={del} part={isPart(del) ? del : 'synonymer'} />;
}

/** One part: read how it works, then practise at your own pace or against the clock. */
function One({ part }: { part: PartId }) {
  const p = PART[part];
  const [mode, setMode] = useState<'start' | 'ova' | 'tid'>('start');
  const [list, setList] = useState<Answered[]>([]);
  const [done, setDone] = useState<Answered[] | null>(null);
  const { iprov } = useStore();
  const last = iprov[part]?.at(-1);
  const begin = (m: 'ova' | 'tid') => {
    setDone(null);
    setList(tasks(part, m === 'ova' ? PRACTICE : TIMED).map((task) => ({ task, picked: null })));
    setMode(m);
  };
  const finish = (answers: Answered[]) => {
    save(part, answers);
    setDone(answers);
  };
  if (done) return <Verdict parts={[done]} again={() => begin(mode as 'ova' | 'tid')} />;
  if (mode === 'ova') return <Practice list={list} onDone={finish} />;
  if (mode === 'tid') return <Timed list={list} seconds={p.seconds} onDone={finish} />;
  return (
    <Screen
      leading="close"
      footer={<View style={s.pair}><Button tall wide label="Öva i lugn och ro" onPress={() => begin('ova')} /><Button tall quiet label="På tid" onPress={() => begin('tid')} /></View>}
    >
      <Type color="muted">{p.tests}</Type>
      <Type variant="title">{p.name}</Type>
      <Type variant="option" style={s.how}>{p.how}</Type>
      <Example part={part} />
      <Type style={s.how}>{p.tip}</Type>
      <Type variant="small" color="muted" style={s.how}>På tid får du {TIMED} uppgifter på {clock(p.seconds)}, utan facit förrän du är klar.{last ? ` Senast fick du ${last.v} procent rätt.` : ''}</Type>
      <View style={s.source}><SourceNote source={IPROV_SOURCES[1]!} /></View>
    </Screen>
  );
}
/** A real task to look at before you start. */
function Example({ part }: { part: PartId }) {
  const [task] = useState(() => tasks(part, 1)[0]!);
  return <View style={s.example}><Show shown={task.shown} /></View>;
}

/** All six parts in order, each with a limit of its own. */
function Whole() {
  const [at, setAt] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState<Answered[][]>([]);
  const p = PARTS[at];
  const list = useMemo(() => (p ? tasks(p.id, TIMED).map((task) => ({ task, picked: null })) : []), [p]);
  const again = () => {
    setDone([]);
    setAt(0);
    setRunning(false);
  };
  if (!p) return <Verdict parts={done} again={again} />;
  if (running)
    return (
      <Timed
        key={p.id}
        list={list}
        seconds={p.seconds}
        onDone={(a) => {
          save(p.id, a);
          setDone([...done, a]);
          setRunning(false);
          setAt(at + 1);
        }}
      />
    );
  return (
    <Screen leading="close" footer={<Button tall label={at ? 'Nästa del' : 'Börja'} onPress={() => setRunning(true)} />}>
      <Type color="muted">Del {at + 1} av {PARTS.length}</Type>
      <Type variant="title">{p.name}</Type>
      <Type variant="option" style={s.how}>{p.how}</Type>
      <Type style={s.how}>{TIMED} uppgifter på {clock(p.seconds)}. Du kan hoppa fram och tillbaka, och facit kommer efter sista delen.</Type>
      {at === 0 && (
        <>
          <Type style={s.how}>Ha papper och penna framme, och stäng av annat. Det riktiga provet tar 70 minuter med samma sex delar, enligt manualen. Myndigheten säger inte hur många uppgifter det har, så antalet och tiderna här är våra.</Type>
          <View style={s.source}><SourceNote source={IPROV_SOURCES[2]!} /></View>
        </>
      )}
    </Screen>
  );
}

const leaveTest = () => Alert.alert('Avbryta?', 'Svaren sparas inte.', [{ text: 'Fortsätt', style: 'cancel' }, { text: 'Avbryt', style: 'destructive', onPress: () => router.back() }]);

function Practice({ list, onDone }: { list: Answered[]; onDone: (a: Answered[]) => void }) {
  const [answers, setAnswers] = useState(list);
  const [at, setAt] = useState(0);
  const { task, picked } = answers[at]!;
  useBackGuard(true, leaveTest);
  const choose = (i: number) => {
    if (picked !== null) return;
    setAnswers(answers.map((a, k) => (k === at ? { ...a, picked: i } : a)));
    AccessibilityInfo.announceForAccessibility(`${i === task.answer ? 'Rätt' : `Fel. Rätt svar är ${task.options[task.answer]!.text}`}. ${task.why}`);
  };
  const last = at + 1 === answers.length;
  return (
    <Screen
      leading="close"
      onLeave={leaveTest}
      trailing={<Type variant="value" style={s.count}>{at + 1} av {answers.length}</Type>}
      footer={<View style={picked === null && s.hidden} importantForAccessibility={picked === null ? 'no-hide-descendants' : 'auto'}><Button tall disabled={picked === null} label={last ? 'Se hur det gick' : 'Nästa'} onPress={() => (last ? onDone(answers) : setAt(at + 1))} /></View>}
    >
      <Asked key={at} task={task} picked={picked} facit={picked !== null} onPick={choose} />
    </Screen>
  );
}

function Timed({ list, seconds, onDone }: { list: Answered[]; seconds: number; onDone: (a: Answered[]) => void }) {
  const [answers, setAnswers] = useState(list);
  const [at, setAt] = useState(0);
  const [ends] = useState(() => Date.now() + seconds * 1000);
  const [left, setLeft] = useState(seconds);
  const c = useColors();
  useBackGuard(true, leaveTest);
  useEffect(() => {
    const id = setInterval(() => setLeft(Math.max(0, Math.ceil((ends - Date.now()) / 1000))), 250);
    return () => clearInterval(id);
  }, [ends]);
  const out = left === 0;
  useEffect(() => {
    if (out) onDone(answers);
    // Only when the time runs out, with the answers given so far.
  }, [out]);
  const { task, picked } = answers[at]!;
  const unanswered = answers.filter((a) => a.picked === null).length;
  const hand = () =>
    unanswered ? Alert.alert('Lämna in?', `${unanswered === 1 ? 'En uppgift är obesvarad' : `${unanswered} uppgifter är obesvarade`}. Gissa hellre än att lämna tomt.`, [{ text: 'Tillbaka', style: 'cancel' }, { text: 'Lämna in', onPress: () => onDone(answers) }]) : onDone(answers);
  return (
    <Screen
      leading="close"
      onLeave={leaveTest}
      trailing={<Type variant="heading" color={left < 30 ? 'mark' : 'ink'} style={s.count} accessibilityLabel={`${clock(left)} kvar`}>{clock(left)}</Type>}
      footer={
        <View style={s.pair}>
          <Button tall quiet label="Förra" disabled={at === 0} onPress={() => setAt(at - 1)} />
          {at + 1 < answers.length ? <Button tall wide label="Nästa" onPress={() => setAt(at + 1)} /> : <Button tall wide label="Lämna in" onPress={hand} />}
        </View>
      }
    >
      <View style={s.steps}>
        {answers.map((a, i) => (
          <Pressable key={i} onPress={() => setAt(i)} hitSlop={{ top: 14, bottom: 14 }} accessibilityRole="button" accessibilityLabel={`Uppgift ${i + 1}${a.picked === null ? '' : ', besvarad'}`} style={[s.dash, { backgroundColor: a.picked === null ? c.line : c.ink, height: i === at ? 8 : 4 }]} />
        ))}
      </View>
      <Asked key={at} task={task} picked={picked} facit={false} onPick={(i) => setAnswers(answers.map((a, k) => (k === at ? { ...a, picked: i } : a)))} />
    </Screen>
  );
}

function Asked({ task, picked, facit, onPick }: { task: Task; picked: number | null; facit: boolean; onPick?: (i: number) => void }) {
  const c = useColors();
  const { width } = useWindowDimensions();
  const drawn = !!(task.options[0]!.cube || task.options[0]!.sheet);
  const half = (width - GUTTER * 2 - 12) / 2;
  return (
    <>
      <View style={s.shown}><Show shown={task.shown} /></View>
      <Type variant="option" style={s.ask}>{PART[task.part].ask}</Type>
      <View style={drawn ? s.grid : [s.list, { borderTopColor: c.line }]}>
        {task.options.map((o, i) => {
          const right = facit && i === task.answer;
          const wrong = facit && i === picked && !right;
          const on = !facit && i === picked;
          return (
            <Pressable
              key={i}
              disabled={facit || !onPick}
              onPress={() => onPick?.(i)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${o.text}${right ? ', rätt svar' : wrong ? ', ditt svar, fel' : ''}`}
              style={({ pressed }) => [
                drawn ? [s.tile, { width: half, borderColor: on || right ? c.ink : wrong ? c.mark : c.line, borderWidth: on || right || wrong ? 2.5 : 1 }] : [s.option, { borderBottomColor: c.line }],
                { backgroundColor: pressed || on ? c.sunken : 'transparent', opacity: facit && !right && !wrong ? 0.4 : 1 },
              ]}
            >
              {o.cube ? <CubeView cube={o.cube} size={Math.min(half * 0.74, 128)} /> : o.sheet ? <SheetView holes={o.sheet} size={Math.min(half * 0.62, 108)} /> : <Type variant={right || on ? 'heading' : 'option'} color={wrong ? 'mark' : 'ink'} style={s.fill}>{o.text}</Type>}
              {(right || wrong) && <View style={drawn && s.badge}><Icon name={right ? 'done' : 'clear'} size={26} color={wrong ? c.mark : c.ink} /></View>}
            </Pressable>
          );
        })}
      </View>
      {facit && <Type style={s.why}>{task.why}</Type>}
    </>
  );
}

function Show({ shown }: { shown: Shown }) {
  const { width } = useWindowDimensions();
  const room = width - GUTTER * 2;
  if (shown.kind === 'word') return <Type variant="display" numberOfLines={2} adjustsFontSizeToFit>{shown.word}</Type>;
  if (shown.kind === 'series') return <Type variant="title" accessibilityLabel={`${shown.numbers.join(', ')}, och två tal som saknas`}>{shown.numbers.join('   ')}   ?   ?</Type>;
  if (shown.kind === 'net') return <NetView net={shown.net} width={Math.min(room, 330)} height={176} />;
  if (shown.kind === 'dice')
    return (
      <View style={s.dice}>
        {shown.views.map((v, i) => <View key={i} style={s.die}><CubeView cube={v} size={Math.min(room / 3 - 6, 124)} /><Type variant="value">{i + 1}</Type></View>)}
      </View>
    );
  const n = shown.steps.length;
  // The last step is the one you study, so it gets the most room.
  const last = 128;
  const size = Math.min((room - last - (n - 1) * 14) / (n - 1), 84);
  return <View style={s.folds} accessible accessibilityLabel={`Papperet viks ${n - 1} gånger och klipps`}>{shown.steps.map((r, i) => <FoldView key={i} region={r} cuts={i === n - 1 ? shown.cuts : undefined} size={i === n - 1 ? last : size} />)}</View>;
}

/** How it went, part by part, and every miss with its explanation. */
function Verdict({ parts, again }: { parts: Answered[][]; again: () => void }) {
  const c = useColors();
  const all = parts.flat();
  const right = all.filter(isRight).length;
  const misses = all.filter((a) => !isRight(a));
  const [open, setOpen] = useState<number | null>(null);
  const worst = [...parts].sort((a, b) => a.filter(isRight).length / a.length - b.filter(isRight).length / b.length)[0]!;
  return (
    <Screen leading="close" footer={<Button tall label="En gång till" onPress={again} />}>
      <Type variant="giant" numberOfLines={1} adjustsFontSizeToFit accessibilityLabel={`${right} av ${all.length} rätt`}>{right}</Type>
      <Type variant="title">{misses.length ? `av ${all.length} rätt` : 'Alla rätt'}</Type>
      {parts.length > 1 && (
        <View style={s.parts}>
          {parts.map((p) => {
            const n = p.filter(isRight).length;
            return (
              <View key={p[0]!.task.part} accessible accessibilityLabel={`${PART[p[0]!.task.part].name}, ${n} av ${p.length}`} style={s.part}>
                <View style={s.between}><Type variant="value">{PART[p[0]!.task.part].name}</Type><Type>{n} av {p.length}</Type></View>
                <View style={[s.bar, { backgroundColor: c.line }]}><View style={{ width: `${(n / p.length) * 100}%`, height: 6, backgroundColor: c.ink }} /></View>
              </View>
            );
          })}
          {misses.length > 0 && <Type style={s.how}>Öva mest på {PART[worst[0]!.task.part].name.toLowerCase()}. {PART[worst[0]!.task.part].tip}</Type>}
          <Type variant="small" color="muted" style={s.how}>Det här är övning, och säger inte vilken nivå du får på det riktiga provet.</Type>
        </View>
      )}
      {misses.length > 0 && (
        <View style={s.misses}>
          <Type variant="heading">Gå igenom det du missade</Type>
          {misses.map((m, i) => (
            <View key={i} style={[s.miss, { borderBottomColor: c.line }]}>
              <Pressable onPress={() => setOpen(open === i ? null : i)} accessibilityRole="button" accessibilityState={{ expanded: open === i }} style={s.missHead}>
                <View style={s.fill}>
                  <Type variant="value">{m.task.shown.kind === 'word' ? m.task.shown.word : m.task.shown.kind === 'series' ? `${m.task.shown.numbers.join(', ')} …` : `${PART[m.task.part].name}, uppgift ${parts.find((p) => p.includes(m))!.indexOf(m) + 1}`}</Type>
                  <Type variant="small" color="muted">{m.picked === null ? 'Obesvarad' : `Du svarade ${m.task.options[m.picked]!.text}`}</Type>
                </View>
                <Icon name={open === i ? 'minus' : 'plus'} size={20} />
              </Pressable>
              {open === i && <Asked task={m.task} picked={m.picked} facit />}
            </View>
          ))}
        </View>
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 },
  pair: { flexDirection: 'row', gap: 10 },
  count: { marginRight: 10 },
  hidden: { opacity: 0 },
  how: { marginTop: 14 },
  example: { marginTop: 26, marginBottom: 12, minHeight: 60, justifyContent: 'center', alignItems: 'flex-start' },
  source: { marginTop: 24 },
  steps: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 12, marginBottom: 14 },
  dash: { flex: 1, borderRadius: 4 },
  shown: { minHeight: 96, justifyContent: 'center', alignItems: 'flex-start', marginTop: 8 },
  ask: { marginTop: 20, marginBottom: 12 },
  list: { borderTopWidth: 1 },
  option: { minHeight: 58, paddingVertical: 10, paddingHorizontal: 4, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { minHeight: 132, paddingVertical: 10, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  badge: { position: 'absolute', right: 8, top: 8 },
  why: { marginTop: 18, marginBottom: 6 },
  dice: { flexDirection: 'row', justifyContent: 'space-between', alignSelf: 'stretch' },
  die: { alignItems: 'center', gap: 4 },
  folds: { flexDirection: 'row', gap: 14, alignItems: 'flex-end' },
  parts: { marginTop: 28 },
  part: { marginTop: 14, gap: 6 },
  between: { flexDirection: 'row', justifyContent: 'space-between' },
  bar: { height: 6 },
  misses: { marginTop: 36 },
  miss: { borderBottomWidth: 1 },
  missHead: { minHeight: 62, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 12 },
});
