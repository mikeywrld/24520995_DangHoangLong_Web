import { useEffect, useState } from 'react';

export function useSwipeApi() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastSync, setLastSync] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfiles() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/profiles', { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status} loading profiles`);
        const data = await res.json();
        if (!controller.signal.aborted) {
          setProfiles(data);
        }
      } catch (err) {
        if (!controller.signal.aborted && err.name !== 'AbortError') {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadProfiles();
    return () => controller.abort();
  }, []);

  const persistSwipe = async ({ profileId, profileName, action }) => {
    try {
      const res = await fetch('/api/swipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId, profileName, action }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.error || `HTTP ${res.status}`);
      }
      setLastSync({
        status: res.status,
        swipeId: payload.swipeId,
        action: payload.action,
        profileName: payload.profileName,
        timestamp: payload.timestamp,
      });
      return payload;
    } catch (err) {
      setError(err.message);
      return null;
    }
  };

  return { profiles, loading, error, lastSync, persistSwipe };
}
