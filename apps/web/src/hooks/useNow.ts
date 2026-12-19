import { useEffect, useState } from 'react';

/**
 * Re-renders every second while `enabled` and returns the current time. The interval only
 * triggers a redraw: elapsed time is always computed from timestamps, never counted here,
 * so a throttled background tab shows the right time as soon as it wakes up.
 */
export function useNow(enabled: boolean, intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!enabled) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [enabled, intervalMs]);
  return now;
}
