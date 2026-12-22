/** The water exercise, read out by the person on land. Split times in seconds: very good, and required. */
export type Pool = '16' | '12';
type Moment = { title: string; how: string; split: Record<Pool, [good: number, required: number] | null> };
const at = (text: string): [number, number] => {
  const [good, required] = text.split(' ').map((t) => {
    const [m, s] = t.split(':').map(Number);
    return m! * 60 + s!;
  });
  return [good!, required!];
};
const under = 'Bredden under vattnet, upp på kanten, 5 armhävningar, ner och tillbaka under vattnet.';
const over = 'Bredden på ytan, upp på kanten, 5 armhävningar, ner och tillbaka under vattnet.';
const dive = 'Nudda botten varje gång.';
const roll = 'Hela varv på stället.';
const moment = (title: string, how: string, long: string, short?: string): Moment => ({ title, how, split: { 16: at(long), 12: short ? at(short) : null } });

export const MOMENTS: Moment[] = [
  moment('Under, 5 armhävningar, under', under, '0:40 0:45', '0:20 0:30'),
  moment('Över, 5 armhävningar, under', over, '1:20 1:30'),
  moment('5 neddykningar', dive, '2:00 2:25', '1:20 1:50'),
  moment('5 kullerbyttor framåt', roll, '2:20 2:55'),
  moment('5 kullerbyttor bakåt', roll, '2:40 3:25'),
  moment('5 neddykningar', dive, '3:20 4:30', '2:30 3:30'),
  moment('Under, 5 armhävningar, under', under, '4:15 5:35', '2:55 4:10'),
  moment('Över, 5 armhävningar, under', over, '5:00 6:40'),
  moment('Vattentramp 30 sekunder', 'Armarna rakt upp. Tiden räknas bara medan de är uppe.', '5:35 7:30', '4:00 5:35'),
  moment('5 neddykningar', dive, '6:15 8:40'),
  moment('5 kullerbyttor framåt', roll, '6:35 9:20'),
  moment('5 kullerbyttor bakåt', roll, '6:55 9:50'),
  moment('5 neddykningar', dive, '7:35 11:05', '6:00 8:40'),
  moment('Idioten, 3 linjer', 'Till första linjen och tillbaka, till andra och tillbaka, till tredje och tillbaka.', '8:40 12:45', '6:35 9:30'),
];
export const POOLS: Record<Pool, { label: string; size: string; aim: number }> = {
  16: { label: '16 m', size: '16 meter lång och 4 meter djup', aim: 675 },
  12: { label: '12 m', size: '12 meter lång och 3,4 meter djup', aim: 490 },
};
