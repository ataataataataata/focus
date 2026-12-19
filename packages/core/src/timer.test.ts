import { describe, expect, it } from 'vitest';
import type { ActiveState } from './models';
import {
  computePenalty,
  elapsedSec,
  idleState,
  reduce,
  type StartEvent,
  type TimerEvent,
} from './timer';

const MIN = 60_000;
const HOUR = 60 * MIN;
const t = (h: number, min = 0, s = 0) => new Date(2026, 11, 18, h, min, s).getTime();

const startEvent = (at: number, over: Partial<StartEvent> = {}): StartEvent => ({
  type: 'start',
  at,
  roundId: 'r1',
  mode: 'free',
  protected: true,
  ...over,
});

function run(events: TimerEvent[], from: ActiveState = idleState()) {
  let state = from;
  const rounds = [];
  for (const event of events) {
    const result = reduce(state, event);
    state = result.state;
    if (result.round) rounds.push(result.round);
  }
  return { state, rounds };
}

describe('start', () => {
  it('moves idle to focus and remembers when it began', () => {
    const { state, rounds } = run([startEvent(t(10), { subjectId: 's1' })]);
    expect(state).toEqual({
      phase: 'focus',
      mode: 'free',
      roundId: 'r1',
      startedAt: t(10),
      pausedMs: 0,
      pomodoroIndex: 0,
      protected: true,
      subjectId: 's1',
    });
    expect(rounds).toEqual([]);
  });

  it('is ignored while a round is running', () => {
    const running = reduce(idleState(), startEvent(t(10))).state;
    const again = reduce(running, startEvent(t(11), { roundId: 'r2' }));
    expect(again.state).toBe(running);
    expect(again.round).toBeUndefined();
  });
});

describe('elapsedSec', () => {
  const running = reduce(idleState(), startEvent(t(10))).state;

  it('is computed from timestamps only', () => {
    expect(elapsedSec(running, t(10))).toBe(0);
    expect(elapsedSec(running, t(10, 0, 59) + 999)).toBe(59);
    expect(elapsedSec(running, t(10, 25))).toBe(25 * 60);
  });

  it('counts a long gap such as sleep or a closed browser', () => {
    expect(elapsedSec(running, t(10) + 2 * HOUR)).toBe(7200);
    expect(elapsedSec(running, t(10) + 30 * HOUR)).toBe(30 * 3600);
  });

  it('never goes negative when the clock moves backwards', () => {
    expect(elapsedSec(running, t(9, 59))).toBe(0);
  });

  it('is 0 when idle', () => {
    expect(elapsedSec(idleState(), t(10))).toBe(0);
  });
});

describe('stop', () => {
  it('ends the round and records the elapsed time', () => {
    const { state, rounds } = run([
      startEvent(t(9, 10), { subjectId: 's1' }),
      { type: 'stop', at: t(10, 40), profile: 'balanced' },
    ]);
    expect(state).toEqual(idleState());
    expect(rounds).toEqual([
      {
        id: 'r1',
        createdAt: t(10, 40),
        mode: 'free',
        startedAt: t(9, 10),
        endedAt: t(10, 40),
        durationSec: 90 * 60,
        lostSec: 0,
        pausedSec: 0,
        status: 'completed',
        profile: 'balanced',
        protected: true,
        subjectId: 's1',
        day: '2026-12-18',
      },
    ]);
  });

  it('counts sleep time in free mode (K6)', () => {
    const { rounds } = run([
      startEvent(t(22)),
      { type: 'stop', at: t(22) + 2 * HOUR, profile: 'balanced' },
    ]);
    expect(rounds[0]?.durationSec).toBe(7200);
  });

  it('is ignored while idle', () => {
    const idle = idleState();
    const result = reduce(idle, { type: 'stop', at: t(10), profile: 'balanced' });
    expect(result.state).toBe(idle);
    expect(result.round).toBeUndefined();
  });

  it('allows a new round afterwards and keeps them separate', () => {
    const { state, rounds } = run([
      startEvent(t(9), { roundId: 'a' }),
      { type: 'stop', at: t(9, 30), profile: 'balanced' },
      startEvent(t(10), { roundId: 'b' }),
    ]);
    expect(rounds.map((r) => r.id)).toEqual(['a']);
    expect(state.roundId).toBe('b');
  });

  it('writes a round that crosses midnight to the day it started', () => {
    const { rounds } = run([
      startEvent(t(23, 30)),
      { type: 'stop', at: new Date(2026, 11, 19, 1, 0).getTime(), profile: 'balanced' },
    ]);
    expect(rounds[0]?.day).toBe('2026-12-18');
    expect(rounds[0]?.durationSec).toBe(90 * 60);
  });

  it('writes a round started before 04:00 to the previous day', () => {
    const { rounds } = run([
      startEvent(new Date(2026, 11, 19, 3, 30).getTime()),
      { type: 'stop', at: new Date(2026, 11, 19, 5, 0).getTime(), profile: 'balanced' },
    ]);
    expect(rounds[0]?.day).toBe('2026-12-18');
  });

  it('clamps a backwards clock to 0 seconds', () => {
    const { rounds } = run([
      startEvent(t(10)),
      { type: 'stop', at: t(9, 50), profile: 'balanced' },
    ]);
    expect(rounds[0]?.durationSec).toBe(0);
  });
});

