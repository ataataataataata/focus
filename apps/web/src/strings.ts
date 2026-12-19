/**
 * Every user-facing text lives here (K36: English only, no i18n library).
 * Source: the English column of docs/DESIGN.md section 2.
 * Number and date formatting helpers are added later, with the screens that use them.
 */
export const strings = {
  appName: 'Focus',
  nav: {
    label: 'Main',
    home: 'Home',
    history: 'History',
    settings: 'Settings',
  },
  timer: {
    start: 'Start',
    pause: 'Pause',
    resume: 'Resume',
    stop: 'Stop',
    confirmStop: 'Press again to stop',
    break: 'Break',
    skip: 'Skip',
    mode: { free: 'Free', pomodoro: 'Pomodoro' },
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit fullscreen',
    saveFailed: "Couldn't save session",
    retry: 'Retry',
    otherTab: 'Timer is open in another tab',
    useThisTab: 'Use this tab',
  },
  keys: {
    space: 'Space',
    esc: 'Esc',
  },
  status: {
    focusing: 'Focusing',
    paused: 'Paused',
  },
  home: {
    today: 'Today',
    todaysSessions: "Today's sessions",
    subjectNone: 'General',
    last12Weeks: 'Last 12 weeks',
    viewAll: 'View all →',
  },
  extension: {
    missing: 'Protection off · Install extension',
    disconnected: 'Extension disconnected',
    connected: 'connected',
  },
  overlay: {
    title: 'Distracting site',
    instruction: 'Close this tab to keep your session.',
    closeTab: 'Close tab',
  },
  history: {
    title: 'History',
    empty: 'No sessions yet',
    months: 'Months',
    less: 'Less',
    more: 'More',
  },
  settings: {
    title: 'Settings',
    distractions: 'Distracting sites',
    addSite: 'Add site',
    resetDefaults: 'Reset to defaults',
    locked: 'Locked while a session is running',
    saved: 'Saved',
    exportJson: 'Export (JSON)',
    strictness: 'Strictness',
    profiles: { light: 'Light', balanced: 'Balanced', strict: 'Strict' },
  },
} as const;
