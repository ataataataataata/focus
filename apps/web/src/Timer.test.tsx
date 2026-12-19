import { idleState } from '@focus/core';
import { act, render, screen, within } from '@testing-library/react';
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
const stopButton = () => screen.getByRole('button', { name: /^(Stop|Press again to stop)$/ });

async function startSession() {
  await user.click(screen.getByRole('button', { name: strings.timer.start }));
}

async function stopSession() {
  await user.click(stopButton());
  await user.click(stopButton());
}

describe('idle home', () => {
  it('shows today, an empty timer and the Start button', async () => {
    renderApp();
    await settled(() => expect(screen.getByText('0m')).toBeInTheDocument());
    expect(screen.getByText(strings.home.today)).toBeInTheDocument();
    expect(screen.getByText('0:00:00')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: strings.timer.start })).toBeEnabled();
    expect(document.title).toBe('Focus');
  });
});

describe('running a session', () => {
  it('shows the focus screen with the time counted from timestamps', async () => {
    renderApp();
    await startSession();

    const screenEl = screen.getByTestId('focus-screen');
    expect(screenEl).not.toHaveAttribute('inert');
    expect(within(screenEl).getByText('0:00')).toBeInTheDocument();
    expect(within(screenEl).getByText(/General · Free/)).toBeInTheDocument();
    expect(document.title).toBe('0:00 · Focus');

    await advance(65_000);
    expect(within(screenEl).getByText('1:05')).toBeInTheDocument();
    expect(document.title).toBe('1:05 · Focus');

    // A long gap (sleep, throttled tab): the next tick shows the real elapsed time.
    await advance(2 * 3600 * 1000);
    expect(document.title).toBe('2:01:05 · Focus');
  });

  it('moves focus to the focus screen and hides the page behind it', async () => {
    renderApp();
    await startSession();
    expect(screen.getByRole('navigation', { hidden: true }).closest('[inert]')).not.toBeNull();
    expect(stopButton()).toHaveFocus(); // focus moved to the focus screen
    await user.tab();
    expect(screen.getByRole('button', { name: strings.timer.fullscreen })).toHaveFocus();
    await user.tab(); // nothing behind the focus screen can be reached
    expect(screen.queryByRole('link', { hidden: true, name: strings.nav.home })).not.toHaveFocus();
  });

  it('fades the controls out after 3 seconds without activity and back on movement', async () => {
    renderApp();
    await startSession();
    const screenEl = screen.getByTestId('focus-screen');
    expect(screenEl).toHaveAttribute('data-idle', 'false');

    await advance(3100);
    expect(screenEl).toHaveAttribute('data-idle', 'true');

    await user.pointer({ target: document.body, keys: '[MouseLeft>]' });
    expect(screenEl).toHaveAttribute('data-idle', 'false');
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
    await settled(() => expect(screen.getByTestId('focus-screen')).toHaveAttribute('inert'));

    const rounds = await savedRounds();
    expect(rounds).toHaveLength(1);
    expect(rounds[0]).toMatchObject({ durationSec: 600, status: 'completed' });
    await settled(() => expect(screen.getByText('10m')).toBeInTheDocument());
    expect(screen.getByRole('button', { name: strings.timer.start })).toBeEnabled();
    expect(document.title).toBe('Focus');
  });

  it('forgets the first press after 3 seconds', async () => {
    renderApp();
    await startSession();
    await user.click(stopButton());
    expect(stopButton()).toHaveTextContent(strings.timer.confirmStop);

    await advance(3100);
    expect(stopButton()).toHaveTextContent(/^Stop$/);
    await user.click(stopButton());
    expect(await savedRounds()).toHaveLength(0);
  });

  it.each([
    ['Space', ' '],
    ['Esc', '{Escape}'],
  ])('works with %s', async (_name, key) => {
    renderApp();
    await startSession();
    await advance(5 * 60_000);

    await user.keyboard(key);
    expect(stopButton()).toHaveTextContent(strings.timer.confirmStop);
    await user.keyboard(key);
    await settled(() => expect(screen.getByTestId('focus-screen')).toHaveAttribute('inert'));
    expect(await savedRounds()).toHaveLength(1);
  });

  it('counts Space on the focused Stop button once, not twice', async () => {
    renderApp();
    await startSession();
    stopButton().focus();

    await user.keyboard(' ');
    expect(stopButton()).toHaveTextContent(strings.timer.confirmStop);
    expect(await savedRounds()).toHaveLength(0);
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
    expect(screen.getByRole('button', { name: strings.timer.start })).toBeDisabled();

    await advance(60_000); // the user notices a minute later
    await user.click(screen.getByRole('button', { name: strings.timer.retry }));
    await settled(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());

    const rounds = await savedRounds();
    expect(rounds).toHaveLength(1);
    expect(rounds[0]?.durationSec).toBe(25 * 60); // measured at Stop, not at Retry
    expect(screen.getByRole('button', { name: strings.timer.start })).toBeEnabled();
    expect(screen.getByText('25m')).toBeInTheDocument();
  });
});
