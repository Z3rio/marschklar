/**
 * Second line of defence. The release build has no Internet permission on Android, and nothing
 * in this repository calls the network. iOS has no such permission, so in release builds the
 * JavaScript network APIs are also replaced with functions that throw.
 */
const refuse = (name: string) =>
  function () {
    throw new Error(`Marschklar använder aldrig nätet (${name}).`);
  };

if (!__DEV__) {
  for (const name of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource']) {
    Object.defineProperty(globalThis, name, { value: refuse(name), writable: false, configurable: false });
  }
}
