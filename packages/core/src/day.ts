/** A day starts at 04:00 local time, not at midnight (K26). Fixed, not a setting. */
export const DAY_START_HOUR = 4;

const pad = (n: number): string => String(n).padStart(2, '0');

/**
 * The day a moment belongs to, as "2026-12-18" in local time.
 * Before 04:00 it still counts as the previous calendar day.
 *
 * Works on local calendar fields instead of shifting milliseconds, so a daylight-saving
 * change near 04:00 cannot push a moment into the wrong day.
 */
export function dayKey(ms: number): string {
  const moment = new Date(ms);
  const day =
    moment.getHours() < DAY_START_HOUR
      ? new Date(moment.getFullYear(), moment.getMonth(), moment.getDate() - 1)
      : moment;
  return `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
}

/**
 * The 04:00 to 04:00 span of the day that contains `ms`, as [startMs, endMs).
 * Used to ask storage for "today's" rounds.
 */
export function dayBounds(ms: number): { startMs: number; endMs: number } {
  const moment = new Date(ms);
  const offset = moment.getHours() < DAY_START_HOUR ? -1 : 0;
  const y = moment.getFullYear();
  const m = moment.getMonth();
  const d = moment.getDate() + offset;
  return {
    startMs: new Date(y, m, d, DAY_START_HOUR).getTime(),
    endMs: new Date(y, m, d + 1, DAY_START_HOUR).getTime(),
  };
}
