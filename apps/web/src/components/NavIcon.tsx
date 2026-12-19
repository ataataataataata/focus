export type NavIconName = 'home' | 'history' | 'settings';

const paths: Record<NavIconName, string> = {
  home: 'M3 11l9-8 9 8M5 10v10h14V10',
  history: 'M12 7v5l3 2M3 12a9 9 0 1 0 3-6.7M3 4v4h4',
  settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 4v6M8 14v6',
};

// Icons are only shown on mobile (bottom bar). The text label stays for screen readers.
export function NavIcon({ name }: { name: NavIconName }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="sm:hidden"
    >
      <path d={paths[name]} />
    </svg>
  );
}
