import { Outlet } from 'react-router-dom';
import { useEffect } from 'react';
import { useFullscreen } from '../hooks/useFullscreen';
import { useIdle } from '../hooks/useIdle';
import { useTimer } from '../timer';
import { FullscreenButton } from './FullscreenButton';
import { TopBar } from './TopBar';

export function AppShell() {
  const loadToday = useTimer((s) => s.loadToday);
  const fullscreen = useFullscreen();
  const idle = useIdle(fullscreen.on);
  // Controls and the cursor hide only in full screen, after 3 seconds without activity.
  const hideControls = fullscreen.on && idle;

  useEffect(() => {
    void loadToday();
  }, [loadToday]);

  return (
    <div
      data-hide-controls={hideControls}
      className="group/chrome data-[hide-controls=true]:cursor-none"
    >
      <TopBar />
      {/* Grid so a second column can be added later without restructuring. */}
      <main className="mx-auto grid w-full max-w-[960px] grid-cols-1 gap-6 px-4 py-8 max-sm:pb-[calc(2rem+3.5rem)]">
        <Outlet />
      </main>
      <FullscreenButton />
    </div>
  );
}
