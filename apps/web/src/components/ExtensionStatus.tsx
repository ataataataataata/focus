import { strings } from '../strings';

// Always "missing" for now. The real connection state arrives with the extension bridge (M3);
// later this becomes a link to the extension install page.
export function ExtensionStatus() {
  return (
    <p role="status" className="text-muted text-xs whitespace-nowrap">
      {strings.extension.missing}
    </p>
  );
}
