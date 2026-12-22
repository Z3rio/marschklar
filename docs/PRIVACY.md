# Privacy, and how to check it

| Promise | What enforces it | How you can check |
|---|---|---|
| No network | Android: the release build does not have the Internet permission, so the system refuses every connection. iOS has no such permission: no code calls the network, and the JavaScript network APIs are replaced with functions that throw. | Android: `aapt2 dump permissions marschklar.apk`. iPhone: Settings, Privacy & Security, App Privacy Report. |
| No location | No location library, and no location permission on either platform. | The app is not listed under Location Services. |
| Nothing saved | What you type stays in memory. Playing Morse writes a sound file to the cache, which is deleted when playback stops or you leave the page. | Read `src/signal/useMorsePlayer.ts`. |
| No tracking | No accounts, analytics, crash reports or ads. Every direct dependency is on an approved list. | `scripts/check-privacy.ts` |

`npm run privacy` checks the source, the dependencies and the resolved configuration. CI also checks the merged Android
manifest, where permissions requested by libraries would show up.

## Limits worth knowing

- React Native contains networking code that we do not use. On Android the system blocks it. On iOS it is our code
  and the review of it that keep it unused.
- Copying a result puts it on the system clipboard, which other apps, and your other devices, may be able to read.
- Links to sources open in your browser, which does use the network.
- The development variant can use the network. It has a different name and must never be published.

## When saving is added

Milestone 3 stores training results. They must be encrypted, kept out of iCloud and Google backups, and removable with
one tap. No name, unit or service dates.
