const pad2 = (n: number): string => String(n).padStart(2, '0');

/** Timer face: `42:17`, or `1:42:17` from one hour. `alwaysHours` gives `0:00:00` (idle home). */
export function formatClock(totalSec: number, alwaysHours = false): string {
  const sec = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h > 0 || alwaysHours ? `${h}:${pad2(m)}:${pad2(s)}` : `${m}:${pad2(s)}`;
}

/** Totals: `42m`, or `3h 40m` from one hour. Seconds are dropped, never rounded up. */
export function formatDuration(totalSec: number): string {
  const minutes = Math.floor(Math.max(0, totalSec) / 60);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${pad2(m)}m` : `${m}m`;
}

const plural = (n: number, word: string): string => `${n} ${word}${n === 1 ? '' : 's'}`;

/** For screen readers: `1 hour 42 minutes`. */
export function spokenDuration(totalSec: number): string {
  const minutes = Math.floor(Math.max(0, totalSec) / 60);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${plural(h, 'hour')} ${plural(m, 'minute')}` : plural(m, 'minute');
}
