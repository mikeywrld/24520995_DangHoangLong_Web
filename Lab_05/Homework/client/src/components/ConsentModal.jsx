import { useEffect, useRef, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { setConsentHandler } from '../agent/webmcpRuntime.js';

/**
 * Native HTML5 <dialog> modal wired to client.requestUserInteraction().
 * Guarantees Human-in-the-Loop consent before any mutating WebMCP tool executes.
 */
export function ConsentModal() {
  const dialogRef = useRef(null);
  const [pending, setPending] = useState(null);

  useEffect(() => {
    return setConsentHandler(
      (request) =>
        new Promise((resolve) => {
          setPending({ request, resolve });
        }),
    );
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (pending && !dialog.open) dialog.showModal?.();
    if (!pending && dialog.open) dialog.close?.();
  }, [pending]);

  const decide = (approved) => {
    if (!pending) return;
    const { resolve } = pending;
    setPending(null);
    resolve(approved);
  };

  return (
    <dialog
      ref={dialogRef}
      className="consent-dialog"
      aria-labelledby="consent-title"
      onCancel={(e) => {
        e.preventDefault();
        decide(false);
      }}
    >
      {pending && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <ShieldAlert size={22} aria-hidden="true" />
            <h2 id="consent-title" style={{ margin: 0, fontSize: '1.1rem' }}>
              Human-in-the-Loop Consent Required
            </h2>
          </div>
          <p className="muted" style={{ marginTop: 0 }}>
            WebMCP tool <code>{pending.request.toolName}</code> requested permission to mutate state:
          </p>
          <p>
            <strong>{pending.request.reason}</strong>
          </p>
          <pre className="code-block">{JSON.stringify(pending.request.args, null, 2)}</pre>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
            <button type="button" className="btn" onClick={() => decide(false)}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={() => decide(true)}>
              Approve &amp; Execute
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
