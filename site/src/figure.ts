import { bend, ends, HANDS, handTurn, moves, poseAt, REST, SHOULDER, type Arm, type Pose } from '../../src/signs/hand.ts';
import { CLOTH, FINGERS } from '../../src/signs/shapes.ts';

/** The app's figure as SVG text. Colours come from the page's CSS. */
function limb(arm: Arm, side: 1 | -1, active: boolean): string {
  const { elbow, hand } = bend(arm);
  const d = `M${SHOULDER.x * side} ${SHOULDER.y}L${elbow.x * side} ${elbow.y}L${hand.x * side} ${hand.y}`;
  const shape = FINGERS[arm.hand];
  const lines = shape.lines ? `<path class="fingers" d="${shape.lines}"/>` : '';
  const edge = active ? `<path class="gap" d="${shape.fill}" stroke-width="5"/>${shape.lines ? `<path class="gap line" d="${shape.lines}" stroke-width="8"/>` : ''}` : '';
  return `${active ? `<path class="gap line" d="${d}" stroke-width="24"/>` : ''}<path class="arm" d="${d}"/>
    <g class="${active ? 'hand' : 'hand idle'}" transform="translate(${hand.x * side} ${hand.y}) scale(${side} 1) rotate(${handTurn(arm)}) scale(1.28)">
    ${edge}${arm.hand === 'cloth' ? `<path d="${CLOTH}" opacity=".75"/>` : ''}<path d="${shape.fill}"/>${lines}</g>`;
}
const BODY = `<path class="body" d="M-13 60H13V69C22 71 36 69 39 82L31 118L32 192H-32L-31 118L-39 82C-36 69 -22 71 -13 69Z"/>
  <path class="face" d="M-15 38H15V52C15 63 7 69 0 69C-7 69 -15 63 -15 52Z"/>
  <path class="body" d="M-23 43C-25 18 -13 11 0 11C13 11 25 18 23 43C24 46 23 47 21 47C8 42 -8 42 -21 47C-23 47 -24 46 -23 43Z"/>`;
const draw = (p: Pose) =>
  (p.b ? '' : limb(REST, 1, false)) + (p.a ? '' : limb(REST, -1, false)) + BODY + (p.a ? limb(p.a, -1, true) : '') + (p.b ? limb(p.b, 1, true) : '');

export function handSigns(root: HTMLElement) {
  const svg = root.querySelector('svg')!;
  const name = root.querySelector<HTMLElement>('[data-name]')!;
  const how = root.querySelector<HTMLElement>('[data-how]')!;
  const pause = root.querySelector<HTMLButtonElement>('[data-pause]')!;
  const picks = [...root.querySelectorAll<HTMLButtonElement>('[data-sign]')];
  let sign = HANDS[picks[0]!.dataset.sign!]!;
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = false;
  let frame = 0;
  let at = 0;
  let last = 0;

  const tick = (now: number) => {
    at += now - last;
    last = now;
    svg.innerHTML = draw(poseAt(sign, at));
    frame = requestAnimationFrame(tick);
  };
  const update = () => {
    cancelAnimationFrame(frame);
    pause.textContent = playing ? 'Pausa' : 'Spela upp';
    if (!playing) svg.innerHTML = draw(at ? poseAt(sign, at) : ends(sign)[0]);
    if (playing && visible && moves(sign)) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };
  const show = (id: string) => {
    sign = HANDS[id]!;
    at = 0;
    svg.innerHTML = draw(ends(sign)[0]);
    name.textContent = sign.name;
    how.textContent = sign.how;
    picks.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sign === id)));
    update();
  };
  picks.forEach((b) => {
    b.textContent = HANDS[b.dataset.sign!]!.name;
    b.addEventListener('click', () => show(b.dataset.sign!));
  });
  pause.addEventListener('click', () => {
    playing = !playing;
    update();
  });
  new IntersectionObserver(([e]) => {
    visible = e!.isIntersecting;
    update();
  }).observe(svg);
  show(sign.id);
}
