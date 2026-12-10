// Pure domain helpers shared by routes (mirrored on the client in src/lib/telemetry.js)

export function badgeState(fps) {
  if (fps >= 59.4) return 'NOMINAL'; // 60fps ± 1%
  if (fps >= 55) return 'MARGINAL';
  return 'DESYNC';
}

export function telemetryReport(reel) {
  const { fps, verticalRecoilDeg, syncOffsetMs, recoilSeries = [] } = reel.telemetry;
  const mean = recoilSeries.length ? recoilSeries.reduce((a, b) => a + b, 0) / recoilSeries.length : verticalRecoilDeg;
  const variance = recoilSeries.length
    ? recoilSeries.reduce((acc, v) => acc + (v - mean) ** 2, 0) / recoilSeries.length
    : 0;
  return {
    reelId: String(reel._id),
    player: reel.player,
    stage: reel.stage,
    fps,
    fpsStability: badgeState(fps),
    verticalRecoilDeg,
    recoilStdDev: Number(Math.sqrt(variance).toFixed(2)),
    syncOffsetMs,
    desync: Math.abs(syncOffsetMs) > 45,
  };
}

export function compareBanTimeline(reel) {
  const { serverBanAt, banReasonCode, handcamRecordedAt, handcamFrames } = reel.banTimeline;
  const banMs = new Date(serverBanAt).getTime();
  const camMs = new Date(handcamRecordedAt).getTime();
  const durationMs = Math.round((handcamFrames / (reel.telemetry.fps || 60)) * 1000);
  const camEndMs = camMs + durationMs;
  const overlaps = banMs >= camMs && banMs <= camEndMs;
  return {
    reelId: String(reel._id),
    player: reel.player,
    banReasonCode,
    serverBanAt: new Date(banMs).toISOString(),
    handcamWindow: { start: new Date(camMs).toISOString(), end: new Date(camEndMs).toISOString(), durationMs },
    deltaMs: banMs - camMs,
    verdict: overlaps
      ? 'BAN_EVENT_INSIDE_HANDCAM_WINDOW'
      : banMs > camEndMs
        ? 'HANDCAM_PREDATES_BAN'
        : 'HANDCAM_AFTER_BAN',
    fpsStability: badgeState(reel.telemetry.fps),
  };
}
