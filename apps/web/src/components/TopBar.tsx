import { strings } from '../strings';
import { ExtensionStatus } from './ExtensionStatus';
import { MainNav } from './MainNav';
import { SessionStatus } from './SessionStatus';
import { TodayTotal } from './TodayTotal';

export function TopBar() {
  return (
    <header className="border-border flex h-14 items-center justify-between gap-4 border-b px-4 sm:grid sm:grid-cols-[1fr_auto_1fr]">
      <span className="text-md font-semibold">{strings.appName}</span>
      <MainNav />
      <div className="flex items-center gap-4 sm:justify-self-end">
        <SessionStatus />
        <TodayTotal />
        <ExtensionStatus />
      </div>
    </header>
  );
}
