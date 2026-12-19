import { Outlet } from 'react-router-dom';
import { selectFocusing, useTimer } from '../timer';
import { FocusScreen } from './FocusScreen';
import { TopBar } from './TopBar';

export function AppShell() {
  const focusing = useTimer(selectFocusing);
  return (
    <>
      {/* While a session runs the page fades out and cannot be reached with Tab. */}
      <div
        inert={focusing}
        className={`transition-opacity duration-(--t-slow) ease-app ${focusing ? 'opacity-0' : 'opacity-100'}`}
      >
        <TopBar />
        {/* Grid so a second column can be added later without restructuring. */}
        <main className="mx-auto grid w-full max-w-[960px] grid-cols-1 gap-6 px-4 pt-8 pb-24 sm:pb-8">
          <Outlet />
        </main>
      </div>
      <FocusScreen />
    </>
  );
}
