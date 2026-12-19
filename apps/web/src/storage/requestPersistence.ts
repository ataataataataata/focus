/**
 * Asks the browser not to clear our data on its own (PLAN section 5.6). Call it when the
 * first round starts. Never throws: the app works the same if the browser says no.
 *
 * The manager is a parameter so tests do not need a real browser.
 */
export async function requestPersistence(
  manager: Pick<StorageManager, 'persist' | 'persisted'> | undefined = globalThis.navigator
    ?.storage,
): Promise<boolean> {
  if (manager === undefined) return false;
  try {
    if (await manager.persisted()) return true;
    return await manager.persist();
  } catch {
    return false;
  }
}
