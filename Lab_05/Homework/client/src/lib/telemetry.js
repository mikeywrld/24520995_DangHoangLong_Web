// Pure derived telemetry helpers (zero useEffect, mirrors server/src/lib/telemetry.js)

export const ZONE_BASELINES = {
  SEA: 14.5,
  APAC: 15.2,
  KR: 14.0,
  EU: 16.0,
};

export function badgeState(fps) {
  if (fps >= 59.4) return 'NOMINAL'; // 60fps ± 1%
  if (fps >= 55) return 'MARGINAL';
  return 'DESYNC';
}

export function calcZoneDelta(verticalRecoilDeg, zone = 'SEA') {
  const baseline = ZONE_BASELINES[zone] ?? ZONE_BASELINES.SEA;
  return Number((verticalRecoilDeg - baseline).toFixed(2));
}

export function filterAndPaginateReels(items, { player = '', stage = '', currentPage = 1, pageSize = 3 } = {}) {
  const filtered = items.filter(
    (clip) => (!player || clip.player === player) && (!stage || clip.stage === stage),
  );
  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const clampedPage = Math.min(Math.max(1, currentPage), totalPages);
  const visibleItems = filtered.slice(0, clampedPage * pageSize);
  return { filtered, visibleItems, totalPages, clampedPage, hasMore: visibleItems.length < filtered.length };
}
