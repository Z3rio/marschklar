import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { File, Paths } from 'expo-file-system';
import { useCallback, useEffect } from 'react';
import { morseWav } from '../signal/morse';

const pip = (seconds: number) => [{ on: true, seconds }, { on: false, seconds: 1 - seconds }];

/** Three short tones and a long one, started three seconds before a change. */
export function useCue() {
  const player = useAudioPlayer(null);
  useEffect(() => {
    const file = new File(Paths.cache, 'nedrakning.wav');
    if (!file.exists) {
      file.create();
      file.writeSync(morseWav([...pip(0.12), ...pip(0.12), ...pip(0.12), { on: true, seconds: 0.5 }]));
    }
    setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' });
    player.replace({ uri: file.uri });
  }, [player]);
  return useCallback(async () => {
    await player.seekTo(0);
    player.play();
  }, [player]);
}
