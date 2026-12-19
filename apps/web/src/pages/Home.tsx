import { strings } from '../strings';

export function Home() {
  // Visually hidden: the home screen has no page title in DESIGN section 5.1.
  return <h1 className="sr-only">{strings.nav.home}</h1>;
}
