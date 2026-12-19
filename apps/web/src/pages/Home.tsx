import { elapsedSec } from '@focus/core';
import { useCallback, useEffect, useRef } from 'react';
import { useNow } from '../hooks/useNow';
import { useTwoPressStop } from '../hooks/useTwoPressStop';
import { formatClock, spokenDuration } from '../format';
import { strings } from '../strings';
import { selectFocusing, selectPaused, selectSessionOpen, useTimer } from '../timer';

const base =
  'rounded-control h-12 shrink-0 border px-6 text-md font-medium whitespace-nowrap transition-colors duration-(--t-fast) ease-app disabled:cursor-not-allowed disabled:opacity-40';

// One main action, one calm secondary, one quiet Stop. Color says what a button does:
// green moves forward, Stop turns red only when it is about to end the session.
const look = {
  primary: 'border-accent bg-accent text-bg hover:bg-accent/90',
  secondary: 'border-border-strong bg-surface text-text hover:bg-surface-2',
  quiet: 'text-text-2 hover:text-danger border-transparent',
  quietArmed: 'border-danger bg-danger/10 text-danger hover:bg-danger/15',
} as const;

/** Keyboard hint inside a button. Screen readers get the key from the page, not the label. */
function Key({ children }: { children: string }) {
  return (
    <span
      aria-hidden="true"
      className="rounded-cell text-xs ml-2.5 border border-current px-1.5 py-px opacity-60 max-sm:hidden"
    >
      {children}
    </span>
  );
}

/** The clock with a quieter colon, so the digits are what you read. */
function ClockFace({ text }: { text: string }) {
  return text.split(':').map((part, index) => (
    <span key={index}>
      {index > 0 && <span className="text-muted">:</span>}
      {part}
    </span>
  ));
}

/** The timer, centered. Start, Pause and Resume share one button so focus stays put. */
export function Home() {
  const active = useTimer((s) => s.active);
  const pending = useTimer((s) => s.pending);
  const counting = useTimer(selectFocusing);
  const paused = useTimer(selectPaused);
  const open = useTimer(selectSessionOpen);
  const { start, pause, resume, stop, retrySave } = useTimer.getState();
  const now = useNow(counting);
  const primary = useRef<HTMLButtonElement>(null);

  const onStop = useCallback(() => {
    // After Stop the second button disappears; keep the keyboard on the main button.
    void stop().then(() => primary.current?.focus());
  }, [stop]);
  const { armed, press: pressStop } = useTwoPressStop(onStop, open);

  const togglePause = useCallback(() => (paused ? resume() : pause()), [paused, pause, resume]);

  // Space pauses or resumes, Esc stops (with its confirmation press).
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (event.key === 'Escape') {
        pressStop();
      } else if (event.key === ' ') {
        // On a focused button Space already clicks it; handling it here too would count twice.
        if (event.target instanceof HTMLButtonElement || event.target instanceof HTMLAnchorElement)
          return;
        event.preventDefault();
        togglePause();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, pressStop, togglePause]);

  const elapsed = elapsedSec(active, now);
  const primaryLabel = !open
    ? strings.timer.start
    : paused
      ? strings.timer.resume
      : strings.timer.pause;
  const primaryAction = !open ? start : togglePause;
  const primaryKey = open ? strings.keys.space : undefined;
  const primaryLook = counting ? look.secondary : look.primary;

  return (
    // The group is pulled up by half the top bar on desktop, so it sits in the middle of the
    // window and not just in the space under the bar. On mobile the bar and the bottom
    // navigation balance each other, so no shift is needed.
    <section className="flex min-h-[calc(100dvh-3.5rem-4rem)] flex-col items-center justify-center max-sm:min-h-[calc(100dvh-3.5rem-4rem-3.5rem)] sm:-translate-y-7">
      <h1 className="sr-only">{strings.nav.home}</h1>
      {/* The negative margins trim the empty line space above and below Geist's digits
          (0.12em and 0.115em), so the digits themselves are what gets centered. */}
      <p className={`text-timer tabular -my-[0.12em] text-text text-center whitespace-nowrap`}>
        <ClockFace text={formatClock(open ? elapsed : 0, !open)} />
      </p>
      {/* Read out once a minute instead of every second. */}
      <p className="sr-only" aria-live="polite">
        {open ? spokenDuration(elapsed) : ''}
      </p>
      <div className="mt-[clamp(24px,4vw,56px)] flex w-full max-w-[420px] justify-center gap-3 transition-opacity duration-(--t-base) ease-app group-data-[hide-controls=true]/chrome:opacity-0 group-data-[hide-controls=true]/chrome:duration-(--t-slow)">
        <button
          ref={primary}
          type="button"
          onClick={primaryAction}
          disabled={pending !== undefined}
          className={`${base} ${primaryLook}`}
        >
          {primaryLabel}
          {primaryKey && <Key>{primaryKey}</Key>}
        </button>
        {open && (
          <button
            type="button"
            onClick={pressStop}
            className={`${base} ${armed ? look.quietArmed : look.quiet}`}
          >
            {armed ? strings.timer.confirmStop : strings.timer.stop}
            {!armed && <Key>{strings.keys.esc}</Key>}
          </button>
        )}
      </div>
      {pending && (
        <p role="alert" className="text-danger mt-6 text-sm">
          {strings.timer.saveFailed} ·{' '}
          <button
            type="button"
            onClick={() => void retrySave()}
            className="rounded-control min-h-11 underline"
          >
            {strings.timer.retry}
          </button>
        </p>
      )}
    </section>
  );
}
