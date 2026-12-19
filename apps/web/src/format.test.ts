import { describe, expect, it } from 'vitest';
import { formatClock, formatDuration, spokenDuration } from './format';

describe('formatClock', () => {
  it('uses m:ss under one hour and h:mm:ss from one hour', () => {
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(59)).toBe('0:59');
    expect(formatClock(42 * 60 + 17)).toBe('42:17');
    expect(formatClock(3599)).toBe('59:59');
    expect(formatClock(3600)).toBe('1:00:00');
    expect(formatClock(3600 + 42 * 60 + 17)).toBe('1:42:17');
    expect(formatClock(100 * 3600)).toBe('100:00:00');
  });

  it('can always show hours for the idle home screen', () => {
    expect(formatClock(0, true)).toBe('0:00:00');
  });

  it('never shows negative or fractional seconds', () => {
    expect(formatClock(-5)).toBe('0:00');
    expect(formatClock(61.9)).toBe('1:01');
  });
});

describe('formatDuration', () => {
  it('drops seconds and switches to hours at 60 minutes', () => {
    expect(formatDuration(0)).toBe('0m');
    expect(formatDuration(59)).toBe('0m');
    expect(formatDuration(42 * 60)).toBe('42m');
    expect(formatDuration(59 * 60 + 59)).toBe('59m');
    expect(formatDuration(3600)).toBe('1h 00m');
    expect(formatDuration(3 * 3600 + 40 * 60)).toBe('3h 40m');
    expect(formatDuration(62 * 3600 + 5 * 60)).toBe('62h 05m');
  });
});

describe('spokenDuration', () => {
  it('reads naturally with correct plurals', () => {
    expect(spokenDuration(0)).toBe('0 minutes');
    expect(spokenDuration(60)).toBe('1 minute');
    expect(spokenDuration(42 * 60 + 30)).toBe('42 minutes');
    expect(spokenDuration(3600)).toBe('1 hour 0 minutes');
    expect(spokenDuration(3600 + 42 * 60)).toBe('1 hour 42 minutes');
    expect(spokenDuration(2 * 3600 + 60)).toBe('2 hours 1 minute');
  });
});
