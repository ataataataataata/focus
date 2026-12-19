import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Stop needs two presses so a stray key cannot end a session. The first press arms it,
 * the second one within `windowMs` runs `onStop`. After that the first press is needed again.
 */
export function useTwoPressStop(onStop: () => void, active: boolean, windowMs = 3000) {
  const [armed, setArmed] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const disarm = useCallback(() => {
    clearTimeout(timeout.current);
    setArmed(false);
  }, []);

  const press = useCallback(() => {
    if (armed) {
      disarm();
      onStop();
      return;
    }
    setArmed(true);
    timeout.current = setTimeout(() => setArmed(false), windowMs);
  }, [armed, disarm, onStop, windowMs]);

  useEffect(() => {
    if (!active) disarm();
  }, [active, disarm]);
  useEffect(() => () => clearTimeout(timeout.current), []);

  return { armed, press };
}
