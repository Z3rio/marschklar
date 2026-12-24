"""Builds src/roles/data.ts from two files of public facts.

1. Pliktverket's register of trainings (Pliktguiden, Utbildningsregistret), saved as JSON with `cards` and `details`.
2. Försvarsmakten's role guide as archived by the Internet Archive, saved as a JSON list.

Only facts are taken: names, places, units, lengths, seats, dates and Försvarsmakten's four ratings. No descriptions.
Usage: python -I scripts/make-roles.py register.json fm.json 2026-12-24
"""
import json, re, sys

register, fm_path, read = sys.argv[1:4]
reg = json.load(open(register, encoding='utf-8'))
fm = json.load(open(fm_path, encoding='utf-8'))
norm = lambda s: re.sub(r'[^a-zåäö0-9]', '', re.sub(r'\(.*?\)', '', s).lower())
clean = lambda s: re.sub(r'\s+', ' ', re.sub(r' ?\((Chemical|motorcykel).*?\)', '', s)).strip()

# Where the two authorities spell a role differently: Försvarsmakten's slug, and how the register's name begins.
ALIAS = {
    'flygbasjagare': ['flygbasjägarsoldat'], 'dim-soldat': ['cbrnsoldat'], 'luftvarnssoldat-robotradar': ['luftvärnssoldat', 'luftvärnsoldat'],
    'sjukvardare-armen': ['sjukvårdssoldat'], 'stridsvagnsskyttladdare': ['stridsvagnskyttladdare'], 'vagnchef-stridsvagn': ['stridsvagnschef', 'stridsfordonschef'],
    'sambandssoldat-armen': ['sambandssoldat'], 'telekrigssoldat': ['telekrigsoldat'], 'ingenjorsoldat': ['ingenjörsoldat'], 'ingenjorsoldat-dykare': ['ingenjörsoldatdykare'],
    'signalspaningsoperator': ['signalspaningoperatör'], 'sjoovervakningsoperator': ['sjöövervakningoperatör'], 'kock-ubat': ['kockubåt'], 'ubatsmatros': ['stridsfartygsmotormanubåt'],
    'beriden-hogvakt': ['skyttesoldatberidenhögvakt'], 'pionjarplutonchef': ['pionjärplutonbefäl'], 'signalmatros': ['signalmatros'], 'sonaroperator': ['sonaroperatör'],
    'mekaniker-mekanik': ['mekaniker'], 'forare': ['fordonsförare'], 'bandvagnsforare2': ['bandvagnsförare'], 'systemtekniker-logistik': ['systemtekniker'],
}
ALIAS.pop('ubatsmatros')
recent = {}
for y in fm:
    if y['snapshot'] < '20250101' or y['gu'] != 'Ja' or len(y.get('ratings') or {}) != 4: continue
    if y['slug'] not in recent or recent[y['slug']]['snapshot'] < y['snapshot']: recent[y['slug']] = y
stems = []
for slug, y in recent.items():
    for stem in ALIAS.get(slug, [norm(y['name'])]):
        if len(stem) >= 8: stems.append((stem, slug))
stems.sort(key=lambda x: -len(x[0]))

guide, index, rows = [], {}, []
def guide_of(name):
    n = norm(name)
    boss = re.search('befäl|chef', n)
    for stem, slug in stems:
        # A page about the soldier says nothing about the one who leads the group.
        if n.startswith(stem) and (not boss or re.search('befäl|chef', stem)):
            if slug not in index:
                y = recent[slug]; r = y['ratings']; text = y['behorighetskrav'] + y['sarskilda_krav']
                flags = ('k' if 'B-körkort' in text else '') + ('p' if 'pälsdjursallergi' in text else '')
                index[slug] = len(guide)
                name = clean(y['name']); guide.append([slug, name[0].upper() + name[1:], f"{y['snapshot'][:4]}-{y['snapshot'][4:6]}-{y['snapshot'][6:]}", y['url'].replace('http://', 'https://'), [r['Fysisk'], r['Teknisk'], r['Teoretisk'], r['Mentalt']], flags])
            return index[slug]
    return -1

LETTER = {'Armén': 'A', 'Marinen': 'M', 'Flygvapnet': 'F', 'Räddningstjänst': 'R'}
uniq = lambda xs: list(dict.fromkeys(x.strip() for x in xs if x and x.strip()))
for c in sorted(reg['cards'], key=lambda c: (clean(c['name']).lower(), c['code'])):
    d = reg['details'].get(c['code'], {})
    inst = d.get('groupedInstances') or []
    months = sorted({i['durationMonths'] for i in inst if i.get('durationMonths')})
    starts = sorted(i['startDate'] for i in inst if i.get('startDate'))
    rows.append([
        c['code'], clean(c['name']), ''.join(LETTER[b] for b in c['branches']), uniq(c['locations']), uniq(c['trainingProviders']),
        [months[0], months[-1]] if months else [], c.get('totalSeats') or 0, starts[0] if starts else (c.get('nextStartDate') or ''), 1 if c['hasExtendedScreening'] else 0, guide_of(c['name']),
    ])

out = [
    '// Made by scripts/make-roles.py. Do not edit by hand.',
    f"export const READ = '{read}';",
    '/** code, name, branches (A armén, M marinen, F flygvapnet, R räddningstjänst), places, units, months from and to, seats, first start, utökad mönstring, index in GUIDE. */',
    'export const ROWS: [string, string, string, string[], string[], number[], number, string, 0 | 1, number][] = [',
    *['  ' + json.dumps(r, ensure_ascii=False, separators=(',', ':')) + ',' for r in rows],
    '];',
    '/** slug, name at Försvarsmakten, day of the archived copy, its address, ratings (physical, technical, theoretical, mental), k for driving licence and p for no fur allergy. */',
    'export const GUIDE: [string, string, string, string, [number, number, number, number], string][] = [',
    *['  ' + json.dumps(g, ensure_ascii=False, separators=(',', ':')) + ',' for g in guide],
    '];',
]
open('src/roles/data.ts', 'w', encoding='utf-8', newline='\n').write('\n'.join(out) + '\n')
by = {}
for r in rows:
    if r[9] >= 0: by.setdefault(guide[r[9]][1], []).append(r[1])
for k, v in by.items(): print(k, '<-', '; '.join(v))
print(len(rows), 'roles,', len(guide), 'guide pages,', sum(1 for r in rows if r[9] >= 0), 'matched')
