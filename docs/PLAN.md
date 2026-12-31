# Plan

## Decisions

- **For:** people preparing for mönstring or selection first, and people already serving second.
- **Main goal:** useful to its author. A good reception on Reddit is a bonus.
- **Language:** Swedish only in the app. English in code and documentation.
- **Privacy:** no network, accounts, analytics or location, ever. See [PRIVACY.md](PRIVACY.md).
- **Content:** only openly published official sources, with the source shown in the app. Our own wording and drawings.
  Handbooks are cited and linked, not bundled. Nothing about units, and nothing "learned in service".
- **Role requirements are a floor, not a goal.** They sort people out and say nothing about who gets a place. They are shown on
  a page of their own, with whose they are. What to aim for comes from the selection programmes, and even that promises nothing.
- **Training programmes are the published ones,** never our own. Exercises, repetitions, distances and weights follow the
  document. The wording is ours. Where a document leaves a gap that the app has to fill, the session says so. A document
  that the authority has taken down is marked as archived.
- **The app cannot measure distance,** so a run or march counts up until you say you are done.
- **I-prov practice:** our own questions with explanations. No copied questions and no predicted score.
- **Hand signals:** one drawn figure moved by numbers (`src/signs/hand.ts`), so every sign can be seen in motion. Each is written
  from the handbook's description, not traced from its pictures.
- **Subjects are something you do, not something you read.** Each one has a situation, a question round, a tool or a form.
  Text is the reference underneath.
- **Forms and field lists are never saved,** and the app says not to write real positions, names or units in them.
- **Repository:** public. The app identifier `se.zerio.marschklar` cannot change, because builds are with Apple.

## What is built

1. **Foundation and tools.** Coordinates, compass, spelling, Morse, privacy check. *Done.*
2. **Ranks, quizzes and search.** *Done.*
3. **Training.** Fifteen published programmes, test results, requirements, FM-Atlet, beat, Bogdan and joining up.
   Weights and repetitions are logged set by set, training days are chosen, and progress is shown as curves. *Done.*
4. **Field knowledge.** 37 hand signs, unit symbols and map signs, alarms, radio phrases, memory rules, unit sizes, readiness,
   twelve situations to act through, seven forms to fill in and read out, five checklists, pointing out targets, radio watch
   and combat value. *Done.*
5. **Mönstring.** All six parts of the I-prov of 2025, at your own pace or on time, the bicycle test with the app as the test
   leader, the strength table, sight, colour and hearing, a conversation to practise aloud, the day step by step and a
   packing list. *Done.*

## What comes next

