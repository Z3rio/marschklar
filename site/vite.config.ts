import { readFileSync } from 'node:fs';
import { DRILLS } from '../src/drills/drills.ts';
import { RANKS } from '../src/ranks/ranks.ts';
import { HAND_SIGNS } from '../src/signs/hand.ts';
import { ALL, forGoal } from '../src/train/programmes.ts';
import { GOALS } from '../src/train/tests.ts';

/** The goals and every number on the page are taken from the app when the page is built, so they cannot fall behind. */
const goals = Object.values(GOALS)
  .map(
    (g, i) => `
        <div class="goal">
          <input type="radio" name="goal" id="goal-${g.id}"${i === 0 ? ' checked' : ''} />
          <label for="goal-${g.id}">${g.name}</label>
          <div class="goal-text">
            <p>${g.about}.</p>
            <ul>${forGoal(g.id)
              .slice(0, 4)
              .map((p) => `<li><span>${p.name}</span> <small>${p.weeks ? `${p.weeks} veckor` : p.perWeek === 'när du vill' ? p.perWeek : `${p.perWeek} i veckan`}</small></li>`)
              .join('')}</ul>
          </div>
          <img src="/img/mal-${g.id}.webp" width="1170" height="780" alt="" ${i === 0 ? '' : 'loading="lazy"'} />
        </div>`,
  )
  .join('');
const WORDS = ['noll', 'en', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio', 'tio', 'elva', 'tolv', 'tretton', 'fjorton', 'femton'];
const values: Record<string, string> = {
  goals,
  programmes: WORDS[ALL.length] ?? String(ALL.length),
  drills: WORDS[DRILLS.length] ?? String(DRILLS.length),
  signs: String(HAND_SIGNS.length),
  ranks: String(RANKS.length),
  logo: readFileSync(new URL('../assets/logo/horisontell.svg', import.meta.url), 'utf8').replace('<svg ', '<svg aria-hidden="true" '),
  symbol: readFileSync(new URL('../assets/logo/staplad.svg', import.meta.url), 'utf8').replace('<svg ', '<svg aria-hidden="true" '),
};

export default {
  plugins: [
    {
      name: 'facts-from-the-app',
      transformIndexHtml: {
        order: 'pre' as const,
        handler: (html: string) =>
          html.replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
            if (!(key in values)) throw new Error(`Nothing called ${key} for the page`);
            return values[key]!;
          }),
      },
    },
  ],
  server: { fs: { allow: ['..'] } },
  build: { assetsInlineLimit: 0 },
};