describe('violation', () => {
  const penalty25 = 25 * 60;

  it('removes the last 25 minutes of a long round', () => {
    const { state, rounds } = run([
      startEvent(t(10)),
      {
        type: 'violation',
        at: t(11, 30),
        roundId: 'r1',
        domain: 'instagram.com',
        penaltySec: penalty25,
        profile: 'balanced',
      },
    ]);
    expect(state).toEqual(idleState());
    expect(rounds[0]).toMatchObject({
      status: 'reset',
      resetDomain: 'instagram.com',
      durationSec: 65 * 60,
      lostSec: 25 * 60,
      endedAt: t(11, 30),
    });
  });

  it('removes the whole round when it is shorter than the penalty', () => {
    const { rounds } = run([
      startEvent(t(10)),
      {
        type: 'violation',
        at: t(10, 10),
        roundId: 'r1',
        domain: 'x.com',
        penaltySec: penalty25,
        profile: 'balanced',
      },
    ]);
    expect(rounds[0]).toMatchObject({ durationSec: 0, lostSec: 10 * 60 });
  });

  it('removes everything with an infinite penalty', () => {
    const { rounds } = run([
      startEvent(t(10)),
      {
        type: 'violation',
        at: t(12),
        roundId: 'r1',
        domain: 'extension',
        penaltySec: Infinity,
        profile: 'strict',
      },
    ]);
    expect(rounds[0]).toMatchObject({
      durationSec: 0,
      lostSec: 2 * 3600,
      resetDomain: 'extension',
    });
  });

  it('keeps counted + lost equal to the elapsed time', () => {
    const { rounds } = run([
      startEvent(t(10)),
      {
        type: 'violation',
        at: t(10, 47, 13),
        roundId: 'r1',
        domain: 'x.com',
        penaltySec: penalty25,
        profile: 'balanced',
      },
    ]);
    const round = rounds[0];
    expect((round?.durationSec ?? 0) + (round?.lostSec ?? 0)).toBe(47 * 60 + 13);
  });

  it('measures the penalty up to the violation time, not up to when it is processed', () => {
    // Round starts 10:00, the warning runs out at 10:30, the site tab is closed and only
    // processes the event at 12:00. The reducer never sees 12:00, so E must be 30 min.
    const { rounds } = run([
      startEvent(t(10)),
      {
        type: 'violation',
        at: t(10, 30),
        roundId: 'r1',
        domain: 'instagram.com',
        penaltySec: penalty25,
        profile: 'balanced',
      },
    ]);
    expect(rounds[0]).toMatchObject({
      endedAt: t(10, 30),
      durationSec: 5 * 60,
      lostSec: 25 * 60,
    });
    expect((rounds[0]?.durationSec ?? 0) + (rounds[0]?.lostSec ?? 0)).toBe(30 * 60);
  });

  it('is ignored when the round id does not match', () => {
    const running = reduce(idleState(), startEvent(t(10))).state;
    const result = reduce(running, {
      type: 'violation',
      at: t(10, 30),
      roundId: 'other',
      domain: 'instagram.com',
      penaltySec: penalty25,
      profile: 'balanced',
    });
    expect(result.state).toBe(running);
    expect(result.round).toBeUndefined();
  });

  it('is ignored when idle, even with a matching id', () => {
    const { state: idle } = run([
      startEvent(t(10)),
      { type: 'stop', at: t(10, 30), profile: 'balanced' },
    ]);
    const result = reduce(idle, {
      type: 'violation',
      at: t(10, 40),
      roundId: 'r1',
      domain: 'instagram.com',
      penaltySec: penalty25,
      profile: 'balanced',
    });
    expect(result.state).toBe(idle);
    expect(result.round).toBeUndefined();
  });

  it('is ignored during a break', () => {
    const onBreak: ActiveState = {
      phase: 'break',
      mode: 'pomodoro',
      pausedMs: 0,
      pomodoroIndex: 1,
      roundId: 'r1',
    };
    const result = reduce(onBreak, {
      type: 'violation',
      at: t(10, 30),
      roundId: 'r1',
      domain: 'instagram.com',
      penaltySec: penalty25,
      profile: 'balanced',
    });
    expect(result.state).toBe(onBreak);
    expect(result.round).toBeUndefined();
  });
});

