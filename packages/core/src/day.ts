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
