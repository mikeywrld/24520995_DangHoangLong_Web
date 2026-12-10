import { useState } from 'react';
import { NavLink } from 'react-router';
import { Film, Bot, MessageSquare, LogIn, LogOut } from 'lucide-react';
import { useAppDispatch, useAppState } from '../context/AppProvider.jsx';
import { isFirebaseConfigured, signInWithGoogle, signOutFirebase } from '../lib/firebase.js';
import { api } from '../lib/api.js';
import { ThemeToggle } from './ThemeToggle.jsx';

export function Header() {
  const { auth } = useAppState();
  const dispatch = useAppDispatch();
  const [nameInput, setNameInput] = useState('Dang Hoang Long');
  const [authBusy, setAuthBusy] = useState(false);

  const handleSignIn = async () => {
    setAuthBusy(true);
    try {
      const session = isFirebaseConfigured
        ? await signInWithGoogle()
        : await api.devLogin(nameInput.trim() || 'Student');
      dispatch({ type: 'SIGNED_IN', payload: session });
    } catch (err) {
      alert(`Sign-in failed: ${err.message}`);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOutFirebase().catch(() => {});
    dispatch({ type: 'SIGNED_OUT' });
  };

  return (
    <header className="topbar">
      <div className="brand">
        <span>UIT-S3T · Lab 5</span>
      </div>

      <nav className="nav-links" aria-label="Primary navigation">
        <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          <Film size={17} aria-hidden="true" />
          <span>HW1 Reels</span>
        </NavLink>
        <NavLink to="/copilot" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          <Bot size={17} aria-hidden="true" />
          <span>HW2 WebMCP</span>
        </NavLink>
        <NavLink to="/chat" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          <MessageSquare size={17} aria-hidden="true" />
          <span>HW3 Chat</span>
        </NavLink>
      </nav>

      <div className="topbar-actions">
        {auth.status === 'signed-in' ? (
          <>
            <span className="badge badge-info">{auth.user?.name}</span>
            <button type="button" className="btn" onClick={handleSignOut}>
              <LogOut size={16} aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </>
        ) : (
          <>
            {!isFirebaseConfigured && (
              <label className="sr-only" htmlFor="dev-login-name">
                Display name
              </label>
            )}
            {!isFirebaseConfigured && (
              <input
                id="dev-login-name"
                className="input"
                style={{ width: 150 }}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                aria-label="Display name for local sign-in"
              />
            )}
            <button type="button" className="btn btn-primary" disabled={authBusy} onClick={handleSignIn}>
              <LogIn size={16} aria-hidden="true" />
              <span>{isFirebaseConfigured ? 'Google Sign-In' : 'Dev Sign-In'}</span>
            </button>
          </>
        )}
        <ThemeToggle />
      </div>
    </header>
  );
}
