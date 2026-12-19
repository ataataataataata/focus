import { strings } from '../strings';
import { selectFocusing, selectPaused, useTimer } from '../timer';

/** Green while counting, yellow while paused, nothing when idle. Sits left of Today. */
export function SessionStatus() {
  const focusing = useTimer(selectFocusing);
  const paused = useTimer(selectPaused);
  if (!focusing && !paused) return null;

  return (
    <p
      aria-live="polite"
      className={`text-sm whitespace-nowrap ${focusing ? 'text-accent' : 'text-pause'}`}
    >
      <span aria-hidden="true">{focusing ? '●' : '⏸'} </span>
      {focusing ? strings.status.focusing : strings.status.paused}
    </p>
  );
}
