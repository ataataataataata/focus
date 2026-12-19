import { dayKey } from './day';
import type { ActiveState, Mode, Profile, Round } from './models';

/*
 * The timer state machine. Pure: it never reads the clock. Every event carries `at`
 * (when it happened) and ids come from the caller, so results depend only on the inputs.
 *
 * Time is never accumulated. Elapsed time is always `at - startedAt`, so reloads,
 * sleep and throttled background tabs cannot make it drift.
 *
 * Only the free mode (idle <-> focus) is implemented. Pomodoro adds events
 * (time up, skip) and the `break` phase later without changing these ones.
 */

export interface StartEvent {
  type: 'start';
  at: number;
  roundId: string;
  mode: Mode;
  protected: boolean;
  subjectId?: string;
  plannedSec?: number;
}

export interface StopEvent {
  type: 'stop';
  at: number;
  profile: Profile;
}

/**
 * A distraction warning ran out. `at` is when the warning ran out, which can be long
 * before the site processes it (for example the site tab was closed). The penalty is
 * always measured up to `at`, never up to "now".
 */
export interface ViolationEvent {
  type: 'violation';
  at: number;
  roundId: string;
  domain: string;
  penaltySec: number; // Infinity removes the whole round
  profile: Profile;
}

export type TimerEvent = StartEvent | StopEvent | ViolationEvent;

export interface Transition {
  state: ActiveState;
  /** Set when a round ended and must be saved. */
  round?: Round;
}

export function idleState(mode: Mode = 'free'): ActiveState {
  return { phase: 'idle', mode, pomodoroIndex: 0 };
}

/** Whole seconds since the round started. 0 when idle or when the clock went backwards. */
export function elapsedSec(state: ActiveState, now: number): number {
  if (state.phase !== 'focus' || state.startedAt === undefined) return 0;
  return Math.max(0, Math.floor((now - state.startedAt) / 1000));
}

/** Penalty rule: remove the last `penaltySec` seconds, but never more than the round has. */
export function computePenalty(
  elapsed: number,
  penaltySec: number,
): { lostSec: number; countedSec: number } {
  const lostSec = Math.min(elapsed, penaltySec);
  return { lostSec, countedSec: elapsed - lostSec };
}

/**
 * Applies one event. Events that do not fit the current state (stop while idle, start
 * while focusing, a violation for another round) leave the state unchanged, so double
 * clicks and races between tabs or the extension are harmless.
 */
export function reduce(state: ActiveState, event: TimerEvent): Transition {
  switch (event.type) {
    case 'start':
      return start(state, event);
    case 'stop':
      return stop(state, event);
    case 'violation':
      return violate(state, event);
  }
}

function start(state: ActiveState, event: StartEvent): Transition {
  if (state.phase !== 'idle') return { state };
  return {
    state: {
      phase: 'focus',
      mode: event.mode,
      roundId: event.roundId,
      startedAt: event.at,
      pomodoroIndex: state.pomodoroIndex,
      protected: event.protected,
      ...(event.subjectId !== undefined && { subjectId: event.subjectId }),
      ...(event.plannedSec !== undefined && { plannedSec: event.plannedSec }),
    },
  };
}

function stop(state: ActiveState, event: StopEvent): Transition {
  if (!isRunning(state)) return { state };
  const counted = elapsedSec(state, event.at);
  return {
    state: backToIdle(state),
    // In free mode the user ends the round on purpose, so it counts as completed.
    // "stopped_early" only means something once Pomodoro has a planned length.
    round: buildRound(state, event.at, event.profile, 'completed', counted, 0),
  };
}

function violate(state: ActiveState, event: ViolationEvent): Transition {
  if (!isRunning(state) || state.roundId !== event.roundId) return { state };
  const { lostSec, countedSec } = computePenalty(elapsedSec(state, event.at), event.penaltySec);
  return {
    state: backToIdle(state),
    round: buildRound(state, event.at, event.profile, 'reset', countedSec, lostSec, event.domain),
  };
}

type RunningState = ActiveState & { phase: 'focus'; roundId: string; startedAt: number };

function isRunning(state: ActiveState): state is RunningState {
  return state.phase === 'focus' && state.roundId !== undefined && state.startedAt !== undefined;
}

function backToIdle(state: ActiveState): ActiveState {
  return { phase: 'idle', mode: state.mode, pomodoroIndex: state.pomodoroIndex };
}

function buildRound(
  state: RunningState,
  endedAt: number,
  profile: Profile,
  status: Round['status'],
  durationSec: number,
  lostSec: number,
  resetDomain?: string,
): Round {
  return {
    id: state.roundId,
    createdAt: endedAt,
    mode: state.mode,
    startedAt: state.startedAt,
    endedAt,
    durationSec,
    lostSec,
    status,
    profile,
    protected: state.protected ?? false,
    day: dayKey(state.startedAt),
    ...(resetDomain !== undefined && { resetDomain }),
    ...(state.subjectId !== undefined && { subjectId: state.subjectId }),
  };
}
