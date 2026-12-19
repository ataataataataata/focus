import { strings } from '../strings';

// Always "missing" for now. The real connection state arrives with the extension bridge (M3).
export function ExtensionStatus() {
  return (
    <p role="status" className="text-warn text-sm whitespace-nowrap">
      <span aria-hidden="true">●</span>
      {/* On narrow screens only the dot shows; screen readers still get the text. */}
      <span className="sr-only sm:not-sr-only sm:ml-1">{strings.extension.missing}</span>
    </p>
  );
}
