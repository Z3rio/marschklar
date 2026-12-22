# Marschklar

A Swedish-language app for people preparing for mönstring, selection or military service. For iOS and Android.

**The app never uses the network and never asks where you are.** Your training results stay encrypted on your phone.
You don't have to take our word for it: see [how to check](docs/PRIVACY.md).

Marschklar is a hobby project. It has no connection to Försvarsmakten or Plikt- och prövningsverket.

![Screens](docs/screens.png)

## What works today

- Follow the training programmes that Försvarsmakten and Pliktverket have published themselves: before basic training, for
  amfibie, röjdykare, fallskärmsjägare (FJS) and special forces (SOG). Thirteen in all, several of them hard to find today
- See every session before you start, then let the timer guide you through it, by time, repetitions or distance
- Aim for the programme's own goals. The lowest requirements are shown apart, with what they do and do not mean
- Try yourself: push-ups to the beat used in tests, the Bogdan water exercise with split times, and FM-Atlet points
- Pack for the first day, and count down to it
- See 37 hand signs in motion, and build unit symbols piece by piece
- Act your way through twelve situations: someone approaches your post, nobody answers the radio, an enemy surrenders
- Fill in a report or an order and read it out line by line: 7S, five-point order, METHANE, 9-liner. Nothing is saved
- Practise pointing out targets, know when to listen to the radio, and tick off a handover or a patrol
- Hear and recognise the alarms, from gas to the national siren
- Practise ranks, alphabets, Morse, radio phrases, memory rules, unit sizes and puzzles. Items you miss come back sooner
- Search everything offline. Type a position, a bearing or Morse and get the answer directly
- Convert between MGRS, WGS 84 and SWEREF 99 TM, and see where the point lies in its 100 km square
- Convert a bearing between degrees, 6400 and 6300 mils and gon, with the back bearing
- Spell a word in Försvarsmakten's or NATO's alphabet
- Convert text to Morse and back, with sound and light
- Measure distance and bearing between two points, estimate range in mils, and work out march time

What comes next: [the plan](docs/PLAN.md).

## Run it

You need Node 22.18 or later.

```sh
npm ci
npm run check      # types, tests and the privacy check
npm run ios        # release build on a connected iPhone (needs a Mac with Xcode)
npm run android    # release build on an Android device or emulator (needs the Android SDK)
```

iPhone versions for TestFlight are built by Expo's build service, from the committed code: `npx eas-cli build -p ios --auto-submit`.

For development with live reload, set `APP_VARIANT=development` and run `npx expo run:ios` or `npx expo run:android`.
Only that variant may use the network, to load code from your computer. It installs as a separate app, "Marschklar dev".

On Windows, clone to a very short path such as `C:\mk`. The Android build fails with `mkdir ... No such file or directory` when paths pass 260 characters.
If it still fails, add `android.externalNativeBuild.cmake.buildStagingDirectory = file("C:/mk/c")` to the end of `android/app/build.gradle` (generated, not committed).

## Licence

Code: [GPL-3.0](LICENSE). Text and artwork: [CC BY-SA 4.0](LICENSE-CONTENT.md).
Photographs and other third-party work: [THIRD_PARTY.md](THIRD_PARTY.md).
