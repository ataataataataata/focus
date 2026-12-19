import { useEffect } from 'react';
import { formatClock, formatDuration } from '../format';
import { strings } from '../strings';
import { useTimer } from '../timer';

export function Home() {
  const todaySec = useTimer((s) => s.todaySec);
  const pending = useTimer((s) => s.pending);
  const start = useTimer((s) => s.start);
  const retrySave = useTimer((s) => s.retrySave);
  const loadToday = useTimer((s) => s.loadToday);

  useEffect(() => {
    void loadToday();
  }, [loadToday]);

  return (
    <>
      <h1 className="sr-only">{strings.nav.home}</h1>
      <section className="flex flex-col gap-1">
        <p className="text-muted text-sm">{strings.home.today}</p>
        <p className="text-lg font-normal font-mono tabular">{formatDuration(todaySec)}</p>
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
      <p className="text-timer-home text-text text-center font-mono tabular">
        {formatClock(0, true)}
      </p>
      <div className="flex justify-center">
        <button
          type="button"
          onClick={start}
          disabled={pending !== undefined}
          className="border-accent bg-surface text-text hover:bg-surface-2 rounded-control h-14 w-[200px] border transition-colors duration-(--t-fast) ease-app disabled:cursor-not-allowed disabled:opacity-40"
        >
          {strings.timer.start}
        </button>
      </div>
    </>
  );
}
