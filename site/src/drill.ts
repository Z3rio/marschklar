import { DRILLS, mixed, type Choice } from '../../src/drills/drills.ts';

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
};

/** One of the app's situations, played through on the page. */
export function drill(root: HTMLElement) {
  const d = DRILLS.find((x) => x.id === root.dataset.drill)!;
  let step = 0;
  let right = 0;

  function show(focus = true) {
    const s = d.steps[step]!;
    const count = el('p', `${step + 1} av ${d.steps.length}`, 'count');
    const scene = el('div', '', 'scene');
    for (const line of s.lines) {
      const p = el('p');
      if (line.who) p.append(el('b', `${line.who}: `));
      p.append(line.text);
      scene.append(p);
    }
    const ask = el('h3', s.ask);
    ask.tabIndex = -1;
    const list = el('div', '', 'answers');
    const after = el('div', '', 'after');
    after.setAttribute('aria-live', 'polite');
    const options = mixed(s.options, step + 4);
    const buttons = options.map((o) => {
      const b = el('button', o.text);
      b.type = 'button';
      b.addEventListener('click', () => answer(o));
      return b;
    });
    list.append(...buttons);
    root.replaceChildren(count, scene, ask, list, after);
    if (focus) ask.focus({ preventScroll: true });

    function answer(chosen: Choice) {
      if (chosen.right) right++;
      buttons.forEach((b, i) => {
        const o = options[i]!;
        b.disabled = true;
        b.classList.add(o.right ? 'right' : o === chosen ? 'wrong' : 'rest');
      });
      const best = s.options.find((o) => o.right)!;
      if (!chosen.right) after.append(el('p', chosen.why));
      const why = el('p');
      why.append(el('b', chosen.right ? 'Rätt. ' : 'Bättre: '), chosen.right ? best.why : `${best.text}. ${best.why}`);
      const next = el('button', step + 1 < d.steps.length ? 'Vidare' : 'Avsluta', 'button');
      next.type = 'button';
      next.addEventListener('click', () => {
        step++;
        if (step < d.steps.length) show();
        else end();
      });
      after.append(why, next);
      next.focus({ preventScroll: true });
    }
  }
  function end() {
    const title = el('h3', `${right} av ${d.steps.length} rätt`);
    title.tabIndex = -1;
    const again = el('button', 'Börja om', 'button');
    again.type = 'button';
    again.addEventListener('click', () => {
      step = right = 0;
      show();
    });
    root.replaceChildren(title, el('p', d.end), el('p', `Källa: ${d.source.title}. ${d.source.where}. ${d.source.date}.`, 'source'), again);
    title.focus({ preventScroll: true });
  }
  show(false);
}
