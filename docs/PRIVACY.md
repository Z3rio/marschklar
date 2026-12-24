# Privacy, and how to check it

| Promise | What enforces it | How you can check |
|---|---|---|
| No network | Android: the release build does not have the Internet permission, so the system refuses every connection. iOS has no such permission: no code calls the network, and the JavaScript network APIs are replaced with functions that throw. | Android: `aapt2 dump permissions marschklar.apk`. iPhone: Settings, Privacy & Security, App Privacy Report. |
| No location | No location library, and no location permission on either platform. | The app is not listed under Location Services. |
| Only your training is saved | Your goal, programme and week, finished sessions with their dates, training days, test results, weights and repetitions, the trainings you saved, packing lists, quiz progress and how much you got right in the I-prov and the dual-task practice. Your weight in the bicycle test, what you see and hear in the checks, and everything about the practice interview are forgotten when you leave the page. Also the day you train for, if you choose to enter it; the app never asks what the day is or which unit it concerns. Encrypted with a key held by Android Keystore or the iOS Keychain, on this phone only. No name or unit. Coordinates, messages, reports, orders and ticks in the field lists are never saved. | Read `src/store`. |
| Nothing in backups | Android: backup is off for the whole app. iOS: the Keychain items are marked for this device only. | `allowBackup` in the APK manifest, and `WHEN_UNLOCKED_THIS_DEVICE_ONLY` in `src/store/store.ts` |
| Sound files are temporary | Playing Morse, an alarm or a hearing tone writes a sound file to the cache, which is deleted when playback stops or you leave the page. The countdown and the beat stay in the cache, and are the same for everyone. | Read `src/signal/useMorsePlayer.ts`. |
| No tracking | No accounts, analytics, crash reports or ads. Every direct dependency is on an approved list. | `scripts/check-privacy.ts` |

`npm run privacy` checks the source, the dependencies and the resolved configuration. CI also checks the merged Android
manifest, where permissions requested by libraries would show up.

## Limits worth knowing

- React Native contains networking code that we do not use. On Android the system blocks it. On iOS it is our code
  and the review of it that keep it unused.
- Copying a result puts it on the system clipboard, which other apps, and your other devices, may be able to read.
- Links to sources open in your browser, which does use the network.
- The development variant can use the network. It has a different name and must never be published.

## Deleting

"Radera allt som sparats" in the app removes everything at once. On Android, uninstalling does too. On iOS the system can
keep Keychain items after an app is removed, so the app deletes what is left the first time it starts after being reinstalled.
