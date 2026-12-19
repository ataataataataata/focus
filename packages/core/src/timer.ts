import { dayKey } from './day';
import type { ActiveState, Mode, Profile, Round } from './models';

/*
 * The timer state machine. Pure: it never reads the clock. Every event carries `at`
 * (when it happened) and ids come from the caller, so results depend only on the inputs.
 *
 * Time is never accumulated by a ticking timer. Counted time is always computed from
 * timestamps: `at - startedAt - pausedMs`. A pause stores when it began (`pauseStartedAt`);
 * resuming adds the length of that pause to `pausedMs`. So reloads, sleep and throttled
 * background tabs cannot make the time drift.
 *
 * A paused round behaves like a break (K2): the counted time is frozen, the extension is
 * off and a violation does nothing.
 *
 * Only the free mode is implemented: idle -> focus <-> paused -> idle. Pomodoro adds events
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

export interface PauseEvent {
  type: 'pause';
  at: number;
}

export interface ResumeEvent {
  type: 'resume';
  at: number;
}

export interface StopEvent {
  type: 'stop';
  at: number;
  profile: Profile;
}

/**
 * A distraction warning ran out. `at` is when the warning ran out, which can be long
 * before the site processes it (for example the site tab was closed). The penalty is
 * always measured up to `at`, never up to "now", and never counts paused time.
 */
export interface ViolationEvent {
  type: 'violation';
  at: number;
  roundId: string;
  domain: string;
  penaltySec: number; // Infinity removes the whole round
  profile: Profile;
}

export type TimerEvent = StartEvent | PauseEvent | ResumeEvent | StopEvent | ViolationEvent;

export interface Transition {
  state: ActiveState;
  /** Set when a round ended and must be saved. */
  round?: Round;
}

export function idleState(mode: Mode = 'free'): ActiveState {
  return { phase: 'idle', mode, pausedMs: 0, pomodoroIndex: 0 };
}

/**
 * Counted seconds of the current round, without paused time. While paused it stays frozen
 * at the moment the pause began, however late `now` is. 0 when idle or when the clock went
 * backwards.
 */
export function elapsedSec(state: ActiveState, now: number): number {
  if (!isRunning(state)) return 0;
  const until = state.phase === 'paused' ? (state.pauseStartedAt ?? now) : now;
  return Math.max(0, Math.floor((until - state.startedAt - state.pausedMs) / 1000));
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
 * while running, pause while paused, a violation for another round or while paused) leave
 * the state unchanged, so double clicks and races between tabs or the extension are harmless.
 */
export function reduce(state: ActiveState, event: TimerEvent): Transition {
  switch (event.type) {
    case 'start':
      return start(state, event);
    case 'pause':
      return pause(state, event);
    case 'resume':
      return resume(state, event);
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
      pausedMs: 0,
      pomodoroIndex: state.pomodoroIndex,
      protected: event.protected,
      ...(event.subjectId !== undefined && { subjectId: event.subjectId }),
      ...(event.plannedSec !== undefined && { plannedSec: event.plannedSec }),
    },
  };
}

function pause(state: ActiveState, event: PauseEvent): Transition {
  if (!isRunning(state) || state.phase !== 'focus') return { state };
  return { state: { ...state, phase: 'paused', pauseStartedAt: event.at } };
}

function resume(state: ActiveState, event: ResumeEvent): Transition {
  if (!isRunning(state) || state.phase !== 'paused') return { state };
  const { pauseStartedAt: began, ...rest } = state;
  return {
    state: {
      ...rest,
      phase: 'focus',
      pausedMs: state.pausedMs + Math.max(0, event.at - (began ?? event.at)),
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
    round: buildRound(
      state,
      event.at,
      event.profile,
      'completed',
      counted,
      0,
      pausedSec(state, event.at),
    ),
  };
}

function violate(state: ActiveState, event: ViolationEvent): Transition {
  // Paused means protection is off, so there is nothing to violate.
  if (!isRunning(state) || state.phase !== 'focus' || state.roundId !== event.roundId) {
    return { state };
  }
  const { lostSec, countedSec } = computePenalty(elapsedSec(state, event.at), event.penaltySec);
  return {
    state: backToIdle(state),
    round: buildRound(
      state,
      event.at,
      event.profile,
      'reset',
      countedSec,
      lostSec,
      pausedSec(state, event.at),
      event.domain,
    ),
  };
}

/** A round that is on (running or paused) and has the fields every calculation needs. */
type RunningState = ActiveState & { phase: 'focus' | 'paused'; roundId: string; startedAt: number };

function isRunning(state: ActiveState): state is RunningState {
  return (
    (state.phase === 'focus' || state.phase === 'paused') &&
    state.roundId !== undefined &&
    state.startedAt !== undefined
  );
}

/** Whole seconds spent paused, including a pause that is still going on at `at`. */
function pausedSec(state: RunningState, at: number): number {
  const current = state.phase === 'paused' ? Math.max(0, at - (state.pauseStartedAt ?? at)) : 0;
  return Math.floor((state.pausedMs + current) / 1000);
}

function backToIdle(state: ActiveState): ActiveState {
  return { phase: 'idle', mode: state.mode, pausedMs: 0, pomodoroIndex: state.pomodoroIndex };
}

function buildRound(
  state: RunningState,
  endedAt: number,
  profile: Profile,
  status: Round['status'],
  durationSec: number,
  lostSec: number,
  pausedTotalSec: number,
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
    pausedSec: pausedTotalSec,
    status,
    profile,
    protected: state.protected ?? false,
    day: dayKey(state.startedAt),
    ...(resetDomain !== undefined && { resetDomain }),
    ...(state.subjectId !== undefined && { subjectId: state.subjectId }),
  };
}
