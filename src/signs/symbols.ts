import { from } from '../facts/sources.ts';
import type { Source } from '../signal/alphabets.ts';

/** Unit symbols: a frame for whose it is, a sign inside for what it does and marks above for how large it is. */
export const SIDES = [
  { id: 'egen', name: 'Eget', shape: 'Blå rektangel' },
  { id: 'fiende', name: 'Fientligt', shape: 'Röd romb' },
  { id: 'neutral', name: 'Neutralt', shape: 'Grön kvadrat' },
  { id: 'okand', name: 'Okänt', shape: 'Gul klöver' },
] as const;
export const BRANCHES = [
  { id: 'infanteri', name: 'Infanteri', shape: 'Ett kryss' },
  { id: 'pansar', name: 'Pansar', shape: 'En avlång ring, som ett band' },
  { id: 'mek', name: 'Mekaniserat infanteri', shape: 'Krysset och ringen tillsammans' },
  { id: 'spaning', name: 'Spaning', shape: 'Ett snedstreck' },
  { id: 'artilleri', name: 'Artilleri', shape: 'En fylld punkt, som en kula' },
  { id: 'ingenjor', name: 'Ingenjör', shape: 'Som en bro på tre ben' },
  { id: 'samband', name: 'Samband', shape: 'En blixt' },
  { id: 'sjukvard', name: 'Sjukvård', shape: 'Ett kors ut till kanterna' },
] as const;
export type Side = (typeof SIDES)[number]['id'];
export type Branch = (typeof BRANCHES)[number]['id'];
export type Symbol = { side: Side; branch: Branch; mark: string | null };

/** Signs for the map and the field sketch, redrawn from their description. Drawn on 100 by 60. */
export type MapSign = { id: string; name: string; d: string; fill?: string; dash?: string; text?: string };
const x = (cx: number, cy: number, r = 5) => `M${cx - r} ${cy - r}L${cx + r} ${cy + r}M${cx - r} ${cy + r}L${cx + r} ${cy - r}`;
const river = 'M40 6C54 18 30 40 44 54M54 6C68 18 44 40 58 54';
export const MAP_SIGNS: MapSign[] = [
  { id: 'eldomrade', name: 'Eldområde', d: 'M8 30A5 5 0 1 0 18 30A5 5 0 1 0 8 30M18 30H40M34 24L40 30L34 36M80 8L88 6L90 14M80 52L88 54L90 46', dash: 'M42 28L86 8M42 32L86 52' },
  { id: 'skjutriktning', name: 'Skjutriktning', d: 'M20 30A5 5 0 1 0 30 30A5 5 0 1 0 20 30M30 30H76M68 22L76 30L68 38' },
  { id: 'mallage', name: 'Målläge', d: x(50, 30, 14) },
  { id: 'fasteld', name: 'Fast eldläge', d: `M32 30A18 18 0 1 0 68 30A18 18 0 1 0 32 30${x(50, 30, 12.7)}` },
  { id: 'rok', name: 'Rökbelagt område', d: 'M18 30A32 20 0 1 0 82 30A32 20 0 1 0 18 30', text: 'RÖK' },
  { id: 'oppet', name: 'Stridsvärn, öppet', d: 'M20 38L32 24H68L80 38' },
  { id: 'tackt', name: 'Stridsvärn, täckt', d: 'M18 34L30 20H70L82 34M28 42L36 31H64L72 42' },
  { id: 'skyddsrum', name: 'Skyddsrum', d: '', fill: 'M22 16H78V44H22Z' },
  { id: 'stallning', name: 'Stridsställning', d: 'M20 40Q50 18 80 40M50 29V14' },
  { id: 'storm', name: 'Stormhinder', d: `M10 30H90${[20, 35, 50, 65, 80].map((p) => x(p, 30, 6)).join('')}` },
  { id: 'pansarhinder', name: 'Pansarhinder', d: 'M6 42H16L27 18L38 42H45L56 18L67 42H74L85 18L96 42' },
  { id: 'bat', name: 'Båthinder', d: 'M10 44H90V20L78 44V20L66 44V20L54 44V20L42 44V20L30 44V20L10 44' },
  { id: 'flyg', name: 'Flygplanshinder', d: `M14 30H86${x(14, 30, 6)}${x(86, 30, 6)}` },
  { id: 'blockforb', name: 'Blockering förberedd', d: 'M8 30H92M24 46L38 14L50 38L62 14L76 46' },
  { id: 'blockutf', name: 'Blockering utförd', d: 'M8 30H92M20 14L36 46L50 16L64 46L80 14M20 46L36 14L50 44L64 14L80 46' },
  { id: 'forstorforb', name: 'Förstöring förberedd', d: `M8 30H92M70 18L84 30L70 42${x(40, 30, 13)}` },
  { id: 'forstorutf', name: 'Förstöring utförd', d: `M8 30H92M32 30A18 18 0 1 0 68 30A18 18 0 1 0 32 30${x(50, 30, 12.7)}` },
  { id: 'enkelriktad', name: 'Väg, enkelriktad', d: 'M10 30H90M46 14L68 30L46 46' },
  { id: 'terrangvag', name: 'Terrängfordonsväg', d: 'M12 40H88M31 28A5 5 0 1 0 41 28A5 5 0 1 0 31 28M45 28A5 5 0 1 0 55 28A5 5 0 1 0 45 28M59 28A5 5 0 1 0 69 28A5 5 0 1 0 59 28' },
  { id: 'stridsvag', name: 'Stridsfordonsväg', d: 'M12 42H88M40 18H60A7 7 0 0 1 60 32H40A7 7 0 0 1 40 18' },
  { id: 'spang', name: 'Spång', d: river, dash: 'M10 30H90' },
  { id: 'vad', name: 'Vadställe för stridsvagn', d: `${river}M8 30H92` },
];
export const MAPS = Object.fromEntries(MAP_SIGNS.map((m) => [m.id, m]));

export const SYMBOL_SOURCES: Source[] = [
  { title: 'NATO Joint Military Symbology', where: 'Wikipedia, om standarden APP-6. Ramar, färger och förbandstyper', date: 'Läst i december 2026', url: 'https://en.wikipedia.org/wiki/NATO_Joint_Military_Symbology' },
  from('soldf', 'Sidorna 456–458, karttecken och storlekar'),
];
