export type AlphabetId = 'sv' | 'nato';
export type Source = { title: string; where: string; date: string; url: string };
export type Alphabet = { id: AlphabetId; name: string; words: Record<string, string>; source: Source };

const byFirstLetter = (words: string) =>
  Object.fromEntries(words.split(' ').map((w) => [w[0]!.toUpperCase(), w]));

export const ALPHABETS: Record<AlphabetId, Alphabet> = {
  sv: {
    id: 'sv',
    name: 'Svenska',
    words: {
      ...byFirstLetter(
        'Adam Bertil Cesar David Erik Filip Gustav Helge Ivar Johan Kalle Ludvig Martin Niklas Olof Petter Qvintus Rudolf Sigurd Tore Urban Viktor Wilhelm Xerxes Yngve Zäta Åke Ärlig Östen',
      ),
      ...Object.fromEntries('Nolla Ett Tvåa Trea Fyra Femma Sexa Sju Åtta Nia'.split(' ').map((w, i) => [String(i), w])),
    },
    source: {
      title: 'Försvarsmakten, Handbok Samband telefonering (H SB TFN 2021)',
      where: 'Bilaga 2, sida 80',
      date: '1 november 2021',
      url: 'https://www.forsvarsmakten.se/globalassets/02-om-forsvarsmakten/myndighetsinformation/dokument/handbocker/h-sb-tfn-2021.pdf',
    },
  },
  nato: {
    id: 'nato',
    name: 'Nato',
    words: byFirstLetter(
      'Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu',
    ),
    source: {
      title: 'Nato, The NATO phonetic alphabet',
      where: 'Webbsida',
      date: 'Läst 22 december 2026',
      url: 'https://www.nato.int/cps/en/natohq/declassified_136216.htm',
    },
  },
};

export type Spelled = { character: string; word: string | null };

/** Spells out a text. Characters the alphabet has no word for get `word: null`; spaces are dropped. */
export function spell(text: string, id: AlphabetId): Spelled[] {
  return [...text.normalize('NFC').toUpperCase()]
    .filter((c) => c.trim() !== '')
    .map((character) => ({ character, word: ALPHABETS[id].words[character] ?? null }));
}
