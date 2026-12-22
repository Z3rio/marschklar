import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useStore } from '../store/store';
import { useDark, type Tone } from '../ui/theme';
import { isDarkScene, sceneFor, type SceneId } from './scenes';

/** The time, checked again each quarter of an hour and whenever the app comes back to the front. */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const look = () => setNow(new Date());
    const timer = setInterval(look, 900_000);
    const front = AppState.addEventListener('change', (state) => state === 'active' && look());
    return () => {
      clearInterval(timer);
      front.remove();
    };
  }, []);
  return now;
}
/** The picture behind the home screen, and the ground that goes with it. */
export function useScene(): { scene: SceneId; tone: Tone; now: Date } {
  const { goal } = useStore();
  const now = useNow();
  const scene = sceneFor(goal ?? 'monstring', now, useDark());
  return { scene, now, tone: isDarkScene(scene) ? 'natt' : 'is' };
}
