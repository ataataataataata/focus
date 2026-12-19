import { elapsedSec } from '@focus/core';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useIdle } from '../hooks/useIdle';
import { useNow } from '../hooks/useNow';
import { useTwoPressStop } from '../hooks/useTwoPressStop';
import { formatClock, spokenDuration } from '../format';
import { strings } from '../strings';
import { selectFocusing, useTimer } from '../timer';

const controlClass =
  'min-h-11 min-w-11 rounded-control px-4 text-sm text-text-2 transition-colors duration-(--t-fast) ease-app hover:text-text';

/** Full-screen timer shown while a session runs. Same page, not a new route. */
export function FocusScreen() {
  const focusing = useTimer(selectFocusing);
  const active = useTimer((s) => s.active);
  const stop = useTimer((s) => s.stop);
  const now = useNow(focusing);
  const idle = useIdle(focusing);
  const fullscreen = useFullscreen();

  const stopButton = useRef<HTMLButtonElement>(null);

  // The page behind becomes inert, so a focused Start button would lose focus. Move it
  // here, so the keyboard keeps working and screen readers land on the screen that matters.
  useEffect(() => {
    if (focusing) stopButton.current?.focus();
  }, [focusing]);

  const onStop = useCallback(() => void stop(), [stop]);
  const { armed, press } = useTwoPressStop(onStop, focusing);

  useEffect(() => {
    if (!focusing) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (event.key === 'Escape') {
        press();
      } else if (event.key === ' ') {
        // On a focused button, Space already clicks it. Handling it here too would count twice.
        if (event.target instanceof HTMLButtonElement) return;
        event.preventDefault();
        press();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusing, press]);

  const elapsed = elapsedSec(active, now);
  const hidden = idle ? 'opacity-0' : 'opacity-100';

  return (
    <div
      data-testid="focus-screen"
      data-idle={idle}
      inert={!focusing}
      className={[
        'bg-bg fixed inset-0 z-20 flex flex-col items-center justify-center transition-opacity duration-(--t-slow) ease-app',
        focusing ? 'opacity-100' : 'pointer-events-none opacity-0',
        idle ? 'cursor-none' : '',
      ].join(' ')}
    >
      <p className="text-timer text-text font-mono">{formatClock(elapsed)}</p>
      {/* Read out once a minute instead of every second. */}
      <p className="sr-only" aria-live="polite">
        {focusing ? spokenDuration(elapsed) : ''}
      </p>
      <p
        className={`text-muted mt-6 text-sm transition-opacity duration-(--t-slow) ease-app ${hidden}`}
      >
        {strings.home.subjectNone} · {strings.timer.mode.free}
      </p>
      <div
        className={`absolute inset-x-0 bottom-6 flex items-center justify-center gap-4 transition-opacity duration-(--t-slow) ease-app ${hidden}`}
      >
        <button ref={stopButton} type="button" onClick={press} className={controlClass}>
          {armed ? strings.timer.confirmStop : strings.timer.stop}
        </button>
        <button
          type="button"
          onClick={fullscreen.toggle}
          aria-label={fullscreen.on ? strings.timer.exitFullscreen : strings.timer.fullscreen}
          className={`${controlClass} absolute right-6 flex items-center justify-center`}
        >
          <FullscreenIcon />
        </button>
      </div>
    </div>
  );
}

function useFullscreen() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const sync = () => setOn(document.fullscreenElement !== null);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);
  const toggle = useCallback(() => {
    const action =
      document.fullscreenElement === null
        ? document.documentElement.requestFullscreen()
        : document.exitFullscreen();
    action.catch(() => undefined); // The browser may refuse; nothing to tell the user.
  }, []);
  return { on, toggle };
}

function FullscreenIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
    </svg>
  );
}
