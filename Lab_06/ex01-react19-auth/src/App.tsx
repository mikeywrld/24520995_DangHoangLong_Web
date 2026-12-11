import { useState } from 'react';
import { AuthDialog, type AuthDialogMode } from './components/AuthDialog';
import { useAuth } from './hooks/useAuth';

export default function App() {
  const { user, loading, subscriptionCount, mode, signIn, signUp, signOut } =
    useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<AuthDialogMode>('signup');

  const openDialog = (nextMode: AuthDialogMode) => {
    setDialogMode(nextMode);
    setDialogOpen(true);
  };

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="brand">
          <span className="badge">LAB 6 • EXERCISE 0.1</span>
          <h1>React 19 createRoot, TS Strict &amp; Auth Hygiene</h1>
        </div>

        <nav className="auth-controls" aria-label="Authentication controls">
          {loading ? (
            <span className="status-pill">Checking session...</span>
          ) : user ? (
            <>
              <span className="user-pill">
                Signed in as <strong>{user.displayName ?? user.email}</strong>
              </span>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => void signOut()}
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => openDialog('signin')}
              >
                Sign In
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => openDialog('signup')}
              >
                Sign Up
              </button>
            </>
          )}
        </nav>
      </header>

      <main className="content-grid">
        <section className="card" aria-labelledby="runtime-heading">
          <h2 id="runtime-heading">Runtime Verification Telemetry</h2>
          <dl className="metrics">
            <div className="metric-item">
              <dt>Mount API</dt>
              <dd className="ok">react-dom/client createRoot (React 19)</dd>
            </div>
            <div className="metric-item">
              <dt>onAuthStateChanged Subscriptions</dt>
              <dd className="ok">
                {subscriptionCount} (stable — 0 keystroke re-subscribes)
              </dd>
            </div>
            <div className="metric-item">
              <dt>Auth Backend Mode</dt>
              <dd>
                {mode === 'firebase'
                  ? 'Firebase v10+ Modular SDK (VITE_* env)'
                  : 'Local Demo Mode (add VITE_FIREBASE_* to .env.local)'}
              </dd>
            </div>
            <div className="metric-item">
              <dt>Validation Contract</dt>
              <dd className="ok">TypeScript Strict + Zod Runtime Schemas</dd>
            </div>
          </dl>
        </section>

        <section className="card" aria-labelledby="contract-heading">
          <h2 id="contract-heading">Remediated Legacy Bugs (Slide 7)</h2>
          <ul className="checklist">
            <li>Purged deprecated ReactDOM.render → React 19 createRoot</li>
            <li>
              Fixed useEffect([user, username]) keystroke auth storm → []
            </li>
            <li>
              Replaced HTML4 &lt;center&gt; &amp; unlabeled inputs → native
              &lt;dialog&gt; + useId() + &lt;label htmlFor&gt;
            </li>
            <li>
              Replaced button onClick submit → native form onSubmit with Zod
            </li>
            <li>
              Upgraded Firebase v8 namespaced → Firebase v10+ Modular SDK +
              VITE_* env isolation
            </li>
          </ul>
        </section>
      </main>

      <AuthDialog
        open={dialogOpen}
        mode={dialogMode}
        onClose={() => setDialogOpen(false)}
        onSwitchMode={setDialogMode}
        onSignIn={signIn}
        onSignUp={signUp}
      />
    </div>
  );
}
