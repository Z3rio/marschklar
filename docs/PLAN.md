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
2. **Ranks, quizzes and search.**
3. **Training.** Self-test, role requirements and programmes: general mönstring and jägarsoldat, then amfibie and röjdykare.
4. **I-prov practice and hand signals.**

## Before going public

- [ ] Rules for showing rank insignia
- [ ] Is the name free: Google Play, trademarks, domains?
- [ ] Current requirements for conscripts. Försvarsmakten's
      [kravprofiler.pdf](https://www.forsvarsmakten.se/globalassets/03-varnplikt-och-karriar/kravprofiler.pdf) covers officer
      training. The conscript figures found so far are from 2021.
- [ ] Read the criticism of earlier apps on r/sverigesforsvarsmakt and check it off
- [ ] The final app identifier, which cannot change after release (now `com.z3rio.marschklar`)
- [ ] Search the Git history for anything that should not be public

## Sources

| Used for | Source |
|---|---|
| Swedish alphabet and digits | Försvarsmakten, H SB TFN 2021, annex 2, page 80 |
| NATO alphabet | nato.int, The NATO phonetic alphabet |
| Morse | ITU-R M.1677-1 (2009). Å, Ä and Ö are Swedish additions |
| Coordinates | Verified against PROJ and NGA GEOTRANS, see `scripts/make-geo-fixtures.py` |
