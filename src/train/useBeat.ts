import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { File, Paths } from 'expo-file-system';
import { useCallback, useEffect } from 'react';
import { morseWav } from '../signal/morse';
import { BEAT, LONGEST } from './beat';

/** Fifty beats a minute as one long file, because a short one that repeats would drift. The long beat is down. */
export function useBeat() {
  const player = useAudioPlayer(null);
  useEffect(() => {
    const file = new File(Paths.cache, 'takt.wav');
    if (!file.exists) {
      file.create();
      file.writeSync(morseWav(Array.from({ length: LONGEST * 2 }, (_, i) => (i % 2 ? 0.07 : 0.16)).flatMap((on) => [{ on: true, seconds: on }, { on: false, seconds: BEAT - on }]), 8000));
    }
    setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' });
    player.replace({ uri: file.uri });
  }, [player]);
  const start = useCallback(async () => {
    await player.seekTo(0);
    player.play();
  }, [player]);
  return { start, stop: useCallback(() => player.pause(), [player]) };
}
