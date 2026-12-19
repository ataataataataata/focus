import { elapsedSec } from '@focus/core';
import { useEffect } from 'react';
import { drawFavicon, type FaviconKind } from '../favicon';
import { formatClock } from '../format';
import { strings } from '../strings';
import { selectFocusing, selectPaused, useTimer } from '../timer';
import { useNow } from './useNow';

/** Tab title: `1:42:17 · Focus`, `⏸ 1:42:17 · Focus` while paused, `Focus` when idle (DESIGN section 6). */
export function titleFor(kind: FaviconKind, elapsed: number): string {
  if (kind === 'idle') return strings.appName;
  const prefix = kind === 'paused' ? '⏸ ' : '';
  return `${prefix}${formatClock(elapsed)} · ${strings.appName}`;
}

function cssColor(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function setFavicon(kind: FaviconKind): void {
  const href = drawFavicon(
    kind,
    {
      muted: cssColor('--color-muted'),
      accent: cssColor('--color-accent'),
      pause: cssColor('--color-pause'),
    },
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
  const paused = useTimer(selectPaused);
  const active = useTimer((s) => s.active);
  const now = useNow(focusing);
  const elapsed = elapsedSec(active, now);
  const kind: FaviconKind = focusing ? 'focus' : paused ? 'paused' : 'idle';

  useEffect(() => {
    document.title = titleFor(kind, elapsed);
  }, [kind, elapsed]);

  // Only redraw the icon when the state changes, not every second.
  useEffect(() => {
    setFavicon(kind);
  }, [kind]);
}
