# Plan

## Decisions

- **For:** people preparing for mönstring or selection first, and people already serving second.
- **Main goal:** useful to its author. A good reception on Reddit is a bonus.
- **Language:** Swedish only in the app. English in code and documentation.
- **Privacy:** no network, accounts, analytics or location, ever. See [PRIVACY.md](PRIVACY.md).
- **Content:** only openly published official sources, with the source shown in the app. Our own wording and drawings.
  Handbooks are cited and linked, not bundled. Nothing about units, and nothing "learned in service".
- **Role requirements:** each number is labelled official requirement, official guidance, or unofficial/older.
  They are never combined into one "ready" score.
- **Training programmes:** careful progression, with a plain statement that no professional has reviewed them.
  Sessions use time and effort, because the app cannot measure distance.
- **I-prov practice:** our own questions with explanations. No copied questions and no predicted score.
- **Hand signals:** generated images made from written descriptions, each checked against the handbook before use.
- **Repository:** private for now, public at launch.

## Milestones

1. **Foundation and tools.** Coordinates, compass, spelling, Morse, privacy check. *Done.*
2. **Ranks, quizzes and search.** *Done.*
3. **Training.** Test results, role requirements and an eight-week programme for mönstring, jägarsoldat, amfibiesoldat and röjdykare. *Done.*
4. **I-prov practice and hand signals.** Number series and figures are done. Vocabulary, spatial reasoning and hand signals remain.

## When the design and most of the app are done

These come last, because they need real screenshots.

- **Web version of some parts,** for people who don't want to install an app. Tools, quizzes and search come first.
  To settle: what a browser may save, since the encrypted storage exists only in the app, and how a page that has to be
  downloaded from a server fits the promise of no network.
- **Landing page.** Says what the app does and shows how to check the privacy promises.
- **README** worth showing, and a GitHub description and topics so that people can find the project.

## Before going public

- [ ] Rules for showing rank insignia
- [ ] One set of photographs taken for the app, if we can get it (see [DESIGN.md](DESIGN.md))
- [ ] Is the name free: Google Play, trademarks, domains?
- [ ] Check every requirement in `src/train/tests.ts` again. No minimum values for conscripts are published, apart from
      the jägar test. The jägarsoldat and amfibiesoldat figures are for employed soldiers, and the app says so.
- [ ] Read the criticism of earlier apps on r/sverigesforsvarsmakt and check it off
- [ ] The final app identifier, which cannot change after release (now `com.z3rio.marschklar`)
- [ ] Search the Git history for anything that should not be public

## Sources

| Used for | Source |
|---|---|
| Swedish alphabet and digits | Försvarsmakten, H SB TFN 2021, annex 2, page 80 |
| NATO alphabet | nato.int, The NATO phonetic alphabet |
| Morse | ITU-R M.1677-1 (2009). Å, Ä and Ö are Swedish additions |
| Ranks and insignia | Försvarsmaktens gradbeteckningar (2024), checked against FFS 2022:4 |
| Test requirements | Listed with each goal in `src/train/tests.ts`, read 22 December 2026 |
| Distance and bearing | Verified against PROJ |
| Coordinates | Verified against PROJ and NGA GEOTRANS, see `scripts/make-geo-fixtures.py` |
