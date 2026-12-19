import { Outlet } from 'react-router-dom';
import { TopBar } from './TopBar';

export function AppShell() {
  return (
    <>
      <TopBar />
      {/* Grid so a second column can be added later without restructuring. */}
      <main className="mx-auto grid w-full max-w-[960px] grid-cols-1 gap-6 px-4 pt-8 pb-24 sm:pb-8">
        <Outlet />
      </main>
    </>
  );
}
