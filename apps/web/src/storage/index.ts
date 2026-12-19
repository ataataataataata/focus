import type { Storage } from '@focus/core';
import { DexieStorage } from './DexieStorage';

// The one instance the app uses. Components see the `Storage` type, never Dexie.
export const storage: Storage = new DexieStorage();
export { requestPersistence } from './requestPersistence';
