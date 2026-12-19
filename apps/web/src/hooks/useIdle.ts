import { useEffect, useState } from 'react';

const ACTIVITY_EVENTS = ['mousemove', 'pointerdown', 'keydown', 'touchstart'] as const;

/** True after `ms` without mouse, touch or keyboard activity. Always false when disabled. */
export function useIdle(enabled: boolean, ms = 3000): boolean {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    if (!enabled) {
      setIdle(false);
      return;
    }
    let timeout = setTimeout(() => setIdle(true), ms);
    const wake = () => {
      clearTimeout(timeout);
      setIdle(false);
      timeout = setTimeout(() => setIdle(true), ms);
    };
    for (const name of ACTIVITY_EVENTS) window.addEventListener(name, wake);
    return () => {
      clearTimeout(timeout);
      for (const name of ACTIVITY_EVENTS) window.removeEventListener(name, wake);
    };
  }, [enabled, ms]);
  return idle;
}
