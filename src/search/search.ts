import { DRILLS } from '../drills/drills.ts';
import { ATTENTION, SCALES } from '../facts/levels.ts';
import { TOPICS } from '../facts/topics.ts';
import { CHECKLISTS, FORMS } from '../forms/forms.ts';
import { RULES } from '../memory/rules.ts';
import { ALARMS } from '../signal/alarms.ts';
import { PHRASES } from '../signal/phrases.ts';
import { HAND_SIGNS } from '../signs/hand.ts';
import { BRANCHES, MAP_SIGNS, type Branch } from '../signs/symbols.ts';
import { people, UNITS } from '../units/units.ts';
import { parseBearing } from '../bearing/bearing.ts';
import { read, write, type System } from '../geo/coordinates.ts';
import { RANKS } from '../ranks/ranks.ts';
import { ALPHABETS } from '../signal/alphabets.ts';
import { decodeMorse, encodeMorse, looksLikeMorse, MORSE } from '../signal/morse.ts';
import { PARTS } from '../iprov/iprov.ts';
import { branchesOf, lengthOf, ROLES } from '../roles/roles.ts';
import { ALL } from '../train/programmes.ts';
import { GOALS, TESTS } from '../train/tests.ts';

export type Hit = {
  id: string;
  title: string;
  text: string;
  href: string;
  mark: { glyph: string } | { hand: string } | { symbol: Branch } | { map: string } | { rank: string } | { morse: string } | null;
};

const PAGES: [string, string, string, string][] = [
  ['Koordinater', 'Räkna om MGRS, WGS 84 och SWEREF 99', '/verktyg/koordinater', 'gps karta position latitud longitud rikets nät rutnät'],
  ['Sträcka och bäring', 'Mellan två punkter', '/verktyg/koordinater', 'avstånd mät'],
  ['Kompass', 'Grader, streck, gon och kontrabäring', '/verktyg/kompass', 'riktning mil bäring nygrader'],
  ['Avstånd med streck', 'Räkna ut hur långt bort något är', '/verktyg/avstand', 'streckformeln kikare mil'],
  ['Marschtid', 'Tid för en sträcka i ditt tempo', '/verktyg/marsch', 'gå fart hastighet'],
  ['Bokstavera', 'Text till svenska eller Natos alfabet', '/verktyg/bokstavera', 'radio fonetiska samband'],
  ['Målangivning', 'Mät och peka ut ett mål', '/verktyg/malangivning', 'eldkommando streck utgångspunkt vinkelmått'],
  ['Passa radion', 'Klocka för passningsalternativen', '/verktyg/passning', 'passningsalternativ samband radio lyssna'],
  ['Stridsvärde', 'Kan ni lösa uppgiften?', '/verktyg/stridsvarde', 'grön gul röd rapport'],
  ['Morse', 'Text till morse och tillbaka', '/verktyg/morse', 'signal telegrafi'],
  ['Så går mönstringen till', 'Dagen, moment för moment', '/dagen', 'mönstring pliktverket schema tid läkare ekg inskrivning'],
  ['Packlista till mönstringen', 'Och det du gör innan', '/dagen?visa=packa', 'packa legitimation hälsodeklaration ta med'],
  ['Hela I-provet på tid', 'Sex delar, 35 minuter', '/prov?del=hela', 'i-prov iprov begåvning intelligens stanine'],
  ['Cykeltestet', 'Kör det med appen som testledare', '/cykel', 'kondition watt mönstring arbetsprov testcykel'],
  ['Styrketestet', 'Isokai', '/isokai', 'mönstring lyft newton marklyft'],
  ['Psykologen', 'Öva samtalet', '/samtal', 'psykologsamtal intervju frågor mönstring'],
  ['Simultantestet', 'Två uppgifter samtidigt', '/simultan', 'simultankapacitet simultanförmåga dual task stresstålighet mönstring'],
  ['Utbildningar', 'Alla befattningar, med längd, ort och platser', '/utbildningar', 'befattning befattningar roll tjänst krav kravprofil utbildningsregistret välja'],
  ['Syn', 'Så går synkontrollen till', '/syn', 'ögon glasögon linser syntest'],
  ['Färgseende', 'Tal bland prickar', '/farg', 'färgblind röd grön'],
  ['Hörsel', 'Toner i hörlurar', '/horsel', 'öron hörseltest'],
  ['Öva grader', 'Quiz', '/lar/grader', 'gradbeteckningar quiz'],
  ['Öva logik', 'Talserier och figurer', '/lar/logik', 'begåvning mönster figurer'],
  ['Lägsta krav', 'För ditt mål, och vad de betyder', '/krav', 'krav gräns fystest årligen'],
  ['Framsteg', 'Tester och vikter över tid', '/framsteg', 'resultat kurva statistik logg styrka vikt kg'],
  ['Träningsdagar', 'Välj veckodagar', '/dagar', 'schema kalender vila planera'],
  ['FM-Atlet', 'Räkna ut dina poäng', '/atlet', 'atletofficer bänkpress märke'],
  ['I takt', 'Armhävningar, situps och ryggresningar i takt', '/takt', 'metronom röjdykare prov'],
  ['Bogdanklockan', 'Vattenövningen med mellantider', '/bogdan', 'röjdykare vatten dykare'],
  ['Inför inryck', 'Packlista och första dagen', '/inryck', 'packa lumpen checklista gmu inryckning'],
  ['Integritet', 'Vad som sparas, och hur du raderar det', '/installningar', 'säkerhet radera om appen data'],
];
/** Å, ä and ö are letters of their own, but people in a hurry write a and o. */
const fold = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const NAMES: Record<System, string> = { mgrs: 'MGRS', wgs84: 'WGS 84', sweref99: 'SWEREF 99 TM' };

