import { elapsedSec } from '@focus/core';
import { useCallback, useEffect, useRef } from 'react';
import { useNow } from '../hooks/useNow';
import { useTwoPressStop } from '../hooks/useTwoPressStop';
import { formatClock, spokenDuration } from '../format';
import { strings } from '../strings';
import { selectFocusing, selectPaused, selectSessionOpen, useTimer } from '../timer';

const buttonClass =
  'rounded-control bg-surface text-text hover:bg-surface-2 h-14 w-full max-w-[200px] flex-1 border transition-colors duration-(--t-fast) ease-app disabled:cursor-not-allowed disabled:opacity-40';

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
  // Start and Resume carry the accent border; Pause does not.
  const primaryBorder = counting ? 'border-border-strong' : 'border-accent';

  return (
    <section className="flex min-h-[calc(100dvh-3.5rem-4rem)] flex-col items-center justify-center gap-8 max-sm:min-h-[calc(100dvh-3.5rem-4rem-3.5rem)]">
      <h1 className="sr-only">{strings.nav.home}</h1>
      <p className={`text-timer tabular text-center ${paused ? 'text-text-2' : 'text-text'}`}>
        {formatClock(open ? elapsed : 0, !open)}
      </p>
      {/* Read out once a minute instead of every second. */}
      <p className="sr-only" aria-live="polite">
        {open ? spokenDuration(elapsed) : ''}
      </p>
      <div className="flex w-full max-w-[420px] justify-center gap-3 transition-opacity duration-(--t-base) ease-app group-data-[hide-controls=true]/chrome:opacity-0 group-data-[hide-controls=true]/chrome:duration-(--t-slow)">
        <button
          ref={primary}
          type="button"
          onClick={primaryAction}
          disabled={pending !== undefined}
          className={`${buttonClass} ${primaryBorder}`}
        >
          {primaryLabel}
        </button>
        {open && (
          <button
            type="button"
            onClick={pressStop}
            className={`${buttonClass} border-border-strong`}
          >
            {armed ? strings.timer.confirmStop : strings.timer.stop}
          </button>
        )}
      </div>
      {pending && (
        <p role="alert" className="text-danger text-sm">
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
