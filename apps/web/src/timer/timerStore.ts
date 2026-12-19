import {
  dayBounds,
  idleState,
  reduce,
  type ActiveState,
  type Profile,
  type Round,
  type Storage,
} from '@focus/core';
import { create } from 'zustand';

// Strictness profiles arrive in v1 (M5). v0 is always Balanced.
const PROFILE: Profile = 'balanced';

export interface TimerDeps {
  storage: Storage;
  now: () => number;
  newId: () => string;
  requestPersistence: () => Promise<unknown>;
}

/** A round that ended but could not be saved yet. Kept so nothing is lost. */
export interface PendingSave {
  round: Round;
  next: ActiveState;
}

export interface TimerStore {
  active: ActiveState;
  /** Set when saving failed. The round is not lost: the user can retry. */
  pending: PendingSave | undefined;
  /** Counted seconds of today's saved rounds. */
  todaySec: number;
  start: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => Promise<void>;
  retrySave: () => Promise<void>;
  loadToday: () => Promise<void>;
}

/** Counting right now. */
export const selectFocusing = (s: TimerStore): boolean =>
  s.active.phase === 'focus' && s.pending === undefined;

/** Frozen by Pause (K2). The round is still open. */
export const selectPaused = (s: TimerStore): boolean =>
  s.active.phase === 'paused' && s.pending === undefined;

/** A round is open: counting or paused. */
export const selectSessionOpen = (s: TimerStore): boolean =>
  (s.active.phase === 'focus' || s.active.phase === 'paused') && s.pending === undefined;

export function createTimerStore(deps: TimerDeps) {
  let saving = false; // blocks a second save while one is in flight

  /** Written in the background. The timer works from memory even if this fails. */
  function persistActive(state: ActiveState): void {
    deps.storage.setActive(state).catch((error: unknown) => {
      console.error('Could not save the running state', error);
    });
  }

  return create<TimerStore>()((set, get) => {
    /**
     * Save first, only then go back to idle. If saving fails the active state (and so the
     * elapsed time) stays as it is and the round waits in `pending`. `appendRound` is
     * idempotent, so a retry after a half-finished save cannot duplicate the round.
     */
    async function commit(pending: PendingSave): Promise<void> {
      if (saving) return;
      saving = true;
      try {
        await deps.storage.appendRound(pending.round);
        await deps.storage.setActive(pending.next);
        set({ active: pending.next, pending: undefined });
      } catch (error) {
        console.error('Could not save the session', error);
        set({ pending });
        return;
      } finally {
        saving = false;
      }
      await get().loadToday();
    }

    return {
      active: idleState(),
      pending: undefined,
      todaySec: 0,

      start() {
        const { active, pending } = get();
        if (pending) return;
        const result = reduce(active, {
          type: 'start',
          at: deps.now(),
          roundId: deps.newId(),
          mode: 'free',
          protected: false,
        });
        if (result.state === active) return;
        set({ active: result.state });
        void deps.requestPersistence();
        // Only reload recovery is lost if this write fails.
        persistActive(result.state);
      },

      pause() {
        const { active, pending } = get();
        if (pending) return;
        const result = reduce(active, { type: 'pause', at: deps.now() });
        if (result.state === active) return;
        set({ active: result.state });
        persistActive(result.state);
      },

      resume() {
        const { active, pending } = get();
        if (pending) return;
        const result = reduce(active, { type: 'resume', at: deps.now() });
        if (result.state === active) return;
        set({ active: result.state });
        persistActive(result.state);
      },

      async stop() {
        const { active, pending } = get();
        if (pending) return;
        const result = reduce(active, { type: 'stop', at: deps.now(), profile: PROFILE });
        if (!result.round) return;
        await commit({ round: result.round, next: result.state });
      },

      async retrySave() {
        const { pending } = get();
        if (pending) await commit(pending);
      },

      async loadToday() {
        try {
          const { startMs, endMs } = dayBounds(deps.now());
          const rounds = await deps.storage.listRounds(startMs, endMs);
          set({ todaySec: rounds.reduce((sum, r) => sum + r.durationSec, 0) });
        } catch (error) {
          console.error("Could not load today's total", error);
        }
      },
    };
  });
}
