import { describe, expect, it, vi } from 'vitest';
import { requestPersistence } from './requestPersistence';

const manager = (persisted: boolean, grants: boolean) => ({
  persisted: vi.fn(() => Promise.resolve(persisted)),
  persist: vi.fn(() => Promise.resolve(grants)),
});

describe('requestPersistence', () => {
  it('asks once and reports the answer', async () => {
    const m = manager(false, true);
    expect(await requestPersistence(m)).toBe(true);
    expect(m.persist).toHaveBeenCalledTimes(1);
  });

  it('does not ask again when storage is already persistent', async () => {
    const m = manager(true, false);
    expect(await requestPersistence(m)).toBe(true);
    expect(m.persist).not.toHaveBeenCalled();
  });

  it('reports false when the browser says no', async () => {
    expect(await requestPersistence(manager(false, false))).toBe(false);
  });

  it('does nothing when the API does not exist', async () => {
    expect(await requestPersistence(undefined)).toBe(false);
  });

  it('never throws', async () => {
    const broken = {
      persisted: vi.fn(() => Promise.reject(new Error('nope'))),
      persist: vi.fn(() => Promise.reject(new Error('nope'))),
    };
    expect(await requestPersistence(broken)).toBe(false);
  });
});
