import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { strings } from './strings';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('app shell', () => {
  it('shows the app name, navigation and extension status', () => {
    renderAt('/');
    expect(screen.getByText(strings.appName)).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: strings.nav.label });
    expect(nav).toHaveTextContent(strings.nav.home);
    expect(nav).toHaveTextContent(strings.nav.history);
    expect(nav).toHaveTextContent(strings.nav.settings);
    expect(screen.getByRole('status')).toHaveTextContent(strings.extension.missing);
  });

  it('marks the current page link and shows its heading', async () => {
    const user = userEvent.setup();
    renderAt('/');
    expect(screen.getByRole('link', { name: strings.nav.home })).toHaveAttribute(
      'aria-current',
      'page',
    );

    await user.click(screen.getByRole('link', { name: strings.nav.history }));
    expect(screen.getByRole('heading', { level: 1, name: strings.history.title })).toBeVisible();
    expect(screen.getByRole('link', { name: strings.nav.history })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: strings.nav.home })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('can be used with the keyboard only', async () => {
    const user = userEvent.setup();
    renderAt('/');

    await user.tab();
    expect(screen.getByRole('link', { name: strings.nav.home })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('link', { name: strings.nav.history })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('link', { name: strings.nav.settings })).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(screen.getByRole('heading', { level: 1, name: strings.settings.title })).toBeVisible();
  });
});
