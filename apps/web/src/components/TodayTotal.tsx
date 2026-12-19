import { elapsedSec } from '@focus/core';
import { useNow } from '../hooks/useNow';
import { formatDuration } from '../format';
import { strings } from '../strings';
import { selectFocusing, selectSessionOpen, useTimer } from '../timer';

/** Today's saved time plus the round in progress, so it matches what the timer shows. */
export function TodayTotal() {
  const todaySec = useTimer((s) => s.todaySec);
  const active = useTimer((s) => s.active);
  const open = useTimer(selectSessionOpen);
  const counting = useTimer(selectFocusing);
  const now = useNow(counting);
  const total = todaySec + (open ? elapsedSec(active, now) : 0);

  return (
    <p className="flex items-baseline gap-2 text-sm whitespace-nowrap">
      <span className="text-muted">{strings.home.today}</span>
      <span className="text-text text-md tabular">{formatDuration(total)}</span>
    </p>
  );
}
