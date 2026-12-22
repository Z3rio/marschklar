import { read, write, type System } from '../../src/geo/coordinates.ts';

const EXAMPLE: Record<System, string> = { mgrs: '34V CL 33035 80767', wgs84: '59.3326, 18.0649', sweref99: 'N 6581101, E 674345' };
const km = (m: number) => `${(m / 1000).toLocaleString('sv-SE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} km`;

/** The app's converter. Nothing that is typed leaves the page. */
export function converter(root: HTMLElement) {
  const input = root.querySelector('input[type=text]') as HTMLInputElement;
  const error = root.querySelector<HTMLElement>('[data-error]')!;
  const systems = [...root.querySelectorAll<HTMLInputElement>('input[type=radio]')];
  const svg = root.querySelector('svg')!;
  const out = (key: string) => root.querySelector<HTMLElement>(`[data-out=${key}]`)!;
  let system: System = 'mgrs';

  const lines = Array.from({ length: 11 }, (_, i) => `<path class="${i % 5 ? 'thin' : 'thick'}" d="M${i * 10} 0V100M0 ${i * 10}H100"/>`).join('');
  function update() {
    const r = read(system, input.value);
    input.setAttribute('aria-invalid', String(!r.ok));
    error.textContent = r.ok ? '' : r.error;
    root.classList.toggle('stale', !r.ok);
    if (!r.ok) return;
    for (const s of ['mgrs', 'wgs84', 'sweref99'] as const) out(s).textContent = write(s, r.value) ?? 'Finns inte för den här platsen';
    const m = r.value.mgrs;
    out('square').textContent = m?.square ?? '';
    out('away').textContent = m && m.cell < 100000 ? `${km(m.east)} österut, ${km(m.north)} norrut i rutan` : '';
    const x = m ? (m.east + m.cell / 2) / 1000 : 0;
    const y = m ? 100 - (m.north + m.cell / 2) / 1000 : 0;
    svg.innerHTML = lines + (m && m.cell < 100000 ? `<path class="way" d="M${x} 100V${y}H0"/><circle cx="${x}" cy="${y}" r="2.2"/>` : '');
  }
  systems.forEach((s) =>
    s.addEventListener('change', () => {
      // Keep the place when changing system, as long as there is one.
      const r = read(system, input.value);
      system = s.value as System;
      input.value = (r.ok && write(system, r.value)) || EXAMPLE[system];
      update();
    }),
  );
  input.addEventListener('input', update);
  input.value = EXAMPLE.mgrs;
  systems[0]!.checked = true;
  update();
}
