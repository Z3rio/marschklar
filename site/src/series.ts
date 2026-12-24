import { series } from '../../src/iprov/series.ts';
import { shuffle } from '../../src/quiz/logic.ts';

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
};
const pair = (p: readonly [number, number]) => `${p[0]} och ${p[1]}`;

/** A number series made by the app's own code, new every time. */
export function numberSeries(root: HTMLElement) {
  let done = 0;
  function show(focus = true) {
    const item = series(Math.random);
    const count = el('p', 'Talserier, en av I‑provets sex delar', 'count');
    const row = el('div', '', 'row');
    row.setAttribute('role', 'img');
    row.setAttribute('aria-label', `${item.shown.join(', ')}, och två tal som saknas`);
    for (const n of [...item.shown, '?', '?']) row.append(el('span', String(n)));
    const ask = el('h3', 'Vilka två tal kommer sedan?');
    ask.tabIndex = -1;
    const list = el('div', '', 'answers');
    const after = el('div', '', 'after');
    after.setAttribute('aria-live', 'polite');
    const options = shuffle([item.pair, ...item.wrong.slice(0, 3)], Math.random);
    const buttons = options.map((o) => {
      const b = el('button', pair(o));
      b.type = 'button';
      b.addEventListener('click', () => {
        buttons.forEach((x, i) => {
          x.disabled = true;
          x.classList.add(options[i] === item.pair ? 'right' : options[i] === o ? 'wrong' : 'rest');
        });
        const why = el('p');
        why.append(el('b', o === item.pair ? 'Rätt. ' : `Det är ${pair(item.pair)}. `), item.why);
        const next = el('button', 'En till', 'button');
        next.type = 'button';
        next.addEventListener('click', () => show());
        after.append(why, next);
        if (++done === 3) after.append(el('p', 'I appen finns fem delar till: synonymer, antonymer, pappersvikning, tärningar och klippta papper.', 'source'));
        next.focus({ preventScroll: true });
      });
      return b;
    });
    list.append(...buttons);
    root.replaceChildren(count, row, ask, list, after);
    if (focus) ask.focus({ preventScroll: true });
  }
  show(false);
}
