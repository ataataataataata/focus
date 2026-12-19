import type { ActiveState, DistractionEvent, Round, Settings, Subject } from './models';

/** Full backup file (PLAN section 6). */
export interface Backup {
  app: 'focus';
  schemaVersion: number;
  exportedAt: number;
  rounds: Round[];
  events: DistractionEvent[];
  subjects: Subject[];
  settings: Settings | undefined;
}

/**
 * The only way the app reads or writes data (K31). Components and stores never
 * import a database library directly, so a cloud backend can replace the local one later.
 *
 * Rounds and events are append-only (K8): there is deliberately no update or delete
 * method for them. `wipe` is the single exception ("Delete all data").
 */
export interface Storage {
  appendRound(round: Round): Promise<void>;
  appendEvent(event: DistractionEvent): Promise<void>;
  /** Rounds whose `startedAt` is in [fromMs, toMs), oldest first. */
  listRounds(fromMs: number, toMs: number): Promise<Round[]>;

  /** `undefined` when nothing has been saved yet. */
  getActive(): Promise<ActiveState | undefined>;
  setActive(state: ActiveState): Promise<void>;

  /** `undefined` when nothing has been saved yet; callers fall back to defaults. */
  getSettings(): Promise<Settings | undefined>;
  setSettings(settings: Settings): Promise<void>;

  exportAll(): Promise<Backup>;
  /** Removes every record. Callers must confirm with the user first. */
  wipe(): Promise<void>;
}
