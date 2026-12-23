import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { conversation, followUp, leftOut, SAMTAL_SOURCES, TRAITS, type Question, type Trait } from '../monstring/samtal';
import { Button } from '../ui/controls';
import { clock } from '../ui/format';
import { PrintBand } from '../ui/Print';
import { Screen } from '../ui/Screen';
import { Section } from '../ui/Section';
import { SourceNote } from '../ui/SourceNote';
import { TickRow } from '../ui/TickRow';
import { Type } from '../ui/Type';

type Answer = { q: Question; said: Trait[] };
type Stage = 'svara' | 'kolla' | 'folj';

/** Practise the interview aloud. Nothing you say is recorded, and nothing is saved. */
export default function Interview() {
  const [list, setList] = useState<Question[] | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  if (!list) return <Before onStart={() => { setAnswers([]); setList(conversation()); }} />;
  const q = list[answers.length];
  if (!q) return <After answers={answers} again={() => { setAnswers([]); setList(conversation()); }} />;
  return <Asked key={q.id} q={q} at={answers.length} of={list.length} onDone={(said) => setAnswers([...answers, { q, said }])} />;
}

function Before({ onStart }: { onStart: () => void }) {
  return (
    <Screen
      leading="back"
      hero={<PrintBand print="samtal" title="Psykologen" text="Åtta frågor, cirka 15 minuter" />} footer={<Button tall label="Börja samtalet" onPress={onStart} />}>
      <Type variant="option" style={s.lead}>Svara högt, som om någon satt mitt emot. Appen frågar, du pratar, och sedan bockar du av vad du fick med. Saknas något kommer följdfrågan.</Type>
      <Type style={s.lead}>Inget spelas in, skickas eller sparas. Sitt någonstans där du kan prata ostört, eller låt en vän ställa frågorna.</Type>
      <Section title="Vad psykologen vill veta">
        <Type>Om du klarar grundutbildningen och tjänsten, och om du passar för mer ansvar. Samtalet handlar om dig, skolan, familjen och dina intressen, och I-provet vägs in.</Type>
      </Section>
      <Section title="Lär dig inte svar utantill">
        <Type>Det märks, och du är skyldig att vara ärlig. Det du övar här är att minnas verkliga händelser och berätta om dem så att en främling förstår. Mår du dåligt eller har gjort det, säg det. Det är bättre för dig än att det kommer fram senare.</Type>
      </Section>
      <View style={s.sources}><Type variant="small" color="muted">Frågorna är våra egna. Myndigheten publicerar inte sina.</Type>{SAMTAL_SOURCES.map((x) => <SourceNote key={x.url} source={x} />)}</View>
    </Screen>
  );
}

function Asked({ q, at, of, onDone }: { q: Question; at: number; of: number; onDone: (said: Trait[]) => void }) {
  const [stage, setStage] = useState<Stage>('svara');
  const [said, setSaid] = useState<Trait[]>([]);
  const missing = followUp(q, said);
  const count = <Type variant="value" style={s.count}>{at + 1} av {of}</Type>;
  if (stage === 'kolla')
    return (
      <Screen leading="close" trailing={count} footer={<Button tall label="Vidare" onPress={() => (missing ? setStage('folj') : onDone(said))} />}>
        <Type variant="title">Vad fick du med?</Type>
        <Type style={s.lead}>Var sträng mot dig själv. Alla svar behöver inte ha allt.</Type>
        <View style={s.ticks}>
          {(Object.keys(q.follow) as Trait[]).map((t) => (
            <TickRow key={t} on={said.includes(t)} text={TRAITS[t].said} onPress={() => setSaid(said.includes(t) ? said.filter((x) => x !== t) : [...said, t])} />
          ))}
        </View>
      </Screen>
    );
  const following = stage === 'folj' && missing;
  return (
    <Screen
      tone="gran"
      leading="close"
      trailing={count}
      footer={<Button tall label={following ? (at + 1 === of ? 'Avsluta samtalet' : 'Nästa fråga') : 'Jag har svarat'} onPress={() => (following ? onDone(said) : setStage('kolla'))} />}
    >
      <Type color="muted">{following ? 'Följdfråga' : q.theme}</Type>
      <Type variant="title" style={s.ask} accessibilityLiveRegion="polite">{following ? q.follow[missing] : q.ask}</Type>
      <View style={s.fill} />
      <Talking key={stage} />
    </Screen>
  );
}
/** How long you have talked, and whether it is time to round off. */
function Talking() {
  const [from] = useState(() => Date.now());
  const [t, setT] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setT(Math.floor((Date.now() - from) / 1000)), 500);
    return () => clearInterval(id);
  }, [from]);
  return (
    <View style={s.talking}>
      <Type variant="heading">{clock(t)}</Type>
      <Type color="muted">{t < 8 ? 'Tänk efter först. Det är tillåtet att vara tyst.' : t < 40 ? 'Berätta.' : t < 100 ? 'Lagom långt. Runda av när du är klar.' : 'Nu är det långt. Kom till poängen.'}</Type>
    </View>
  );
}

function After({ answers, again }: { answers: Answer[]; again: () => void }) {
  const out = leftOut(answers).slice(0, 3);
  return (
    <Screen leading="close" footer={<Button tall label="Åtta nya frågor" onPress={again} />}>
      <Type variant="title">{out.length ? 'Det du oftast lämnade ute' : 'Du fick med det mesta'}</Type>
      {out.map((x) => (
        <View key={x.trait} style={s.advice}>
          <Type variant="heading">{TRAITS[x.trait].advice}</Type>
          <Type variant="small" color="muted">Saknades i {x.times} av {x.of} svar</Type>
        </View>
      ))}
      <Section title="Till nästa gång">
        <Type>Skriv ner tre händelser du minns väl: en motgång, en gång du tog ansvar och en gång du gjorde fel. De räcker långt, vad du än får för frågor.</Type>
      </Section>
      <Type variant="small" color="muted" style={s.lead}>Det här är ingen bedömning. Ingen app kan säga hur en psykolog kommer att uppfatta dig.</Type>
    </Screen>
  );
}
const s = StyleSheet.create({
  fill: { flex: 1, minHeight: 40 },
  lead: { marginTop: 18 },
  sources: { marginTop: 28, gap: 10 },
  count: { marginRight: 10 },
  ask: { marginTop: 10 },
  ticks: { marginTop: 18 },
  talking: { gap: 4, paddingBottom: 14 },
  advice: { marginTop: 24, gap: 4 },
});
