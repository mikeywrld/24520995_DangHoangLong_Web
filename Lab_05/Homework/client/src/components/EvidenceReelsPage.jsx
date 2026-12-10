import { useEffect, useMemo, useState } from 'react';
import { useAppDispatch, useAppState } from '../context/AppProvider.jsx';
import { api } from '../lib/api.js';
import { filterAndPaginateReels, ZONE_BASELINES } from '../lib/telemetry.js';
import { useTelemetryStream } from '../hooks/useRealtimeRoom.js';
import { ReelCard } from './ReelCard.jsx';
import '../styles/Reels.css';

const PLAYERS = ['', 'Himass', 'TanVuu'];
const STAGES = ['', 'PGS Group Stage', 'PGS Grand Final', 'PNC Qualifier', 'Ranked Scrim'];

/**
 * HW1: #JusticeForHimassTanVuu Telemetry Reels Platform.
 * - Zero-effect derived filtering & pagination via useMemo (no secondary useEffect slicing).
 * - AbortController cleans up the initial fetch on unmount.
 * - Live endorsement counts sync over the Change Stream WebSocket channel (room-telemetry).
 */
export function EvidenceReelsPage() {
  const { reels, filterPlayer, filterStage, currentPage, pageSize, endorsed, auth } = useAppState();
  const dispatch = useAppDispatch();
  const [zone, setZone] = useState('SEA');
  const [busyId, setBusyId] = useState(null);
  const [notice, setNotice] = useState('');

  useTelemetryStream();

  useEffect(() => {
    if (reels.status === 'ready') return undefined;
    const controller = new AbortController();
    dispatch({ type: 'REELS_LOADING' });
    api
      .listReels(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) dispatch({ type: 'REELS_LOADED', payload: data.items });
      })
      .catch((err) => {
        if (!controller.signal.aborted) dispatch({ type: 'REELS_FAILED', payload: err.message });
      });
    return () => controller.abort();
  }, [dispatch, reels.status]);

  // Pure derived filtering & pagination during render (Zero redundant useEffect)
  const { filtered, visibleItems, hasMore } = useMemo(
    () => filterAndPaginateReels(reels.items, { player: filterPlayer, stage: filterStage, currentPage, pageSize }),
    [reels.items, filterPlayer, filterStage, currentPage, pageSize],
  );

  const handleEndorse = async (reelId) => {
    setBusyId(reelId);
    setNotice('');
    try {
      const updated = await api.endorseReel(reelId, auth.token);
      dispatch({ type: 'ENDORSE_SUCCEEDED', payload: updated });
      setNotice(`Endorsed reel ${reelId} (atomic $inc → ${updated.endorsements}).`);
    } catch (err) {
      if (err.status === 409) {
        dispatch({ type: 'ENDORSE_CONFLICT', payload: reelId });
        setNotice('HTTP 409 Conflict: You have already signed this reel (idempotent unique index).');
      } else {
        setNotice(`Endorse failed: ${err.message}`);
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section aria-labelledby="hw1-heading">
      <div className="reels-toolbar">
        <div>
          <h1 id="hw1-heading" style={{ margin: 0, fontSize: '1.35rem' }}>
            #JusticeForHimassTanVuu · 60fps Handcam Reels
          </h1>
          <p className="muted" style={{ margin: '0.2rem 0 0' }}>
            Showing {visibleItems.length} of {filtered.length} verified clips · scroll vertically (snap)
          </p>
        </div>

        <div className="reels-filters">
          <label className="sr-only" htmlFor="filter-player">Filter by player</label>
          <select
            id="filter-player"
            className="select"
            style={{ width: 'auto' }}
            value={filterPlayer}
            onChange={(e) => dispatch({ type: 'SET_FILTER', payload: { player: e.target.value } })}
          >
            {PLAYERS.map((p) => (
              <option key={p || 'all'} value={p}>
                {p || 'All Players'}
              </option>
            ))}
          </select>

          <label className="sr-only" htmlFor="filter-stage">Filter by stage</label>
          <select
            id="filter-stage"
            className="select"
            style={{ width: 'auto' }}
            value={filterStage}
            onChange={(e) => dispatch({ type: 'SET_FILTER', payload: { stage: e.target.value } })}
          >
            {STAGES.map((s) => (
              <option key={s || 'all'} value={s}>
                {s || 'All Stages'}
              </option>
            ))}
          </select>

          <label className="sr-only" htmlFor="zone-select">Telemetry zone</label>
          <select
            id="zone-select"
            className="select"
            style={{ width: 'auto' }}
            value={zone}
            onChange={(e) => setZone(e.target.value)}
          >
            {Object.keys(ZONE_BASELINES).map((z) => (
              <option key={z} value={z}>
                Zone: {z}
              </option>
            ))}
          </select>
        </div>
      </div>

      {notice && (
        <div className="alert" role="status" aria-live="polite">
          {notice}
        </div>
      )}

      {reels.status === 'error' && (
        <div className="alert alert-error" role="alert">
          Could not load reels: {reels.error}
        </div>
      )}

      <div className="reels-feed" role="region" aria-label="Vertical handcam reels feed">
        {visibleItems.map((reel) => (
          <ReelCard
            key={reel._id}
            reel={reel}
            zone={zone}
            endorsed={Boolean(endorsed[reel._id])}
            busy={busyId === reel._id}
            onEndorse={handleEndorse}
          />
        ))}
      </div>

      {hasMore && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '0.85rem' }}>
          <button type="button" className="btn btn-primary" onClick={() => dispatch({ type: 'LOAD_MORE' })}>
            Load more clips ({filtered.length - visibleItems.length} remaining)
          </button>
        </div>
      )}
    </section>
  );
}
