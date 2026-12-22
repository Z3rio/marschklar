import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { File, Paths } from 'expo-file-system';
import { useCallback, useEffect, useRef, useState } from 'react';
import { isOnAt, morsePulses, morseWav, type Pulse } from './morse';

const soundFile = () => new File(Paths.cache, 'morse.wav');
const removeSound = () => {
  const file = soundFile();
  if (file.exists) file.delete();
};

/** Plays Morse and reports when the signal is on. The sound file is deleted when playback ends. */
export function useMorsePlayer() {
  const player = useAudioPlayer(null);
  const frame = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [lit, setLit] = useState(false);

  const finish = useCallback(() => {
    cancelAnimationFrame(frame.current);
    setPlaying(false);
    setLit(false);
    removeSound();
  }, []);

  const stop = useCallback(() => {
    player.pause();
    finish();
  }, [player, finish]);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true });
    return () => {
      cancelAnimationFrame(frame.current);
      removeSound();
    };
  }, []);

  const play = useCallback(
    (code: string, wpm: number) => {
      const pulses: Pulse[] = morsePulses(code, wpm);
      const total = pulses.reduce((t, p) => t + p.seconds, 0);
      removeSound();
      const file = soundFile();
      file.create();
      file.writeSync(morseWav(pulses));
      player.replace({ uri: file.uri });
      player.play();
      setPlaying(true);
      // Follow the player's own clock, so light and sound stay together.
      const started = Date.now();
      const follow = () => {
        const time = player.currentTime;
        if (time >= total || Date.now() - started > (total + 3) * 1000) return finish();
        setLit(time > 0 && isOnAt(pulses, time));
        frame.current = requestAnimationFrame(follow);
      };
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(follow);
    },
    [player, finish],
  );

  return { play, stop, playing, lit };
}