Planned work and bugs are [GitHub issues](https://github.com/Z3rio/marschklar/issues). What has to be done before the app is in the stores has the milestone
[First public release](https://github.com/Z3rio/marschklar/milestone/1). This file keeps the decisions and the sources, not a list of things to do.

## Sources

| Used for | Source |
|---|---|
| Swedish alphabet and digits | Försvarsmakten, H SB TFN 2021, annex 2, page 80 |
| NATO alphabet | nato.int, The NATO phonetic alphabet |
| Morse | ITU-R M.1677-1 (2009). Å, Ä and Ö are Swedish additions |
| Ranks and insignia | Försvarsmaktens gradbeteckningar (2024), checked against FFS 2022:4 |
| Training programmes | Listed with each programme in `src/train/programmes.ts`, and below |
| Bogdan | Vattenövningspass Bogdan, archived 28 May 2024 |
| FM-Atlet | Two independent sites with the same rules, and the badge in the uniform regulations of 2009. No official page found |
| Test requirements | Listed with each goal in `src/train/tests.ts`, read 22 December 2026 |
| Dual-task test | Described in a sentence in Pliktguiden. The marks and questions are ours, and no norm is published |
| I-prov | The six parts are named by Plikt- och prövningsverket at pliktverket.se/gemensam/testa-i-provet. The number of tasks and the time limits are ours, because the authority publishes neither. No score is predicted |
| Trainings (befattningar) | Pliktverket's Utbildningsregistret, read 24 December 2026: 295 trainings with place, unit, length, seats and start. Försvarsmakten's four ratings and extra tests come from archived copies of Befattningsguiden (2025–2026), since the live pages dropped them. The requirement profile per role is not published anywhere, and the app says so. Rebuilt with `scripts/make-roles.py` into `src/roles/data.ts` |
| The day at mönstring | Mönstringshandboken for those born 2008, and Pliktguiden, read 23 December 2026. Listed in `src/monstring/dagen.ts` |
| Bicycle and strength | Träningsråd till dig som ska genomföra tester av fysisk förmåga, 2023, written with the authority. Tables on pages 4, 8 and 9 |
| Sight, colour and hearing | They show how the checks work and measure nothing. Letters are sized for five minutes of arc at three metres. Plates and tones are made in the app |
| The psychologist | The authority names the subjects. The questions are ours |
| Distance and bearing | Verified against PROJ |
| Coordinates | Verified against PROJ and NGA GEOTRANS, see `scripts/make-geo-fixtures.py` |

## Field knowledge: sources and gaps

All handbooks are published openly by Försvarsmakten. The page is shown with every subject, and the list is in `src/facts/sources.ts`.

| Used for | Source |
|---|---|
| Hand signs, map signs, sentry duty, patrol, hygiene, range estimation, attention levels | Soldaten i fält (2001) |
| Law of war, security, national readiness, sirens | Svensk soldat och sjöman (2023) |
| Radio procedure and phrases, radio watch | Handbok Samband telefonering (2021) |
| Staff briefings, handover, staff readiness, combat value | Handbok Stabstjänst grunder (2016, changed 2022) |
| 7S, FORS, PEDARS, METHANE, 9-liner, VISSSTBO, five-point order | Handbok Hemvärnspluton Grupp 1 and 3 (2016) |
| Unit sizes | Försvarsmakten's news page and Riksrevisionen |
| Frames and icons in unit symbols | Wikipedia on NATO APP-6. The current Swedish handbook is not published |

Known gaps, named in the app: much of the field craft is from 2001. Signs made with the weapon are left out. No open Swedish source
was found for naming the four sides of a building. The seconds in the field alarms are our reading of a drawing. GIV AKT, LYSTRING and
LEDIGA are named but hardly described in the book.

## Training programmes: what was found

| Programme | Status |
|---|---|
| Inför grundutbildning (12 weeks), Kom igång (10 weeks), Tre pass i veckan (8 weeks) and Utmanaren (12 weeks), Försvarsmaktens träningsklubb | Service closed, archived data |
| FJS (16 weeks), K 3 | Removed, archived copy |
| SOG (24 weeks) | Live. Its strength appendix is archived only |
| Marsch med packning, from Amf 4 (8 weeks) | Live |
| Löpning, styrka och marsch, from Marinbasen (12 weeks) | Live |
| Röjdykare, two example weeks | Live |
| Träna, three levels, Pliktverket and Försvarsmakten 2010 | Live at utbudet.se |
| Försvarshälsan, A 9 (8 weeks) | Moved, archived copy |
| BRAK, Hemvärnet | Live |

Known gaps in the documents: the Göteborg programme does not say how long its intervals are, the röjdykare weeks give no sets,
the SOG appendix uses "30/15" for planks without explaining it and leaves out a dose for one exercise (Balansböj), and
Karlskrona does not say how often to train.

Utmanaren contradicts itself in places. Where the text of a session and its setup differ (the rests in the alien pyramid and Runt arenan,
the kilometre between the hills, and 10 × 400 m), the app follows the text. Starka armar names three exercises and lists four, so all four are in.
It seldom says whether a number is per side, and one session (Trasan) exists only at the hardest of three levels.

Not found: a programme for kustjägare, flygbasjägare or K 4. All four programmes from the training club are in the app.
