import { elapsedSec } from '@focus/core';
import { useEffect } from 'react';
import { drawFavicon, type FaviconKind } from '../favicon';
import { formatClock } from '../format';
import { strings } from '../strings';
import { selectFocusing, useTimer } from '../timer';
import { useNow } from './useNow';

/** Tab title: `1:42:17 · Focus` while running, `Focus` otherwise (DESIGN section 6). */
export function titleFor(focusing: boolean, elapsed: number): string {
  return focusing ? `${formatClock(elapsed)} · ${strings.appName}` : strings.appName;
}

function cssColor(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function setFavicon(kind: FaviconKind): void {
  const href = drawFavicon(
    kind,
    { idle: cssColor('--color-muted'), focus: cssColor('--color-accent') },
    document.createElement('canvas'),
  );
  if (href === undefined) return;
  let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.append(link);
  }
  link.href = href;
}

/** Keeps the tab title and favicon in step with the timer. */
export function useDocumentStatus(): void {
  const focusing = useTimer(selectFocusing);
  const active = useTimer((s) => s.active);
  const now = useNow(focusing);
  const elapsed = elapsedSec(active, now);

  useEffect(() => {
    document.title = titleFor(focusing, elapsed);
  }, [focusing, elapsed]);

  // Only redraw the icon when the state changes, not every second.
  useEffect(() => {
    setFavicon(focusing ? 'focus' : 'idle');
  }, [focusing]);
}
