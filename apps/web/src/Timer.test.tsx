import { idleState } from '@focus/core';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { storage } from './storage';
import { strings } from './strings';
import { useTimer } from './timer';

const START = new Date(2026, 11, 18, 10, 0, 0);

let user: ReturnType<typeof userEvent.setup>;

beforeEach(async () => {
  // Real storage timers stay real; only the clock and the page timers are faked.
  vi.useFakeTimers({
    toFake: ['Date', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'],
    now: START,
  });
  // No artificial delay between actions: the clock is faked, nothing would advance it.
  user = userEvent.setup({ delay: null });
  await storage.wipe();
  useTimer.setState({ active: idleState(), pending: undefined, todaySec: 0 });
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  Reflect.deleteProperty(document, 'fullscreenElement');
});

async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

async function settled(check: () => void) {
  await act(async () => {
    await vi.waitFor(check);
  });
}

function renderApp() {
  return render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
}

const savedRounds = () => storage.listRounds(0, Number.MAX_SAFE_INTEGER);
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const stopButton = () => button(/^(Stop|Press again to stop)$/);
const timerFace = () => document.querySelector('p.text-timer') as HTMLElement;
const topBar = () => within(screen.getByRole('banner'));

async function startSession() {
  await user.click(button(strings.timer.start));
}

async function stopSession() {
  await user.click(stopButton());
  await user.click(stopButton());
}

describe('idle home', () => {
  it('shows an empty timer and only the Start button; Today is in the top bar', async () => {
    renderApp();
    await settled(() => expect(topBar().getByText('0m')).toBeInTheDocument());
    expect(topBar().getByText(strings.home.today)).toBeInTheDocument();
    expect(timerFace()).toHaveTextContent('0:00:00');
    expect(button(strings.timer.start)).toBeEnabled();
    expect(screen.queryByRole('button', { name: strings.timer.pause })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: strings.timer.stop })).not.toBeInTheDocument();
    expect(document.title).toBe('Focus');
  });
});

describe('running a session on the same screen', () => {
  it('keeps the top bar visible and reachable, and swaps the buttons', async () => {
    renderApp();
    await startSession();

    expect(screen.getByRole('banner')).toBeVisible();
    expect(document.querySelector('[inert]')).toBeNull(); // nothing is hidden or blocked
    expect(screen.getByRole('navigation', { name: strings.nav.label })).toBeVisible();
    expect(button(strings.timer.pause)).toBeEnabled();
    expect(stopButton()).toBeEnabled();
    expect(screen.queryByRole('button', { name: strings.timer.start })).not.toBeInTheDocument();
  });

  it('counts from timestamps, including a long gap such as sleep', async () => {
    renderApp();
    await startSession();
    expect(timerFace()).toHaveTextContent('0:00');
    expect(document.title).toBe('0:00 · Focus');

    await advance(65_000);
    expect(timerFace()).toHaveTextContent('1:05');
    expect(document.title).toBe('1:05 · Focus');

    await advance(2 * 3600 * 1000);
    expect(document.title).toBe('2:01:05 · Focus');
  });

  it("includes the running time in Today's total", async () => {
    renderApp();
    await startSession();
    await advance(10 * 60_000);
    expect(topBar().getByText('10m')).toBeInTheDocument();
  });

  it('keeps keyboard focus on the main button when its role changes', async () => {
    renderApp();
    await user.tab(); // Home
    await user.tab(); // History
    await user.tab(); // Settings
    await user.tab(); // Start
    expect(button(strings.timer.start)).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(button(strings.timer.pause)).toHaveFocus();
  });
});

