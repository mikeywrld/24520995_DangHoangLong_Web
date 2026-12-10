import { memo } from 'react';
import { SunMoon } from 'lucide-react';
import { useAppDispatch } from '../context/AppProvider.jsx';

/**
 * Dispatch-only component (Sprint 1 Split Context contract).
 * Because it only reads AppDispatchContext and is wrapped in memo(),
 * it NEVER re-renders when reels, filters, pagination or chat messages change.
 */
export const ThemeToggle = memo(function ThemeToggle({ onRender }) {
  onRender?.();
  const dispatch = useAppDispatch();

  return (
    <button
      type="button"
      className="btn"
      aria-label="Toggle color theme"
      onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
    >
      <SunMoon size={18} aria-hidden="true" />
      <span>Theme</span>
    </button>
  );
});
