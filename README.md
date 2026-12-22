# Marschklar

A Swedish-language app for people preparing for mönstring, selection or military service. For iOS and Android.

**The app never uses the network, never asks where you are and never saves what you type.** You don't have to take
our word for it: see [how to check](docs/PRIVACY.md).

Marschklar is a hobby project. It has no connection to Försvarsmakten or Plikt- och prövningsverket.

## What works today

- Convert between MGRS, WGS 84 and SWEREF 99 TM, and see where the point lies in its 100 km square
- Convert a bearing between degrees, 6400 and 6300 mils and gon, with the back bearing
- Spell a word in Försvarsmakten's or NATO's alphabet
- Convert text to Morse and back, with sound and light

Quizzes, ranks, search and training come next: see [the plan](docs/PLAN.md).

## Run it

You need Node 22.18 or later.

```sh
npm ci
npm run check      # types, tests and the privacy check
npm run ios        # release build on a connected iPhone (needs a Mac with Xcode)
npm run android    # release build on an Android device or emulator (needs the Android SDK)
```

For development with live reload, set `APP_VARIANT=development` and run `npx expo run:ios` or `npx expo run:android`.
Only that variant may use the network, to load code from your computer. It installs as a separate app, "Marschklar dev".

On Windows, clone to a very short path such as `C:\mk`. The Android build fails with `mkdir ... No such file or directory` when paths pass 260 characters.
If it still fails, add `android.externalNativeBuild.cmake.buildStagingDirectory = file("C:/mk/c")` to the end of `android/app/build.gradle` (generated, not committed).

## Licence

Code: [GPL-3.0](LICENSE). Text and artwork: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
Bundled third-party work: [THIRD_PARTY.md](THIRD_PARTY.md).
