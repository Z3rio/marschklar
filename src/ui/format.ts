const pad = (n: number) => String(n).padStart(2, '0');

/** 3:12, or 1:03:12 from an hour and up. */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
}
export const sv = (n: number, decimals = 0) =>
  n.toFixed(decimals).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
const MONTHS = 'januari februari mars april maj juni juli augusti september oktober november december'.split(' ');
const DAYS = 'Söndag Måndag Tisdag Onsdag Torsdag Fredag Lördag'.split(' ');
export const longDate = (d: Date) => `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
export const shortDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m! - 1]!.slice(0, 3)} ${y}`;
};
export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
