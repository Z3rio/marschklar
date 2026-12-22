# Design: real places

![Screens](screens.png)

Marschklar should feel like Sweden early in the morning, not like an app template. Three things carry that:

- **Photographs of real Swedish places.** Each goal has its own country: ice for mönstring, the fells for jägarsoldat,
  the outer archipelago for amfibiesoldat, a forest lake for röjdykare. The home screen follows the season and the light.
  The sun is worked out from the date for the middle of Sweden (`src/scene/daylight.ts`), because the app never knows
  where you are. A phone in dark mode always gets the dark picture.
- **A voice.** The home screen says the one thing that matters most now, in a sentence a person could have said:
  "Två och en halv minut kvar på milen." The exact numbers stand beside it. Sentences are built in `src/train/words.ts`.
  Honest and calm. No cheering, no shouting, no pretending to be an officer.
- **Things you can almost touch.** Ranks are drawn as thread on cloth, close up.

Rules that follow:

- **Photographs are for training only.** Tools, quizzes and search stay plain, so they are quick to read.
- **In a workout, the light says what to do.** Hard work is in daylight on the ice, everything else is at dusk. The
  ground the people stand on is the progress line.
- **Two grounds, snow and dusk,** with one accent: rust, from the evening sky over the lake. It marks a needle, a point
  on a grid and a wrong answer. Colours are in `src/ui/theme.ts`.
- **Type:** Schibsted Grotesk throughout, drawn for a Nordic newsroom.
- **Avoid:** cards, progress rings and dashboards, camouflage, stencil lettering, and crowns or shields as decoration.
  The app must never look official. Insignia are shown only as facts to learn.

The photographs are cropped and graded by `scripts/make-photos.py`. They came from different photographers, so replacing
them with one set taken for the app would be an improvement. Any new picture needs a licence we can pass on, and must not
show a recognisable person, a military site or anything that gives away where a unit trains.
