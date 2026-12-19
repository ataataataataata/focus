import type { Round, Storage } from '@focus/core';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { DexieStorage } from '../storage/DexieStorage';
import { createTimerStore } from './timerStore';

const at = (h: number, min = 0, s = 0) => new Date(2026, 11, 18, h, min, s).getTime();

let counter = 0;
let clock = at(10);
let ids = 0;
let db: DexieStorage;
let persistence: Mock<() => Promise<boolean>>;

beforeEach(() => {
  clock = at(10);
  ids = 0;
  db = new DexieStorage(`store-test-${counter++}`);
  persistence = vi.fn<() => Promise<boolean>>(() => Promise.resolve(true));
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

function makeStore(storage: Storage = db) {
  return createTimerStore({
    storage,
    now: () => clock,
    newId: () => `round-${++ids}`,
    requestPersistence: persistence,
  });
}

/** The real storage with some methods replaced, to make one step fail. */
function failing(overrides: Partial<Storage>): Storage {
  return {
    appendRound: (r) => db.appendRound(r),
    appendEvent: (e) => db.appendEvent(e),
    listRounds: (from, to) => db.listRounds(from, to),
    getActive: () => db.getActive(),
    setActive: (s) => db.setActive(s),
    getSettings: () => db.getSettings(),
    setSettings: (s) => db.setSettings(s),
    exportAll: () => db.exportAll(),
    wipe: () => db.wipe(),
    ...overrides,
  };
}

const allRounds = (): Promise<Round[]> => db.listRounds(0, Number.MAX_SAFE_INTEGER);

describe('start', () => {
  it('begins a round, saves the running state and asks for persistent storage', async () => {
    const store = makeStore();
    store.getState().start();

    expect(store.getState().active).toMatchObject({
      phase: 'focus',
      roundId: 'round-1',
      startedAt: at(10),
      mode: 'free',
    });
    expect(persistence).toHaveBeenCalledTimes(1);
    await vi.waitFor(async () => expect((await db.getActive())?.phase).toBe('focus'));
  });

  it('ignores a second start while running', () => {
    const store = makeStore();
    store.getState().start();
    const first = store.getState().active;
    store.getState().start();
    expect(store.getState().active).toBe(first);
    expect(persistence).toHaveBeenCalledTimes(1);
  });

  it('keeps running from memory when the running state cannot be saved', async () => {
    const store = makeStore(failing({ setActive: () => Promise.reject(new Error('disk')) }));
    store.getState().start();
    await vi.waitFor(() => expect(console.error).toHaveBeenCalled());
    expect(store.getState().active.phase).toBe('focus');
  });
});

describe('stop', () => {
  it('saves one round, goes idle and updates today', async () => {
    const store = makeStore();
    store.getState().start();
    clock = at(10, 42, 17);
    await store.getState().stop();

    const rounds = await allRounds();
    expect(rounds).toHaveLength(1);
    expect(rounds[0]).toMatchObject({
      id: 'round-1',
      startedAt: at(10),
      endedAt: at(10, 42, 17),
      durationSec: 42 * 60 + 17,
      status: 'completed',
      profile: 'balanced',
      protected: false,
      day: '2026-12-18',
    });
    expect(store.getState().active.phase).toBe('idle');
    expect((await db.getActive())?.phase).toBe('idle');
    expect(store.getState().todaySec).toBe(42 * 60 + 17);
    expect(store.getState().pending).toBeUndefined();
  });

  it('does nothing when idle and never saves a round twice', async () => {
    const store = makeStore();
    await store.getState().stop();
    expect(await allRounds()).toHaveLength(0);

    store.getState().start();
    clock = at(10, 5);
    await Promise.all([store.getState().stop(), store.getState().stop()]);
    await store.getState().stop();
    expect(await allRounds()).toHaveLength(1);
  });

  it('can start a new round after stopping', async () => {
    const store = makeStore();
    store.getState().start();
    clock = at(10, 10);
    await store.getState().stop();
    clock = at(11);
    store.getState().start();
    clock = at(11, 20);
    await store.getState().stop();

    const rounds = await allRounds();
    expect(rounds.map((r) => [r.id, r.durationSec])).toEqual([
      ['round-1', 600],
      ['round-2', 1200],
    ]);
    expect(store.getState().todaySec).toBe(1800);
  });
});

describe('when saving fails', () => {
  it('keeps the round and the running state, then saves it on retry', async () => {
    const append = vi
      .fn<Storage['appendRound']>()
      .mockRejectedValueOnce(new Error('quota'))
      .mockImplementation((round) => db.appendRound(round));
    const store = makeStore(failing({ appendRound: append }));

    store.getState().start();
    clock = at(10, 30);
    await store.getState().stop();

    // Nothing lost: still running in storage, nothing saved, round waiting.
    expect(await allRounds()).toHaveLength(0);
    expect(store.getState().active.phase).toBe('focus');
    expect(store.getState().pending?.round).toMatchObject({ id: 'round-1', durationSec: 1800 });

    // Time passes before the retry. The round keeps the time of the Stop press.
    clock = at(12);
    await store.getState().retrySave();

    const rounds = await allRounds();
    expect(rounds).toHaveLength(1);
    expect(rounds[0]).toMatchObject({ endedAt: at(10, 30), durationSec: 1800 });
    expect(store.getState().pending).toBeUndefined();
    expect(store.getState().active.phase).toBe('idle');
    expect(store.getState().todaySec).toBe(1800);
  });

  it('does not start another round while one waits to be saved', async () => {
    const store = makeStore(failing({ appendRound: () => Promise.reject(new Error('quota')) }));
    store.getState().start();
    clock = at(10, 5);
    await store.getState().stop();
    const pending = store.getState().pending;

    store.getState().start();
    await store.getState().stop();

    expect(store.getState().pending).toBe(pending);
    expect(ids).toBe(1);
  });

  it('keeps the pending round when the retry fails again', async () => {
    const store = makeStore(failing({ appendRound: () => Promise.reject(new Error('quota')) }));
    store.getState().start();
    clock = at(10, 5);
    await store.getState().stop();
    await store.getState().retrySave();
    expect(store.getState().pending?.round.id).toBe('round-1');
    expect(await allRounds()).toHaveLength(0);
  });

  it('does not duplicate the round when only the idle state failed to save', async () => {
    const setActive = vi
      .fn<Storage['setActive']>()
      .mockImplementationOnce((s) => db.setActive(s)) // the start
      .mockRejectedValueOnce(new Error('disk'))
      .mockImplementation((s) => db.setActive(s));
    const store = makeStore(failing({ setActive }));

    store.getState().start();
    await vi.waitFor(() => expect(setActive).toHaveBeenCalledTimes(1));
    clock = at(10, 5);
    await store.getState().stop(); // round saved, idle state fails
    expect(store.getState().pending).toBeDefined();
    expect(await allRounds()).toHaveLength(1);

    await store.getState().retrySave(); // append is a no-op the second time
    expect(await allRounds()).toHaveLength(1);
    expect(store.getState().pending).toBeUndefined();
    expect(store.getState().active.phase).toBe('idle');
  });
});

describe('loadToday', () => {
  it("counts only today's counted seconds (04:00 to 04:00)", async () => {
    const round = (id: string, startedAt: number, durationSec: number): Round => ({
      id,
      createdAt: startedAt,
      mode: 'free',
      startedAt,
      endedAt: startedAt + durationSec * 1000,
      durationSec,
      pausedSec: 0,
      lostSec: 0,
      status: 'completed',
      profile: 'balanced',
      protected: false,
      day: 'x',
    });
    await db.appendRound(round('yesterday-evening', new Date(2026, 11, 17, 23, 0).getTime(), 600));
    await db.appendRound(round('small-hours', new Date(2026, 11, 18, 3, 59).getTime(), 700));
    await db.appendRound(round('today-start', new Date(2026, 11, 18, 4, 0).getTime(), 100));
    await db.appendRound(round('today-late', new Date(2026, 11, 18, 22, 0).getTime(), 200));
    await db.appendRound(round('tomorrow', new Date(2026, 11, 19, 4, 0).getTime(), 900));

    const store = makeStore();
    await store.getState().loadToday();
    expect(store.getState().todaySec).toBe(300);
  });
});

describe('pause and resume', () => {
  it('pause freezes, resume continues, and the state is saved each time', async () => {
    const store = makeStore();
    store.getState().start();
    clock = at(10, 20);
    store.getState().pause();
    expect(store.getState().active).toMatchObject({ phase: 'paused', pauseStartedAt: at(10, 20) });
    await vi.waitFor(async () => expect((await db.getActive())?.phase).toBe('paused'));

    clock = at(10, 50);
    store.getState().resume();
    expect(store.getState().active).toMatchObject({ phase: 'focus', pausedMs: 30 * 60_000 });
    await vi.waitFor(async () => expect((await db.getActive())?.phase).toBe('focus'));
  });

  it('ignores pause when idle and resume when not paused', () => {
    const store = makeStore();
    store.getState().pause();
    store.getState().resume();
    expect(store.getState().active.phase).toBe('idle');

    store.getState().start();
    const running = store.getState().active;
    store.getState().resume();
    expect(store.getState().active).toBe(running);
  });

  it('stop while paused saves the counted and paused time', async () => {
    const store = makeStore();
    store.getState().start();
    clock = at(10, 20);
    store.getState().pause();
    clock = at(11);
    await store.getState().stop();

    const [round] = await allRounds();
    expect(round).toMatchObject({ durationSec: 20 * 60, pausedSec: 40 * 60, status: 'completed' });
    expect(store.getState().active.phase).toBe('idle');
    expect(store.getState().todaySec).toBe(20 * 60);
  });

  it('cannot pause or resume while a finished round waits to be saved', async () => {
    const store = makeStore(failing({ appendRound: () => Promise.reject(new Error('quota')) }));
    store.getState().start();
    clock = at(10, 5);
    await store.getState().stop();
    const before = store.getState().active;

    store.getState().pause();
    store.getState().resume();
    expect(store.getState().active).toBe(before);
  });
});
