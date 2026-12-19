import { describe, expect, it } from 'vitest';
import { DAY_START_HOUR, dayBounds, dayKey } from './day';

// Dates are built from local fields, so the tests pass in any time zone.
const at = (y: number, month: number, d: number, h = 0, min = 0, s = 0) =>
  new Date(y, month - 1, d, h, min, s).getTime();

describe('dayKey', () => {
  it('starts the day at 04:00', () => {
    expect(DAY_START_HOUR).toBe(4);
    expect(dayKey(at(2026, 12, 18, 4, 0, 0))).toBe('2026-12-18');
    expect(dayKey(at(2026, 12, 18, 3, 59, 59))).toBe('2026-12-17');
  });

  it('counts the small hours after midnight as the previous day', () => {
    expect(dayKey(at(2026, 12, 18, 0, 0, 0))).toBe('2026-12-17');
    expect(dayKey(at(2026, 12, 18, 1, 30))).toBe('2026-12-17');
  });

  it('keeps the evening on the same day', () => {
    expect(dayKey(at(2026, 12, 18, 23, 59, 59))).toBe('2026-12-18');
  });

  it('crosses month and year boundaries', () => {
    expect(dayKey(at(2026, 3, 1, 3, 0))).toBe('2026-02-28');
    expect(dayKey(at(2028, 3, 1, 3, 0))).toBe('2028-02-29'); // leap year
    expect(dayKey(at(2027, 1, 1, 2, 0))).toBe('2026-12-31');
    expect(dayKey(at(2027, 1, 1, 4, 0))).toBe('2027-01-01');
  });

  it('pads month and day', () => {
    expect(dayKey(at(2026, 1, 5, 12, 0))).toBe('2026-01-05');
  });
});

describe('dayBounds', () => {
  it('spans 04:00 to the next 04:00', () => {
    const { startMs, endMs } = dayBounds(at(2026, 12, 18, 15, 0));
    expect(startMs).toBe(at(2026, 12, 18, 4, 0));
    expect(endMs).toBe(at(2026, 12, 19, 4, 0));
  });

  it('puts the small hours in the previous day', () => {
    const { startMs, endMs } = dayBounds(at(2026, 12, 19, 2, 30));
    expect(startMs).toBe(at(2026, 12, 18, 4, 0));
    expect(endMs).toBe(at(2026, 12, 19, 4, 0));
  });

  it('includes the start and excludes the end', () => {
    const { startMs, endMs } = dayBounds(at(2026, 12, 18, 4, 0));
    expect(dayBounds(startMs)).toEqual({ startMs, endMs });
    expect(dayBounds(endMs - 1)).toEqual({ startMs, endMs });
    expect(dayBounds(endMs).startMs).toBe(endMs);
  });

  it('agrees with dayKey', () => {
    const { startMs, endMs } = dayBounds(at(2027, 1, 1, 3, 0));
    expect(dayKey(startMs)).toBe('2026-12-31');
    expect(dayKey(endMs - 1)).toBe('2026-12-31');
    expect(dayKey(endMs)).toBe('2027-01-01');
  });
});