describe('computePenalty', () => {
  it('uses min(elapsed, penalty)', () => {
    expect(computePenalty(3600, 1500)).toEqual({ lostSec: 1500, countedSec: 2100 });
    expect(computePenalty(600, 1500)).toEqual({ lostSec: 600, countedSec: 0 });
    expect(computePenalty(1500, 1500)).toEqual({ lostSec: 1500, countedSec: 0 });
    expect(computePenalty(0, 1500)).toEqual({ lostSec: 0, countedSec: 0 });
    expect(computePenalty(3600, Infinity)).toEqual({ lostSec: 3600, countedSec: 0 });
  });
});

describe('pause and resume (K2)', () => {
  const stop = (at: number): TimerEvent => ({ type: 'stop', at, profile: 'balanced' });
  const violation = (at: number, penaltySec = 25 * 60): TimerEvent => ({
    type: 'violation',
    at,
    roundId: 'r1',
    domain: 'instagram.com',
    penaltySec,
    profile: 'balanced',
  });
  const pausedAt = (pauseAt: number) =>
    run([startEvent(t(10)), { type: 'pause', at: pauseAt }]).state;

  it('pause freezes the counted time, however late it is read', () => {
    const paused = pausedAt(t(10, 20));
    expect(paused).toMatchObject({ phase: 'paused', pauseStartedAt: t(10, 20), pausedMs: 0 });
    expect(elapsedSec(paused, t(10, 20))).toBe(20 * 60);
    expect(elapsedSec(paused, t(10, 50))).toBe(20 * 60);
    expect(elapsedSec(paused, t(10) + 5 * HOUR)).toBe(20 * 60); // sleep while paused
  });

  it('resume continues from the frozen time and drops the paused time', () => {
    const { state } = run([
      startEvent(t(10)),
      { type: 'pause', at: t(10, 20) },
      { type: 'resume', at: t(10, 50) },
    ]);
    expect(state).toMatchObject({ phase: 'focus', pausedMs: 30 * MIN });
    expect(state.pauseStartedAt).toBeUndefined();
    expect(elapsedSec(state, t(10, 50))).toBe(20 * 60);
    expect(elapsedSec(state, t(11, 0))).toBe(30 * 60);
  });

  it('adds up several pauses', () => {
    const { state } = run([
      startEvent(t(10)),
      { type: 'pause', at: t(10, 10) },
      { type: 'resume', at: t(10, 20) }, // 10 min paused
      { type: 'pause', at: t(10, 30) },
      { type: 'resume', at: t(10, 35) }, // 5 min paused
    ]);
    expect(state.pausedMs).toBe(15 * MIN);
    expect(elapsedSec(state, t(10, 45))).toBe(30 * 60); // 45 min wall clock - 15 min paused
  });

  it('stop after a resume records counted and paused time', () => {
    const { state, rounds } = run([
      startEvent(t(10)),
      { type: 'pause', at: t(10, 20) },
      { type: 'resume', at: t(10, 50) },
      stop(t(11, 0)),
    ]);
    expect(state).toEqual(idleState());
    expect(rounds[0]).toMatchObject({
      status: 'completed',
      durationSec: 30 * 60,
      pausedSec: 30 * 60,
      lostSec: 0,
      endedAt: t(11, 0),
    });
  });

  it('stop while paused saves the round, including the pause that is still going on', () => {
    const { state, rounds } = run([
      startEvent(t(10)),
      { type: 'pause', at: t(10, 20) },
      stop(t(11, 0)),
    ]);
    expect(state).toEqual(idleState());
    expect(rounds[0]).toMatchObject({
      status: 'completed',
      durationSec: 20 * 60,
      pausedSec: 40 * 60,
      endedAt: t(11, 0),
    });
  });

  it('keeps counted + paused equal to the wall clock time', () => {
    const { rounds } = run([
      startEvent(t(10)),
      { type: 'pause', at: t(10, 7, 30) },
      { type: 'resume', at: t(10, 12, 30) },
      { type: 'pause', at: t(10, 20) },
      stop(t(10, 45)),
    ]);
    const round = rounds[0];
    expect((round?.durationSec ?? 0) + (round?.pausedSec ?? 0)).toBe(45 * 60);
  });

  it('a new round after a pause starts clean', () => {
    const { state } = run([
      startEvent(t(10)),
      { type: 'pause', at: t(10, 10) },
      stop(t(10, 20)),
      startEvent(t(11), { roundId: 'r2' }),
    ]);
    expect(state).toMatchObject({ phase: 'focus', pausedMs: 0, roundId: 'r2' });
    expect(state.pauseStartedAt).toBeUndefined();
  });

  it('ignores a violation while paused: protection is off', () => {
    const paused = pausedAt(t(10, 20));
    const result = reduce(paused, violation(t(10, 40)));
    expect(result.state).toBe(paused);
    expect(result.round).toBeUndefined();
  });

  it('ignores pause when idle or already paused, and resume when not paused', () => {
    const idle = idleState();
    expect(reduce(idle, { type: 'pause', at: t(10) }).state).toBe(idle);
    expect(reduce(idle, { type: 'resume', at: t(10) }).state).toBe(idle);

    const paused = pausedAt(t(10, 20));
    expect(reduce(paused, { type: 'pause', at: t(10, 30) }).state).toBe(paused);

    const running = reduce(idleState(), startEvent(t(10))).state;
    expect(reduce(running, { type: 'resume', at: t(10, 30) }).state).toBe(running);
  });

  it('a violation does not count paused time in E (penalty shorter than the round)', () => {
    // 10:00 start, paused 10:10-10:40, violation 11:10. Counted = 10 + 30 = 40 min.
    const { rounds } = run([
      startEvent(t(10)),
      { type: 'pause', at: t(10, 10) },
      { type: 'resume', at: t(10, 40) },
      violation(t(11, 10)),
    ]);
    expect(rounds[0]).toMatchObject({
      status: 'reset',
      durationSec: 15 * 60,
      lostSec: 25 * 60,
      pausedSec: 30 * 60,
    });
    expect((rounds[0]?.durationSec ?? 0) + (rounds[0]?.lostSec ?? 0)).toBe(40 * 60);
  });

  it('a violation does not count paused time in E (round shorter than the penalty)', () => {
    // 10:00 start, paused 10:05-11:00, violation 11:10. Counted = 5 + 10 = 15 min < 25 min.
    const { rounds } = run([
      startEvent(t(10)),
      { type: 'pause', at: t(10, 5) },
      { type: 'resume', at: t(11, 0) },
      violation(t(11, 10)),
    ]);
    expect(rounds[0]).toMatchObject({ durationSec: 0, lostSec: 15 * 60, pausedSec: 55 * 60 });
  });

  it('measures a late violation up to its own time even after pauses', () => {
    // The warning ran out at 10:30, processed much later. Pause 10:10-10:20 is before it.
    const { rounds } = run([
      startEvent(t(10)),
      { type: 'pause', at: t(10, 10) },
      { type: 'resume', at: t(10, 20) },
      violation(t(10, 30)),
    ]);
    expect(rounds[0]).toMatchObject({ durationSec: 0, lostSec: 20 * 60, pausedSec: 10 * 60 });
  });

  it('a clock that goes backwards never makes the paused time negative', () => {
    const { state } = run([
      startEvent(t(10)),
      { type: 'pause', at: t(10, 30) },
      { type: 'resume', at: t(10, 20) },
    ]);
    expect(state.pausedMs).toBe(0);
  });

  it('writes a round paused across midnight to the day it started', () => {
    const { rounds } = run([
      startEvent(t(23, 0)),
      { type: 'pause', at: t(23, 30) },
      stop(new Date(2026, 11, 19, 1, 0).getTime()),
    ]);
    expect(rounds[0]).toMatchObject({
      day: '2026-12-18',
      durationSec: 30 * 60,
      pausedSec: 90 * 60,
    });
  });
});
