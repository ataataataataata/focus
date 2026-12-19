import { describe, expect, it } from 'vitest';
import { DEV_HOSTS, SITE_ORIGIN, SITE_PATH } from './config';

describe('site config', () => {
  it('origin is https with no path and no trailing slash', () => {
    expect(SITE_ORIGIN).toMatch(/^https:\/\/[a-z0-9.-]+$/);
  });

  it('path prefix starts and ends with a slash', () => {
    expect(SITE_PATH.startsWith('/')).toBe(true);
    expect(SITE_PATH.endsWith('/')).toBe(true);
  });

  it('dev hosts are local only', () => {
    expect(DEV_HOSTS).toEqual(['localhost', '127.0.0.1']);
  });
});
