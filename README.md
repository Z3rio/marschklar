<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/logo-dark.svg">
    <img src="docs/readme/logo-light.svg" width="330" alt="Marschklar">
  </picture>
</h1>

<p align="center">
  <strong>Get ready for Swedish military service.</strong><br>
  Train for mönstring and selection, learn what a soldier needs to know, and carry the tools into the field.<br>
  Free, open source, and silent: it never goes online and never asks who or where you are.
</p>

<p align="center">
  <a href="https://marschklar.se"><strong>Website</strong></a> ·
  <a href="#train">Train</a> ·
  <a href="#mönstring">Mönstring</a> ·
  <a href="#learn">Learn</a> ·
  <a href="#in-the-field">In the field</a> ·
  <a href="#it-keeps-quiet-about-you">Privacy</a> ·
  <a href="#build-it-yourself">Build it</a>
</p>

<img src="docs/readme/hero.webp" alt="Three phones in front of a misty Swedish lake: a hand signal shown by a moving figure, today's training session, and a compass.">

*Marschklar* means ready to march. The idea is that you should be, before the day you report for duty.

## Train

<img src="docs/readme/train.webp" alt="The choice of goal, with a photograph for each, a session running with 9:43 left of the warm-up, and the list of exercises in that session.">

**Programmes that Försvarsmakten and its own units have published.** For basic training, the amphibious corps, clearance divers,
airborne rangers (FJS) and special forces (SOG). There are fourteen, and several had disappeared from the web.

- Open the app and today's session is there. Press start, and it takes you through each set, interval and rest.
- Write down what you lift while you train. Next time it is there beside the set, and the curves show where you are heading.
- Choose the days that suit you. The rest are for rest, and the app says so.
- Aim for the programme's own goals. The minimum requirements have a page of their own, marked for what they are: a floor.
- Test yourself with push-ups to the beat, the Bogdan water exercise and FM-Atlet points.
- Pack for day one, and count down to it.

## Mönstring

<img src="docs/readme/monstring.webp" alt="The Mönstring page with printed illustrations, a folding task answered with an explanation, and the bicycle test running at 125 watts.">

**The whole assessment day, before you get there.** Moment by moment, with what to bring.

- **The dual-task test**, with a routine task for the hands and questions for the head at the same time.
- **All six parts of the I-prov** in the form it has had since 2025. New tasks every time, explained at once or against the clock.
- **All 295 trainings** you can be enlisted to, with length, place, unit and seats. Search by role or town and save the ones you want.
- **The bicycle test,** with the app as test leader. It raises the load and shows which capacity you have reached.
- **The psychologist's interview,** practised aloud with follow-up questions. Nothing is recorded.
- **Sight, colour and hearing,** so you know what the checks are like. They diagnose nothing.

## Learn

<img src="docs/readme/learn.webp" alt="Ranks and hand signals, a situation where someone approaches your post at night, and a tactical symbol built piece by piece.">

**You learn it by doing it.** Someone walks towards your post in the dark. What do you say? Choose, and find out why it was
right or wrong.

- **12 situations** in sentry duty, radio, patrol, hygiene, security and the law of war.
- **37 hand signals,** performed by a moving figure.
- **26 ranks,** shown as insignia on cloth.
- **Tactical symbols** that you build piece by piece, and **alarms** that you learn by ear.
- Memory rules, radio phrases, Morse, both phonetic alphabets and logic puzzles. What you miss comes back sooner.

## In the field

<img src="docs/readme/field.webp" alt="An order read out one line at a time, a position in MGRS shown in its grid square, and a target pointed out in a landscape.">

**Tools that work without coverage,** because they never needed any.

- **Coordinates** between MGRS, WGS 84 and SWEREF 99 TM, with distance and bearing between two points.
- **Compass** in degrees, 6400 or 6300 mils and gon, with the back bearing.
- **Reports and orders** such as 7S, METHANE and the five-point order. Fill one in, then read it out line by line.
- **Target indication, range and march time,** and a clock that shows when to listen to the radio.
- **Search** that understands what you type: a word, a position, a bearing or Morse.

## It keeps quiet about you

An app for conscripts should know as little as possible about them.

- **No network.** On Android the app isn't allowed to connect at all, so the system stops it. iPhone has no such setting, so there we block it in the code.
- **No position.** It never asks where you are. You type a position in yourself.
- **No account.** No name, no unit, no analytics, no ads.
- **Little saved.** Your training and quiz progress, encrypted, on your phone only. Reports, orders and positions are never saved.
- **One button.** *Radera allt som sparats* deletes everything.

You don't have to trust us. [How to check it yourself](docs/PRIVACY.md) goes through every promise, and each change to the
code is tested against them.

## Where the facts come from

Everything is based on openly published sources, mostly Försvarsmakten's own handbooks, rewritten in plain Swedish with the
source and year beside it. Where a source is old or leaves a gap, the app says so. The full list is in
[the plan](docs/PLAN.md#sources).

Marschklar is a hobby project with no connection to Försvarsmakten or Plikt- och prövningsverket. The training has not been
reviewed by a professional.

## Where it stands

The app is in Swedish, for iPhone and Android. The first version is being tested privately through TestFlight. It isn't in
the App Store or on Google Play yet, but you can build it yourself. What comes next is in
[the issues](https://github.com/Z3rio/marschklar/issues), and that is also where to report a bug, a wrong fact or an idea.

## Build it yourself

You need [Node.js](https://nodejs.org) 22.18 or later, and Xcode for iPhone or the Android SDK for Android.

```sh
npm ci
npm run ios        # on a connected iPhone, from a Mac
npm run android    # on an Android phone or emulator
```

| Command | What it does |
|---|---|
| `npm run check` | Types, tests and the privacy check. Run it before every pull request |
| `npm start` | Live reload, together with a development build |
| `npx eas-cli build -p ios --auto-submit` | Builds for TestFlight on Expo's servers, from the committed code |

<details>
<summary><strong>Development build with live reload</strong></summary>

<br>

Set `APP_VARIANT=development` and run `npx expo run:ios` or `npx expo run:android`. Only that variant may use the network, to
load code from your computer. It installs beside the real app as "Marschklar dev".

</details>

<details>
<summary><strong>Building for Android on Windows</strong></summary>

<br>

Clone to a very short path such as `C:\mk`. The build fails with `mkdir ... No such file or directory` when paths pass 260
characters. If it still fails, add this to the end of `android/app/build.gradle`, which is generated and not committed:

```groovy
android.externalNativeBuild.cmake.buildStagingDirectory = file("C:/mk/c")
```

</details>

The landing page is in `site`. It runs on the app's own code for the hand signals, the situation and the coordinates:

```sh
cd site
npm ci
npm run dev
```

The app is written in TypeScript with [Expo](https://expo.dev) and React Native. How it looks and why is in
[the design guide](docs/DESIGN.md).

## Licence

The code is [GPL-3.0](LICENSE), and the texts and drawings are [CC BY-SA 4.0](LICENSE-CONTENT.md). Use it, change it and share
it, as long as what you share stays just as open.

The photographs are from Wikimedia Commons, under CC BY-SA or in the public domain. The pictures on this page show a lake by
Robin Stumm, the fells by Samiland and a forest at dusk by Gunnar Creutz, and in the app a ranger by Reece Heck, a combat boat
by Jackson Kirkiewicz and a barracks room by I99pema. The pictures of soldiers do not mean that any armed forces endorse
Marschklar. [All credits](THIRD_PARTY.md).
