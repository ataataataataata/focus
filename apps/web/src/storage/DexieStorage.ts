import type {
  ActiveState,
  Backup,
  DistractionEvent,
  Round,
  Settings,
  Storage,
  Subject,
} from '@focus/core';
import Dexie, { type Table } from 'dexie';

// `active` and `settings` hold one record each, stored under this fixed key.
const SINGLE = 'current';
const SCHEMA_VERSION = 1;

class FocusDb extends Dexie {
  rounds!: Table<Round, string>;
  events!: Table<DistractionEvent, string>;
  subjects!: Table<Subject, string>;
  active!: Table<ActiveState, string>;
  settings!: Table<Settings, string>;

  constructor(name: string) {
    super(name);
    // An empty key path ('') means the key is given separately (out-of-line).
    this.version(SCHEMA_VERSION).stores({
      rounds: 'id, startedAt',
      events: 'id, roundId',
      subjects: 'id',
      active: '',
      settings: '',
    });
  }
}

/**
 * The only file that imports Dexie (K31). Rounds and events are append-only: there is
 * no update or delete path, and adding an id that already exists keeps the first record.
 */
export class DexieStorage implements Storage {
  private readonly db: FocusDb;

  constructor(databaseName = 'focus') {
    this.db = new FocusDb(databaseName);
  }

  appendRound(round: Round): Promise<void> {
    return this.addOnce(this.db.rounds, round);
  }

  appendEvent(event: DistractionEvent): Promise<void> {
    return this.addOnce(this.db.events, event);
  }

  async listRounds(fromMs: number, toMs: number): Promise<Round[]> {
    return this.db.rounds.where('startedAt').between(fromMs, toMs, true, false).sortBy('startedAt');
  }

  getActive(): Promise<ActiveState | undefined> {
    return this.db.active.get(SINGLE);
  }

  async setActive(state: ActiveState): Promise<void> {
    await this.db.active.put(state, SINGLE);
  }

  getSettings(): Promise<Settings | undefined> {
    return this.db.settings.get(SINGLE);
  }

  async setSettings(settings: Settings): Promise<void> {
    await this.db.settings.put(settings, SINGLE);
  }

  exportAll(): Promise<Backup> {
    const { rounds, events, subjects, settings } = this.db;
    // One read transaction so the backup is a consistent snapshot.
    return this.db.transaction('r', [rounds, events, subjects, settings], async () => ({
      app: 'focus',
      schemaVersion: SCHEMA_VERSION,
      exportedAt: Date.now(),
      rounds: await rounds.orderBy('startedAt').toArray(),
      events: await events.toArray(),
      subjects: await subjects.toArray(),
      settings: await settings.get(SINGLE),
    }));
  }

  async wipe(): Promise<void> {
    await this.db.transaction('rw', this.db.tables, async () => {
      await Promise.all(this.db.tables.map((table) => table.clear()));
    });
  }

  /**
   * Check and add in one transaction, so two tabs writing the same id at once cannot
   * both pass the check. The second call is a no-op.
   */
  private addOnce<T extends { id: string }>(table: Table<T, string>, record: T): Promise<void> {
    return this.db.transaction('rw', table, async () => {
      if ((await table.get(record.id)) === undefined) await table.add(record);
    });
  }
}
