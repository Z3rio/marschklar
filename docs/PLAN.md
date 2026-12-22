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
- **Repository:** private for now, public at launch.

## Milestones

1. **Foundation and tools.** Coordinates, compass, spelling, Morse, privacy check. *Done.*
2. **Ranks, quizzes and search.** *Done.*
3. **Training.** Thirteen published programmes, test results, requirements, FM-Atlet, beat, Bogdan and joining up. *Done.*
4. **Field knowledge.** 37 hand signs, unit symbols and map signs, alarms, radio phrases, memory rules, unit sizes, readiness,
   twelve situations to act through, seven forms to fill in and read out, five checklists, pointing out targets, radio watch
   and combat value. *Done.*
5. **I-prov practice.** Number series and figures are done. Vocabulary and spatial reasoning remain.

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
| Training programmes | Listed with each programme in `src/train/programmes.ts`, and below |
| Bogdan | Vattenövningspass Bogdan, archived 28 May 2024 |
| FM-Atlet | Two independent sites with the same rules, and the badge in the uniform regulations of 2009. No official page found |
| Test requirements | Listed with each goal in `src/train/tests.ts`, read 22 December 2026 |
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
| Inför grundutbildning (12 weeks) and Kom igång (10 weeks), Försvarsmaktens träningsklubb | Service closed, archived data |
| FJS (16 weeks), K 3 | Removed, archived copy |
| SOG (24 weeks) | Live. Its strength appendix is archived only |
| Göteborgs garnison, Amf 4 (8 weeks) | Live |
| Karlskrona garnison (12 weeks) | Live |
| Röjdykare, two example weeks | Live |
| Träna, three levels, Pliktverket and Försvarsmakten 2010 | Live at utbudet.se |
| Försvarshälsan, A 9 (8 weeks) | Moved, archived copy |
| BRAK, Hemvärnet | Live |

Known gaps in the documents: the Göteborg programme does not say how long its intervals are, the röjdykare weeks give no sets,
the SOG appendix uses "30/15" for planks without explaining it and leaves out a dose for one exercise (Balansböj), and
Karlskrona does not say how often to train.

Not found: a programme for kustjägare, flygbasjägare or K 4. Two more programmes from the training club, "3 pass i veckan"
(8 weeks) and "Utmanaren" (12 weeks), exist in the same archive and are not in the app.
