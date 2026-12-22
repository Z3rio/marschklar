import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { File, Paths } from 'expo-file-system';
import { useCallback, useEffect, useRef, useState } from 'react';
import { isOnAt, morsePulses, morseWav, type Pulse } from './morse';

const soundFile = () => new File(Paths.cache, 'morse.wav');
const removeSound = () => {
  const file = soundFile();
  if (file.exists) file.delete();
};

/** Plays Morse, or any rhythm, and reports when the signal is on. The sound file is deleted when playback ends. */
export function useMorsePlayer() {
  const player = useAudioPlayer(null);
  const frame = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [lit, setLit] = useState(false);
  /** How far it has come, 0 to 1. */
  const [part, setPart] = useState(0);

  const finish = useCallback(() => {
    cancelAnimationFrame(frame.current);
    setPlaying(false);
    setLit(false);
    setPart(0);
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

  const playPulses = useCallback(
    (pulses: Pulse[], rate?: number) => {
      const total = pulses.reduce((t, p) => t + p.seconds, 0);
      removeSound();
      const file = soundFile();
      file.create();
      file.writeSync(morseWav(pulses, rate));
      player.replace({ uri: file.uri });
      player.play();
      setPlaying(true);
      // Follow the player's own clock, so light and sound stay together.
      const started = Date.now();
      const follow = () => {
        const time = player.currentTime;
        if (time >= total || Date.now() - started > (total + 3) * 1000) return finish();
        setLit(time > 0 && isOnAt(pulses, time));
        setPart(time / total);
        frame.current = requestAnimationFrame(follow);
      };
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(follow);
    },
    [player, finish],
  );

  const play = useCallback((code: string, wpm: number) => playPulses(morsePulses(code, wpm)), [playPulses]);
  return { play, playPulses, stop, playing, lit, part };
}