describe('pause and resume (K2)', () => {
  it('freezes the time, keeps its color and marks the tab title', async () => {
    renderApp();
    await startSession();
    await advance(10 * 60_000);
    await user.click(button(strings.timer.pause));

    expect(button(strings.timer.resume)).toBeInTheDocument();
    expect(timerFace()).toHaveTextContent('10:00');
    expect(timerFace()).toHaveClass('text-text'); // the clock keeps its color while paused
    expect(timerFace()).not.toHaveClass('text-pause');
    expect(document.title).toBe('⏸ 10:00 · Focus');

    await advance(5 * 60_000);
    expect(timerFace()).toHaveTextContent('10:00');
    expect(document.title).toBe('⏸ 10:00 · Focus');
    expect(topBar().getByText('10m')).toBeInTheDocument();
    expect(stopButton()).toBeEnabled();
  });

  it('resumes from the frozen time and does not count the pause', async () => {
    renderApp();
    await startSession();
    await advance(10 * 60_000);
    await user.click(button(strings.timer.pause));
    await advance(30 * 60_000);
    await user.click(button(strings.timer.resume));

    expect(timerFace()).toHaveTextContent('10:00');
    expect(timerFace()).toHaveClass('text-text');
    expect(document.title).toBe('10:00 · Focus');
    await advance(2 * 60_000);
    expect(timerFace()).toHaveTextContent('12:00');
  });

  it('shows Paused in yellow in the top bar, and Focusing in green while counting', async () => {
    renderApp();
    expect(topBar().queryByText(strings.status.focusing)).not.toBeInTheDocument();
    expect(topBar().queryByText(strings.status.paused)).not.toBeInTheDocument();

    await startSession();
    expect(topBar().getByText(strings.status.focusing)).toHaveClass('text-accent');
    expect(topBar().queryByText(strings.status.paused)).not.toBeInTheDocument();

    await user.click(button(strings.timer.pause));
    expect(topBar().getByText(strings.status.paused)).toHaveClass('text-pause');
    expect(topBar().queryByText(strings.status.focusing)).not.toBeInTheDocument();

    await user.click(button(strings.timer.resume));
    expect(topBar().getByText(strings.status.focusing)).toBeInTheDocument();

    await stopSession();
    await settled(() => expect(button(strings.timer.start)).toBeInTheDocument());
    expect(topBar().queryByText(strings.status.focusing)).not.toBeInTheDocument();
  });

  it('is saved in the running state, so a pause survives a reload', async () => {
    renderApp();
    await startSession();
    await advance(60_000);
    await user.click(button(strings.timer.pause));
    await settled(async () => {
      const saved = await storage.getActive();
      expect(saved).toMatchObject({ phase: 'paused', pauseStartedAt: START.getTime() + 60_000 });
    });
  });

  it('Space pauses and resumes', async () => {
    renderApp();
    await startSession();
    (document.activeElement as HTMLElement).blur(); // focus on the page, not on a button

    await user.keyboard(' ');
    expect(button(strings.timer.resume)).toBeInTheDocument();
    await user.keyboard(' ');
    expect(button(strings.timer.pause)).toBeInTheDocument();
  });

  it('Space on the focused button counts once, not twice', async () => {
    renderApp();
    await startSession();
    expect(button(strings.timer.pause)).toHaveFocus();

    await user.keyboard(' ');
    expect(button(strings.timer.resume)).toBeInTheDocument(); // paused once
    expect(await savedRounds()).toHaveLength(0);
  });

  it('stopping while paused saves the round with the paused time', async () => {
    renderApp();
    await startSession();
    await advance(20 * 60_000);
    await user.click(button(strings.timer.pause));
    await advance(40 * 60_000);
    await stopSession();
    await settled(() => expect(button(strings.timer.start)).toBeInTheDocument());

    const rounds = await savedRounds();
    expect(rounds).toHaveLength(1);
    expect(rounds[0]).toMatchObject({ durationSec: 20 * 60, pausedSec: 40 * 60 });
    expect(topBar().getByText('20m')).toBeInTheDocument();
    expect(document.title).toBe('Focus');
  });
});

