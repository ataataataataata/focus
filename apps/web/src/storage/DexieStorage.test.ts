import 'fake-indexeddb/auto';
import type { ActiveState, DistractionEvent, Round, Settings } from '@focus/core';
import { beforeEach, describe, expect, it } from 'vitest';
import { DexieStorage } from './DexieStorage';

let counter = 0;
let storage: DexieStorage;

beforeEach(() => {
  // A fresh database per test keeps tests independent.
  storage = new DexieStorage(`test-${counter++}`);
});

const round = (id: string, startedAt: number, over: Partial<Round> = {}): Round => ({
  id,
  createdAt: startedAt + 60_000,
  mode: 'free',
  startedAt,
  endedAt: startedAt + 60_000,
  durationSec: 60,
  pausedSec: 0,
  lostSec: 0,
  status: 'completed',
  profile: 'balanced',
  protected: false,
  day: '2026-12-18',
  ...over,
});

const event = (id: string, over: Partial<DistractionEvent> = {}): DistractionEvent => ({
  id,
  createdAt: 1,
  roundId: 'r1',
  domain: 'instagram.com',
  at: 1,
  outcome: 'closed',
  ...over,
});

const settings: Settings = {
  schemaVersion: 1,
  defaultMode: 'free',
  pomodoro: { focusMin: 25, shortMin: 5, longMin: 15, longEvery: 4 },
  profile: 'balanced',
  distractions: ['instagram.com'],
};

describe('rounds', () => {
  it('lists rounds in [from, to) ordered by start time', async () => {
    await storage.appendRound(round('c', 3000));
    await storage.appendRound(round('a', 1000));
    await storage.appendRound(round('b', 2000));
    await storage.appendRound(round('d', 4000));

    const ids = (rounds: Round[]) => rounds.map((r) => r.id);
    expect(ids(await storage.listRounds(1000, 4000))).toEqual(['a', 'b', 'c']); // from in, to out
    expect(ids(await storage.listRounds(2000, 3000))).toEqual(['b']);
    expect(ids(await storage.listRounds(5000, 9000))).toEqual([]);
  });

  it('keeps every field of a stored round', async () => {
    const full = round('a', 1000, {
      status: 'reset',
      lostSec: 1500,
      resetDomain: 'x.com',
      subjectId: 's1',
      protected: true,
    });
    await storage.appendRound(full);
    expect(await storage.listRounds(0, 10_000)).toEqual([full]);
  });

  it('ignores a second append with the same id and keeps the first record', async () => {
    await storage.appendRound(round('a', 1000, { durationSec: 60 }));
    await storage.appendRound(round('a', 1000, { durationSec: 999, status: 'reset' }));

    const stored = await storage.listRounds(0, 10_000);
    expect(stored).toHaveLength(1);
    expect(stored[0]).toMatchObject({ durationSec: 60, status: 'completed' });
  });

  it('keeps a single record when two writers append the same id at once', async () => {
    await Promise.all([
      storage.appendRound(round('a', 1000, { durationSec: 1 })),
      storage.appendRound(round('a', 1000, { durationSec: 2 })),
    ]);
    expect(await storage.listRounds(0, 10_000)).toHaveLength(1);
  });
});

describe('events', () => {
  it('ignores a repeated event and keeps the first one', async () => {
    await storage.appendEvent(event('e1', { outcome: 'closed' }));
    await storage.appendEvent(event('e1', { outcome: 'violation' }));
    await storage.appendEvent(event('e2'));

    const { events } = await storage.exportAll();
    expect(events.map((e) => [e.id, e.outcome])).toEqual([
      ['e1', 'closed'],
      ['e2', 'closed'],
    ]);
  });
});

describe('active state and settings', () => {
  it('returns undefined before anything is saved', async () => {
    expect(await storage.getActive()).toBeUndefined();
    expect(await storage.getSettings()).toBeUndefined();
  });

  it('round-trips the active state and replaces it on the next save', async () => {
    const running: ActiveState = {
      phase: 'focus',
      mode: 'free',
      roundId: 'r1',
      startedAt: 5000,
      pausedMs: 0,
      pomodoroIndex: 0,
      protected: true,
    };
    await storage.setActive(running);
    expect(await storage.getActive()).toEqual(running);

    const idle: ActiveState = { phase: 'idle', mode: 'free', pausedMs: 0, pomodoroIndex: 0 };
    await storage.setActive(idle);
    expect(await storage.getActive()).toEqual(idle);
  });

  it('round-trips settings', async () => {
    await storage.setSettings(settings);
    expect(await storage.getSettings()).toEqual(settings);
  });
});

describe('exportAll and wipe', () => {
  it('exports everything as a backup', async () => {
    await storage.appendRound(round('b', 2000));
    await storage.appendRound(round('a', 1000));
    await storage.appendEvent(event('e1'));
    await storage.setSettings(settings);

    const before = Date.now();
    const backup = await storage.exportAll();
    expect(backup).toMatchObject({ app: 'focus', schemaVersion: 1, subjects: [], settings });
    expect(backup.exportedAt).toBeGreaterThanOrEqual(before);
    expect(backup.rounds.map((r) => r.id)).toEqual(['a', 'b']);
    expect(backup.events.map((e) => e.id)).toEqual(['e1']);
  });

  it('exports an empty backup on a new install', async () => {
    const backup = await storage.exportAll();
    expect(backup).toMatchObject({ rounds: [], events: [], subjects: [], settings: undefined });
  });

  it('wipe removes everything', async () => {
    await storage.appendRound(round('a', 1000));
    await storage.appendEvent(event('e1'));
    await storage.setActive({ phase: 'idle', mode: 'free', pausedMs: 0, pomodoroIndex: 0 });
    await storage.setSettings(settings);

    await storage.wipe();

    expect(await storage.listRounds(0, 10_000)).toEqual([]);
    expect(await storage.getActive()).toBeUndefined();
    expect(await storage.getSettings()).toBeUndefined();
    expect(await storage.exportAll()).toMatchObject({ rounds: [], events: [] });
  });

  it('accepts new data after a wipe', async () => {
    await storage.appendRound(round('a', 1000));
    await storage.wipe();
    await storage.appendRound(round('a', 1000, { durationSec: 5 }));
    expect((await storage.listRounds(0, 10_000))[0]?.durationSec).toBe(5);
  });
});
