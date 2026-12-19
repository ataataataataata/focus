import { useFullscreen } from '../hooks/useFullscreen';
import { strings } from '../strings';

/** Small corner button. Hides with the other controls when the mouse rests in full screen. */
export function FullscreenButton() {
  const { on, toggle } = useFullscreen();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={on ? strings.timer.exitFullscreen : strings.timer.fullscreen}
      className="text-muted hover:text-text rounded-control fixed right-4 bottom-18 z-10 flex min-h-11 min-w-11 items-center justify-center transition-opacity duration-(--t-base) ease-app group-data-[hide-controls=true]/chrome:opacity-0 group-data-[hide-controls=true]/chrome:duration-(--t-slow) sm:right-6 sm:bottom-6"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
      </svg>
    </button>
  );
}
