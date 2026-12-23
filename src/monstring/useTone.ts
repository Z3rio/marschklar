import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { File, Paths } from 'expo-file-system';
import { useCallback, useEffect } from 'react';
import { toneWav, type Ear } from './sinnen';

const file = () => new File(Paths.cache, 'ton.wav');
const remove = () => {
  const f = file();
  if (f.exists) f.delete();
};
/** Plays one tone in one ear. The sound file says nothing about you, and is deleted when you leave. */
export function useTestTone() {
  const player = useAudioPlayer(null);
  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true });
    return remove;
  }, []);
  return useCallback((hz: number, level: number, ear: Ear) => {
    remove();
    const f = file();
    f.create();
    f.writeSync(toneWav(hz, level, ear));
    player.replace({ uri: f.uri });
    player.play();
  }, [player]);
}
