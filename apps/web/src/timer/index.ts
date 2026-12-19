import { requestPersistence, storage } from '../storage';
import { createTimerStore } from './timerStore';

// The one timer the app uses. Tests build their own with `createTimerStore`.
export const useTimer = createTimerStore({
  storage,
  now: () => Date.now(),
  newId: () => crypto.randomUUID(),
  requestPersistence: () => requestPersistence(),
});
export { selectFocusing, selectPaused, selectSessionOpen } from './timerStore';