describe('button looks', () => {
  it('Start is the filled green main action, Pause calm, Stop quiet', async () => {
    renderApp();
    expect(button(strings.timer.start)).toHaveClass('bg-accent', 'text-bg');

    await startSession();
    expect(button(/^Pause/)).toHaveClass('bg-surface', 'text-text');
    expect(stopButton()).toHaveClass('text-text-2');
    expect(stopButton()).not.toHaveClass('bg-danger/10');

    await user.click(button(/^Pause/));
    expect(button(strings.timer.resume)).toHaveClass('bg-accent', 'text-bg');
  });

  it('shows the Space and Esc keys on the buttons', async () => {
    renderApp();
    await startSession();
    expect(button(/^Pause/)).toHaveTextContent(strings.keys.space);
    expect(stopButton()).toHaveTextContent(strings.keys.esc);
  });

  it('tints the Stop background red only while it waits for the second press', async () => {
    renderApp();
    await startSession();
    expect(stopButton()).not.toHaveClass('bg-danger/10');

    await user.click(stopButton());
    expect(stopButton()).toHaveClass('bg-danger/10');

    await advance(3100);
    expect(stopButton()).not.toHaveClass('bg-danger/10');
  });

  it('the status indicator is left of Today', async () => {
    renderApp();
    await startSession();
    const status = topBar().getByText(strings.status.focusing);
    const today = topBar().getByText(strings.home.today);
    expect(status.compareDocumentPosition(today) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe('stopping', () => {
  it('needs two presses and then saves the session', async () => {
    renderApp();
    await startSession();
    await advance(10 * 60_000);

    await user.click(stopButton());
    expect(stopButton()).toHaveTextContent(strings.timer.confirmStop);
    expect(await savedRounds()).toHaveLength(0);

    await user.click(stopButton());
    await settled(() => expect(button(strings.timer.start)).toBeInTheDocument());

    const rounds = await savedRounds();
    expect(rounds).toHaveLength(1);
    expect(rounds[0]).toMatchObject({ durationSec: 600, pausedSec: 0, status: 'completed' });
    expect(topBar().getByText('10m')).toBeInTheDocument();
    expect(timerFace()).toHaveTextContent('0:00:00');
    expect(document.title).toBe('Focus');
  });

  it('forgets the first press after 3 seconds', async () => {
    renderApp();
    await startSession();
    await user.click(stopButton());
    expect(stopButton()).toHaveTextContent(strings.timer.confirmStop);

    await advance(3100);
    expect(stopButton()).toHaveTextContent(/^Stop/);
    await user.click(stopButton());
    expect(await savedRounds()).toHaveLength(0);
  });

  it('Esc asks to confirm, a second Esc stops and focus returns to Start', async () => {
    renderApp();
    await startSession();
    await advance(5 * 60_000);

    await user.keyboard('{Escape}');
    expect(stopButton()).toHaveTextContent(strings.timer.confirmStop);
    expect(await savedRounds()).toHaveLength(0);
    await user.keyboard('{Escape}');

    await settled(() => expect(button(strings.timer.start)).toHaveFocus());
    expect(await savedRounds()).toHaveLength(1);
  });
});

describe('when the session cannot be saved', () => {
  it('keeps the time, shows a retry line and saves on Retry', async () => {
    renderApp();
    await startSession();
    await advance(25 * 60_000);

    vi.spyOn(storage, 'appendRound').mockRejectedValueOnce(new Error('quota'));
    await stopSession();

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(`${strings.timer.saveFailed} · ${strings.timer.retry}`);
    expect(alert).toHaveClass('text-danger');
    expect(await savedRounds()).toHaveLength(0);
    expect(useTimer.getState().active.phase).toBe('focus'); // time is not lost

    await advance(60_000);
    await user.click(button(strings.timer.retry));
    await settled(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());

    const rounds = await savedRounds();
    expect(rounds).toHaveLength(1);
    expect(rounds[0]?.durationSec).toBe(25 * 60); // measured at Stop, not at Retry
    expect(button(strings.timer.start)).toBeEnabled();
    expect(topBar().getByText('25m')).toBeInTheDocument();
  });
});

describe('full screen', () => {
  const hideState = () =>
    (document.querySelector('[data-hide-controls]') as HTMLElement).dataset.hideControls;

  function enterFullscreen() {
    Object.defineProperty(document, 'fullscreenElement', {
      configurable: true,
      get: () => document.documentElement,
    });
    act(() => {
      document.dispatchEvent(new Event('fullscreenchange'));
    });
  }

  it('has a small button that asks the browser for full screen', async () => {
    const request = vi.fn(() => Promise.resolve());
    document.documentElement.requestFullscreen = request;
    renderApp();
    await user.click(button(strings.timer.fullscreen));
    expect(request).toHaveBeenCalledTimes(1);
  });

  it('hides controls after 3 seconds of rest, only in full screen, and shows them on movement', async () => {
    renderApp();
    await startSession();

    // Outside full screen nothing ever hides.
    await advance(10_000);
    expect(hideState()).toBe('false');

    enterFullscreen();
    expect(button(strings.timer.exitFullscreen)).toBeInTheDocument();
    await advance(3100);
    expect(hideState()).toBe('true');

    fireEvent.mouseMove(document.body);
    expect(hideState()).toBe('false');
    await advance(3100);
    expect(hideState()).toBe('true');
  });
});
