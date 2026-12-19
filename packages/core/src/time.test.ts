import { describe, expect, it } from 'vitest';
import { minutesToSeconds } from './time';

describe('minutesToSeconds', () => {
  it('converts minutes to seconds', () => {
    expect(minutesToSeconds(25)).toBe(1500);
  });
});
