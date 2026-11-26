import { useMemo, useState } from 'react';
import { useSwipeApi } from './useSwipeApi.js';

export function computeAsymmetricScore(history) {
  return history.reduce((acc, item) => {
    if (item.action === 'LIKE') return acc + 10;
    if (item.action === 'SUPER') return acc + 25;
    if (item.action === 'PASS') return acc - 5;
    return acc;
  }, 0);
}

export default function SwipeDeck() {
  const { profiles, loading, error, lastSync, persistSwipe } = useSwipeApi();

  // LIFO Undo Stack: each entry stores { profile, action }
  const [history, setHistory] = useState([]);
  const [startPos, setStartPos] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [lastGesture, setLastGesture] = useState('Ready — use Arrow keys or drag card');

  // Derived remaining deck and asymmetric score (zero useEffect!)
  const swipedIds = useMemo(() => new Set(history.map((h) => h.profile.profileId)), [history]);
  const remainingCards = useMemo(
    () => profiles.filter((p) => !swipedIds.has(p.profileId)),
    [profiles, swipedIds]
  );
  const activeCard = remainingCards[0] || null;
  const score = useMemo(() => computeAsymmetricScore(history), [history]);

  const counts = useMemo(() => {
    return history.reduce(
      (acc, h) => {
        acc[h.action] = (acc[h.action] || 0) + 1;
        return acc;
      },
      { LIKE: 0, SUPER: 0, PASS: 0 }
    );
  }, [history]);

  const performSwipe = (action, source) => {
    if (!activeCard) return;
    setHistory((prev) => [...prev, { profile: activeCard, action, source }]);
    setLastGesture(`${source}: ${action} on ${activeCard.name}`);
    persistSwipe({
      profileId: activeCard.profileId,
      profileName: activeCard.name,
      action,
    });
  };

  const undoLastSwipe = (source = 'Undo') => {
    if (history.length === 0) return;
    const popped = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setLastGesture(`${source}: restored ${popped.profile.name} (popped ${popped.action})`);
    persistSwipe({
      profileId: popped.profile.profileId,
      profileName: popped.profile.name,
      action: 'UNDO',
    });
  };

  // Keyboard Navigation Mapping (Slide 31)
  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      performSwipe('PASS', 'Keyboard ArrowLeft');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      performSwipe('LIKE', 'Keyboard ArrowRight');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      performSwipe('SUPER', 'Keyboard ArrowUp');
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      undoLastSwipe('Keyboard Backspace');
    }
  };

  // Pointer Event Gesture Tracking (Slide 31)
  const handlePointerDown = (e) => {
    if (!activeCard) return;
    setStartPos({ x: e.clientX, y: e.clientY });
    setDragOffset({ x: 0, y: 0 });
  };

  const handlePointerMove = (e) => {
    if (!startPos) return;
    setDragOffset({
      x: e.clientX - startPos.x,
      y: e.clientY - startPos.y,
    });
  };

  const handlePointerUp = (e) => {
    if (!startPos) return;
    const dx = e.clientX - startPos.x;
    const dy = e.clientY - startPos.y;
    setStartPos(null);
    setDragOffset({ x: 0, y: 0 });

    if (dx > 50) {
      performSwipe('LIKE', 'Pointer Right');
    } else if (dx < -50) {
      performSwipe('PASS', 'Pointer Left');
    } else if (dy < -50) {
      performSwipe('SUPER', 'Pointer Up');
    }
  };

  return (
    <section className="module-section" aria-labelledby="hw2-heading">
      <div className="module-header">
        <div>
          <span className="eyebrow">HOMEWORK 2 · DUAL KEYBOARD/POINTER + LIFO STACK + MONGOOSE 8</span>
          <h2 id="hw2-heading">Interactive Card-Swipe Deck — &ldquo;Hẹn Hò Nhưng Không Yêu&rdquo; Edition</h2>
          <p className="module-desc">
            Supports keyboard (<code>ArrowLeft</code>, <code>ArrowRight</code>, <code>ArrowUp</code>,{' '}
            <code>Backspace</code>) and pointer drag gestures, LIFO Undo Stack, pure derived asymmetric
            scoring (<code>LIKE +10</code>, <code>SUPER +25</code>, <code>PASS -5</code>), and Express +
            Mongoose 8 REST persistence.
          </p>
        </div>
        <div className="score-banner" aria-live="polite">
          <span className="score-label">Derived Score</span>
          <strong className="score-value">{score >= 0 ? `+${score}` : score}</strong>
        </div>
      </div>

      {error && (
        <div role="alert" className="alert-banner error">
          Backend error: {error}
        </div>
      )}

      <div className="swipe-layout">
        <div
          className="swipe-stage"
          tabIndex={0}
          role="region"
          aria-label="Card swipe deck. Press ArrowLeft to pass, ArrowRight to like, ArrowUp to super like, or Backspace to undo."
          onKeyDown={handleKeyDown}
        >
          {loading ? (
            <div className="swipe-empty" aria-busy="true">
              Loading profiles from <code>GET /api/profiles</code>...
            </div>
          ) : activeCard ? (
            <article
              className="swipe-card"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={() => {
                setStartPos(null);
                setDragOffset({ x: 0, y: 0 });
              }}
              style={{
                transform: `translate(${dragOffset.x}px, ${dragOffset.y}px) rotate(${dragOffset.x * 0.04}deg)`,
              }}
            >
              <div className="swipe-card-banner" style={{ backgroundColor: activeCard.accent }}>
                <div className="avatar-circle" aria-hidden="true">
                  {activeCard.initials}
                </div>
                <div>
                  <span className="card-vibe">{activeCard.vibe}</span>
                  <h3>
                    {activeCard.name}, {activeCard.age}
                  </h3>
                  <span className="card-district">{activeCard.district}</span>
                </div>
                <span className="deck-counter">
                  {remainingCards.length} left
                </span>
              </div>

              <div className="swipe-card-body">
                <p className="card-bio">{activeCard.bio}</p>
                <div className="tag-list">
                  {activeCard.tags.map((tag) => (
                    <span key={tag} className="tag">
                      {tag}
                    </span>
                  ))}
                </div>
                <p className="compat-hint">
                  <strong>Boundary Note:</strong> {activeCard.compatibilityHint}
                </p>
              </div>
            </article>
          ) : (
            <div className="swipe-empty">
              <h3>All profiles reviewed!</h3>
              <p>
                Final asymmetric score: <strong>{score}</strong>. Press{' '}
                <code>Backspace</code> or click <strong>Undo</strong> to pop cards back from the LIFO stack.
              </p>
            </div>
          )}

          <div className="swipe-controls">
            <button
              type="button"
              className="swipe-btn pass"
              disabled={!activeCard}
              aria-label="Pass current profile (ArrowLeft, -5 points)"
              onClick={() => performSwipe('PASS', 'Button Pass')}
            >
              ← Pass (-5)
            </button>
            <button
              type="button"
              className="swipe-btn undo"
              disabled={history.length === 0}
              aria-label="Undo last swipe (Backspace)"
              onClick={() => undoLastSwipe('Button Undo')}
            >
              ⌫ Undo ({history.length})
            </button>
            <button
              type="button"
              className="swipe-btn super"
              disabled={!activeCard}
              aria-label="Super like current profile (ArrowUp, +25 points)"
              onClick={() => performSwipe('SUPER', 'Button Super')}
            >
              ↑ Super (+25)
            </button>
            <button
              type="button"
              className="swipe-btn like"
              disabled={!activeCard}
              aria-label="Like current profile (ArrowRight, +10 points)"
              onClick={() => performSwipe('LIKE', 'Button Like')}
            >
              → Like (+10)
            </button>
          </div>

          <p className="gesture-status" aria-live="polite">
            <strong>Last Event:</strong> {lastGesture}
          </p>
        </div>

        <aside className="swipe-sidebar" aria-label="Swipe telemetry and LIFO history">
          <div className="panel-card">
            <h3>Derived Score Breakdown</h3>
            <dl className="semantic-dl compact">
              <div>
                <dt>LIKE (+10)</dt>
                <dd>{counts.LIKE}</dd>
              </div>
              <div>
                <dt>SUPER (+25)</dt>
                <dd>{counts.SUPER}</dd>
              </div>
              <div>
                <dt>PASS (-5)</dt>
                <dd>{counts.PASS}</dd>
              </div>
              <div>
                <dt>Total Score</dt>
                <dd>
                  <strong>{score}</strong>
                </dd>
              </div>
            </dl>
          </div>

          <div className="panel-card">
            <h3>LIFO Undo Stack (Top → Bottom)</h3>
            {history.length === 0 ? (
              <p className="muted">Stack empty. Swipe a card to push onto the LIFO stack.</p>
            ) : (
              <ol className="lifo-list">
                {[...history].reverse().map((entry, idx) => (
                  <li key={`${entry.profile.profileId}-${idx}`}>
                    <span className={`action-pill ${entry.action.toLowerCase()}`}>
                      {entry.action}
                    </span>
                    <span>{entry.profile.name}</span>
                    <span className="muted">{entry.source}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="panel-card">
            <h3>Express + Mongoose 8 Sync</h3>
            {lastSync ? (
              <dl className="semantic-dl compact">
                <div>
                  <dt>HTTP Status</dt>
                  <dd className="status-ok">{lastSync.status} Created</dd>
                </div>
                <div>
                  <dt>Record</dt>
                  <dd>
                    {lastSync.action} · {lastSync.profileName}
                  </dd>
                </div>
                <div className="dl-full">
                  <dt>UUID</dt>
                  <dd>
                    <code>{lastSync.swipeId}</code>
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="muted">
                Connected to <code>GET /api/profiles</code> ({profiles.length} loaded). Swipe to trigger{' '}
                <code>POST /api/swipe</code>.
              </p>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
