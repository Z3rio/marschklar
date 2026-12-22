import { File, Paths } from 'expo-file-system';
import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';
import { EMPTY, parseState, type State } from './state';

/**
 * Everything the user saves, encrypted by the phone (Keychain or Keystore), readable only while it is unlocked and
 * never part of a backup. The store holds short values, so the text is split into numbered parts.
 */
const OPTIONS: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
const PART = 1800;
const partKey = (set: number, i: number) => `state.${set}.${i}`;
type Head = { set: number; parts: number };

const readHead = (): Head | null => {
  try {
    return JSON.parse(SecureStore.getItem('head', OPTIONS) ?? 'null');
  } catch {
    return null;
  }
};
function load(): State {
  const head = readHead();
  if (!head) return EMPTY;
  // iOS keeps the Keychain when an app is deleted. The marker is not kept, so a reinstall starts empty.
  const marker = new File(Paths.document, 'installed');
  if (!marker.exists) {
    erase(head);
    return EMPTY;
  }
  return parseState(Array.from({ length: head.parts }, (_, i) => SecureStore.getItem(partKey(head.set, i), OPTIONS) ?? '').join(''));
}
/** Stored escaped, because a part must never end in the middle of a character. */
const plain = (s: State) => JSON.stringify(s).replace(/[\u0080-\uffff]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);

function write(s: State) {
  const old = readHead();
  const text = plain(s);
  const set = old?.set === 0 ? 1 : 0;
  const parts = Math.ceil(text.length / PART);
  // The new copy is complete before the head points to it, so a crash never leaves half a save.
  for (let i = 0; i < parts; i++) SecureStore.setItem(partKey(set, i), text.slice(i * PART, (i + 1) * PART), OPTIONS);
  SecureStore.setItem('head', JSON.stringify({ set, parts }), OPTIONS);
  const marker = new File(Paths.document, 'installed');
  if (!marker.exists) marker.create();
}
function erase(head: Head | null) {
  // Remove both copies: the one in use and the one before it.
  const keys = [0, 1].flatMap((set) => Array.from({ length: Math.max(20, head?.parts ?? 0) }, (_, i) => partKey(set, i)));
  erased = Promise.allSettled(['head', ...keys].map((key) => SecureStore.deleteItemAsync(key, OPTIONS)));
}

/** Saving waits for a deletion that is still running, so it cannot remove what was just written. */
let erased: Promise<unknown> = Promise.resolve();
let state = load();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function update(change: (s: State) => State) {
  state = change(state);
  emit();
  erased.then(() => write(state));
}
export function deleteEverything() {
  erase(readHead());
  const marker = new File(Paths.document, 'installed');
  if (marker.exists) marker.delete();
  state = EMPTY;
  emit();
}
export const useStore = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );
export const snapshot = () => state;
