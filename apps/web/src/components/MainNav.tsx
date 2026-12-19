import { NavLink } from 'react-router-dom';
import { strings } from '../strings';
import { NavIcon, type NavIconName } from './NavIcon';

const items: ReadonlyArray<{ to: string; label: string; icon: NavIconName }> = [
  { to: '/', label: strings.nav.home, icon: 'home' },
  { to: '/history', label: strings.nav.history, icon: 'history' },
  { to: '/settings', label: strings.nav.settings, icon: 'settings' },
];

// One nav element: top bar on wide screens, fixed bottom bar with icons below 640 px.
export function MainNav() {
  return (
    <nav
      aria-label={strings.nav.label}
      className="bg-bg border-border fixed inset-x-0 bottom-0 z-10 flex h-14 justify-around border-t sm:static sm:h-auto sm:justify-center sm:border-t-0"
    >
      {items.map(({ to, label, icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            [
              'flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-control px-3 text-sm transition-colors duration-(--t-fast) ease-app',
              isActive ? 'text-text' : 'text-muted hover:text-text-2',
            ].join(' ')
          }
        >
          <NavIcon name={icon} />
          <span className="sr-only sm:not-sr-only">{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