/** Finds facts and pages, and answers directly when the text is itself a coordinate, a bearing, Morse or a letter. */
export function search(text: string): Hit[] {
  const raw = text.trim();
  if (!raw) return [];
  const q = fold(raw);
  const hits: Hit[] = [];

  for (const system of ['mgrs', 'wgs84', 'sweref99'] as const) {
    const r = read(system, raw);
    if (!r.ok) continue;
    for (const to of ['mgrs', 'wgs84', 'sweref99'] as const) {
      const value = to !== system && write(to, r.value);
      if (value) hits.push({ id: `k-${to}`, title: value, text: NAMES[to], href: `/verktyg/koordinater?text=${encodeURIComponent(raw)}&system=${system}`, mark: null });
    }
    return hits;
  }
  if (looksLikeMorse(raw) && !/^\d/.test(raw)) {
    const decoded = decodeMorse(raw);
    return decoded && !decoded.includes('\uFFFD') ? [{ id: 'morse', title: decoded, text: 'Morse till text', href: '/verktyg/morse', mark: { morse: raw.split(/\s+/)[0]! } }] : [];
  }
  if ([...raw].length === 1) {
    const key = raw.toUpperCase();
    for (const a of [ALPHABETS.sv, ALPHABETS.nato])
      if (a.words[key]) hits.push({ id: a.id, title: a.words[key], text: a.id === 'sv' ? 'Svenska alfabetet' : 'Natos alfabet', href: `/lar/${a.id}`, mark: { glyph: key } });
    if (MORSE[key]) hits.push({ id: 'm', title: key, text: 'Morse', href: '/lar/morse', mark: { morse: MORSE[key] } });
    if (hits.length) return hits;
  }
  if (/^\d+([.,]\d+)?\s*(°|grader|streck)?$/.test(q)) {
    const unit = q.includes('streck') ? 'mil6400' : 'deg';
    const n = q.replace(/[^\d.,]/g, '');
    if (parseBearing(n, unit) !== null) hits.push({ id: 'b', title: `Bäring ${n.replace('.', ',')}${unit === 'deg' ? '°' : ' streck'}`, text: 'Öppna i kompassen', href: `/verktyg/kompass?text=${n}&unit=${unit}`, mark: null });
  }

  const rank = (title: string) => (title === q ? 0 : title.startsWith(q) ? 1 : 2);
  const add = (hit: Hit, words: string) => {
    const w = fold(`${hit.title} ${words}`);
    const at = w.split(/[\s,()]+/).findIndex((x) => x.startsWith(q));
    if (at >= 0 || (q.length > 2 && w.includes(q))) found.push({ hit, order: rank(fold(hit.title)) + (at >= 0 ? 0 : 1) });
  };
  const found: { hit: Hit; order: number }[] = [];
  for (const r of RANKS) add({ id: r.id, title: r.name, text: r.navy && fold(r.navy).includes(q) && !fold(r.name).includes(q) ? `${r.navy} i flottan` : `${r.short}, ${r.code}`, href: `/grad?id=${r.id}`, mark: { rank: r.id } }, `${r.short} ${r.navy ?? ''} ${r.code}`);
  for (const a of [ALPHABETS.sv, ALPHABETS.nato])
    for (const [k, word] of Object.entries(a.words))
      add({ id: `${a.id}${k}`, title: word, text: `${k} i ${a.id === 'sv' ? 'svenska alfabetet' : 'Natos alfabet'}`, href: `/lar/${a.id}`, mark: { glyph: k } }, '');
  for (const g of Object.values(GOALS)) add({ id: g.id, title: g.name, text: `Mål: ${g.about.toLowerCase()}`, href: '/mal', mark: null }, 'krav uttagning');
  if (q.length > 2) for (const r of ROLES) add({ id: `u-${r.code}`, title: r.name, text: ['Utbildning', branchesOf(r), lengthOf(r)].filter(Boolean).join(', '), href: `/utbildning?kod=${r.code}`, mark: null }, r.code);
  for (const p of ALL) add({ id: `p-${p.id}`, title: p.name, text: `Träningsprogram, ${p.from}`, href: `/program/${p.id}`, mark: null }, `${p.from} ${p.source.title} träning program`);
  for (const t of Object.values(TESTS)) add({ id: `t-${t.id}`, title: t.name, text: 'Test, skriv in ditt resultat', href: `/resultat?test=${t.id}`, mark: null }, 'test');
  for (const t of TOPICS) if (!['sv', 'nato', 'morse', 'grader', 'logik'].includes(t.id)) add({ id: `amne-${t.id}`, title: t.title, text: t.text, href: t.href, mark: null }, t.words);
  for (const h of HAND_SIGNS) add({ id: `h-${h.id}`, title: h.name, text: 'Handtecken', href: `/tecken?id=${h.id}`, mark: { hand: h.id } }, 'handtecken');
  for (const x of RULES) add({ id: `r-${x.id}`, title: x.name, text: x.use, href: `/lar/regel/${x.id}`, mark: null }, `minnesregel ${x.items.map((i) => i[1]).join(' ')}`);
  for (const d of DRILLS) add({ id: `d-${d.id}`, title: d.title, text: `Öva: ${d.text}`, href: `/lage?id=${d.id}`, mark: null }, 'situation öva');
  for (const f of FORMS) add({ id: `f-${f.id}`, title: f.name, text: f.text, href: `/verktyg/skriv/${f.id}`, mark: null }, `rapport skriv fyll i ${f.rule ?? ''}`);
  for (const l of CHECKLISTS) add({ id: `l-${l.id}`, title: l.name, text: l.text, href: `/verktyg/lista/${l.id}`, mark: null }, 'lista checklista');
  for (const [p, m] of PHRASES) add({ id: `u-${p}`, title: p[0] + p.slice(1).toLowerCase(), text: m, href: '/lar/uttryck', mark: null }, 'radio');
  for (const a of ALARMS) add({ id: `a-${a.id}`, title: a.name, text: a.rhythm, href: '/lar/larm', mark: null }, 'larm signal');
  for (const u of UNITS) add({ id: `n-${u.id}`, title: u.name, text: `${people(u.people)} personer`, href: '/lar/forband', mark: null }, 'förband truppstorlek');
  for (const b of BRANCHES) add({ id: `b-${b.id}`, title: b.name, text: 'Förbandstecken', href: '/lar/taktiska', mark: { symbol: b.id } }, 'taktiskt tecken');
  for (const m of MAP_SIGNS) add({ id: `m-${m.id}`, title: m.name, text: 'Karttecken', href: '/lar/taktiska', mark: { map: m.id } }, 'taktiskt tecken karta');
  for (const x of [...ATTENTION, ...SCALES.flatMap((y) => y.levels)]) add({ id: `g-${x.name}`, title: x.name, text: x.text, href: ATTENTION.includes(x) ? '/lar/amne/lystring' : '/lar/amne/beredskap', mark: null }, '');
  for (const p of PARTS) add({ id: `i-${p.id}`, title: p.name, text: `I-provet. ${p.tests}`, href: `/prov?del=${p.id}`, mark: null }, 'i-prov iprov öva');
  for (const [title, sub, href, words] of PAGES) add({ id: href + title, title, text: sub, href, mark: null }, words);
  hits.push(...found.sort((a, b) => a.order - b.order).map((f) => f.hit));
  if (!hits.length && raw.length > 1 && encodeMorse(raw).code)
    hits.push({ id: 'stava', title: `Bokstavera ${raw}`, text: 'Öppna i Bokstavera', href: `/verktyg/bokstavera?text=${encodeURIComponent(raw)}`, mark: null });
  return hits.slice(0, 30);
}
