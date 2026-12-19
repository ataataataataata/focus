import { strings } from '../strings';

// Always "missing" for now. The real connection state arrives with the extension bridge (M3).
export function ExtensionStatus() {
  return (
    <p role="status" className="text-warn text-sm">
      <span aria-hidden="true">● </span>
      {strings.extension.missing}
    </p>
  );
}
