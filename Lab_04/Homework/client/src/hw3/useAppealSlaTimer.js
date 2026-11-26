import { useEffect, useState } from 'react';

export function formatRemainingMs(ms) {
  const safe = Math.max(0, Math.floor(ms / 1000));
  const hours = String(Math.floor(safe / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((safe % 3600) / 60)).padStart(2, '0');
  const seconds = String(safe % 60).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

export function useAppealSlaTimer(deadlineMs) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [resyncCount, setResyncCount] = useState(0);

  useEffect(() => {
    const resyncWithClock = () => {
      setNowMs(Date.now());
    };

    const intervalId = window.setInterval(resyncWithClock, 1000);

    // High-precision zero-drift resync via Page Visibility API (Slide 33)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        resyncWithClock();
        setResyncCount((c) => c + 1);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [deadlineMs]);

  const remainingMs = Math.max(0, deadlineMs - nowMs);
  return {
    remainingMs,
    formatted: formatRemainingMs(remainingMs),
    isExpired: remainingMs === 0,
    resyncCount,
    lastClockSync: new Date(nowMs).toISOString(),
  };
}
