import { describe, expect, expectTypeOf, it } from 'vitest';
import type { DistractionEvent, Round } from './models';

describe('data model', () => {
  it('Round matches PLAN section 6', () => {
    expectTypeOf<keyof Round>().toEqualTypeOf<
      | 'id'
      | 'createdAt'
      | 'mode'
      | 'startedAt'
      | 'endedAt'
      | 'durationSec'
      | 'pausedSec'
      | 'lostSec'
      | 'status'
      | 'resetDomain'
      | 'subjectId'
      | 'profile'
      | 'protected'
      | 'day'
    >();
    expectTypeOf<Round['status']>().toEqualTypeOf<'completed' | 'stopped_early' | 'reset'>();
  });

  it('DistractionEvent matches PLAN section 6', () => {
    expectTypeOf<keyof DistractionEvent>().toEqualTypeOf<
      'id' | 'createdAt' | 'roundId' | 'domain' | 'at' | 'outcome'
    >();
    expectTypeOf<DistractionEvent['outcome']>().toEqualTypeOf<'closed' | 'violation'>();
  });

  it('a minimal free-mode round can be written', () => {
    const round: Round = {
      id: 'r1',
      createdAt: 1,
      mode: 'free',
      startedAt: 1,
      endedAt: 61_000,
      durationSec: 60,
      pausedSec: 0,
      lostSec: 0,
      status: 'stopped_early',
      profile: 'balanced',
      protected: false,
      day: '2026-12-18',
    };
    expect(round.durationSec).toBe(60);
  });
});
