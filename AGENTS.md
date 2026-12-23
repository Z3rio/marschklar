# Working in this repository

- Read `docs/PLAN.md` and `docs/PRIVACY.md` first. The privacy rules are not negotiable.
- Planned work and bugs are GitHub issues, not lists in files (`gh issue list`). Bugs have the label `bug`, features `enhancement`.
  A pull request that finishes one says `Closes #<number>`. Work found along the way becomes a new issue. Issues are public: no
  security holes in detail, and nothing personal.
- Run `npm run check` before calling anything done.
- Expo changes every release. Read the docs for the installed version (`https://docs.expo.dev/versions/v58.0.0/`, add `.md`)
  instead of relying on memory. Add packages with `npx expo install`, then approve them in `scripts/check-privacy.ts`.
- `android/` and `ios/` are generated. Change `app.config.ts` instead.
- Routes live in `src/app/`. Logic lives outside it, without React imports, and has tests in `test/`.
- Text in the app is Swedish. Every fact needs an openly published source, shown in the app.
