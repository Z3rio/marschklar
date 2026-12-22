import type { Source } from '../signal/alphabets.ts';

const FM = 'https://www.forsvarsmakten.se/siteassets/2-om-forsvarsmakten/dokument/';
const BOOKS = {
  soldf: ['Soldaten i fält, SoldF', '2001', `${FM}publikationer/soldf.pdf`],
  svsold: ['Svensk soldat och sjöman', '2023', `${FM}publikationer/sv-sold-2023.pdf`],
  tfn: ['Handbok Samband telefonering, H SB TFN', '2021', `${FM}handbocker/h-sb-tfn-2021.pdf`],
  stab: ['Handbok Stabstjänst grunder', '2016, ändrad 2022', `${FM}handbocker/h-stabstj-g-2016.pdf`],
  hv1: ['Handbok Hemvärnspluton Grupp, häfte 1', '2016', `${FM}handbocker/h-hvplut-grp-1-2016.pdf`],
  hv3: ['Handbok Hemvärnspluton Grupp, häfte 3', '2016', `${FM}handbocker/h-hvplut-grp-3-2016.pdf`],
} as const;
export type Book = keyof typeof BOOKS;

/** A page reference to one of the handbooks that Försvarsmakten has published openly. */
export const from = (book: Book, where: string): Source => ({ title: BOOKS[book][0], date: BOOKS[book][1], url: BOOKS[book][2], where });

export const SIZES_SOURCE: Source = {
  title: 'Försvarsmakten, Möte med multidomänoperationer i fokus',
  where: 'Faktaruta om förbandsstorlekar, från Arméstaben',
  date: 'Läst i december 2026',
  url: 'https://www.forsvarsmakten.se/aktuellt/nyheter/mote-med-multidomana-operationer-i-fokus/',
};
export const AUDIT_SOURCE: Source = {
  title: 'Riksrevisionen, Att bygga nationell försvarsförmåga',
  where: 'Ordförklaringar om förband',
  date: 'Läst i december 2026',
  url: 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/riksrevisionens-granskningsrapport/att-bygga-nationell-forsvarsformaga-statens_h9b523/html/',
};
