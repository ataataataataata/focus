// Data model from docs/PLAN.md section 6. Pure types: no DOM, no browser APIs.

export type Mode = 'free' | 'pomodoro';
export type Profile = 'light' | 'balanced' | 'strict';
export type Phase = 'idle' | 'focus' | 'paused' | 'break';
export type RoundStatus = 'completed' | 'stopped_early' | 'reset';

/** A finished session. Records are append-only (K8). */
export interface Round {
  id: string; // uuid
  createdAt: number;
  mode: Mode;
  startedAt: number; // ms epoch
  endedAt: number;
  durationSec: number; // counted time, after any penalty and without paused time
  pausedSec: number; // total paused time, 0 when never paused
  lostSec: number; // removed by a violation, otherwise 0
  status: RoundStatus;
  resetDomain?: string; // "instagram.com" | "extension"
  subjectId?: string; // missing means "General"
  profile: Profile;
  protected: boolean; // was the extension connected when the round started
  day: string; // "2026-12-18", local time, 04:00 day boundary
}

/** One warning shown to the user. Append-only (K8). */
export interface DistractionEvent {
  id: string;
  createdAt: number;
  roundId: string;
  domain: string;
  at: number;
  outcome: 'closed' | 'violation';
}

/** The single record describing what the timer is doing right now. */
export interface ActiveState {
  phase: Phase;
  mode: Mode;
  roundId?: string;
  startedAt?: number;
  pauseStartedAt?: number; // only while paused
  pausedMs: number; // total of the pauses that already ended
  plannedSec?: number; // pomodoro focus or break length
  breakKind?: 'short' | 'long';
  pomodoroIndex: number; // 0..3, decides when the long break comes
  subjectId?: string;
  protected?: boolean;
}

export interface Subject {
  id: string;
  name: string;
  color: string;
  archived: boolean;
  createdAt: number;
}

export interface Settings {
  schemaVersion: 1;
  defaultMode: Mode;
  pomodoro: { focusMin: number; shortMin: number; longMin: number; longEvery: number };
  profile: Profile;
  distractions: string[];
  lastSubjectId?: string;
}
