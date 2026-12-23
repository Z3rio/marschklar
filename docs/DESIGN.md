# Design: real places, real people

![Screens](readme/hero.webp)

Marschklar should feel like Sweden early in the morning, not like an app template. Three things carry that:

- **Photographs from Sweden.** Each goal shows what it leads to: a ranger in the forest, a combat boat, divers, a
  special forces soldier in free fall. Mönstring has the country itself, and there the home screen follows the season. Every
  goal follows the light.
  The sun is worked out from the date for the middle of Sweden (`src/scene/daylight.ts`), because the app never knows
  where you are. A phone in dark mode always gets the dark picture.
- **One thing to do today.** The home screen leads with the next session and a button to start it. Below it: the week, what
  to aim for, five questions, one piece of advice and the days that remain. A reason to open the app also on a rest day.
- **A calm voice.** Honest about what a number means and what it does not promise. No cheering, no streaks, no pretending to be
  an officer.
- **Things you can almost touch.** Ranks are drawn as thread on cloth, close up.

Rules that follow:

- **Five tabs of equal width, icon and word,** always in the same place. Search is in the header of every tab.
- **Prints are for mönstring and for exercises.** What cannot be photographed honestly, such as a test, a conversation or a
  lift with the right technique, is a print in three
  inks: spruce `#101d19`, sand `#d0cbb0` and rust `#c4572e`. The subject stands to the right and the words lie in the empty
  part to the left. The band runs from edge to edge and keeps its colours in the light and the dark theme. Never a print
  next to a photograph. `src/ui/Print.tsx` shows them and `scripts/make-prints.py` makes the files.
- **Photographs are for training only.** Tools, quizzes and search stay plain, so they are quick to read.
- **In a workout, the light says what to do.** Hard work is in daylight on the ice, everything else is at dusk. The
  ground the people stand on is the progress line.
- **Spruce is for being tested.** The bicycle, the conversation and the hearing check run on the ground of the prints.
- **Two grounds, snow and dusk,** with one accent: rust, from the evening sky over the lake. It marks a needle, a point
  on a grid and a wrong answer. Colours are in `src/ui/theme.ts`.
- **Type:** Schibsted Grotesk throughout, drawn for a Nordic newsroom.
- **Logo:** a crown over two crossed swords, and the name in its own lettering, in sand on spruce (`#d0cbb0` on `#101d19`).
  It is our own drawing and no real emblem. It is used for the app icon, the start screen and Om appen, not as decoration on
  other screens. The settings always say that the app is not from Försvarsmakten.
- **Avoid:** cards, progress rings and dashboards, camouflage, stencil lettering, and shields.
  Nothing may claim or suggest to be from Försvarsmakten. Real insignia are shown only as facts to learn.

The photographs are cropped and graded by `scripts/make-photos.py`. They came from different photographers, so replacing
them with one set taken for the app would be an improvement. Any new picture needs a licence we can pass on. Pictures of
soldiers must already be published by the armed forces that took them, must not show a recognisable face, and must not read
as an endorsement. Försvarsmakten's own pictures may not be used without permission.
