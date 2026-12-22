import { useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';
import { BackHandler } from 'react-native';

/** Asks before Android's back button throws away something that is running, only while this page is in front. */
export function useBackGuard(active: boolean, ask: () => void) {
  const latest = useRef(ask);
  latest.current = ask;
  useFocusEffect(
    useCallback(() => {
      if (!active) return;
      const back = BackHandler.addEventListener('hardwareBackPress', () => {
        latest.current();
        return true;
      });
      return () => back.remove();
    }, [active]),
  );
}
