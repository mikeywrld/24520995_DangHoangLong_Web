import { useMemo } from 'react';
import { badgeState, calcZoneDelta } from '../lib/telemetry.js';

/**
 * HW1 Recoil Telemetry HUD (Slide 30 contract).
 * Pure derived calculation during render + GPU-accelerated CSS @keyframes marquee.
 */
export function RecoilTelemetryHud({ telemetry, zone = 'SEA' }) {
  const { fps, verticalRecoilDeg, syncOffsetMs, recoilSeries = [] } = telemetry;

  const regionalVariance = useMemo(
    () => calcZoneDelta(verticalRecoilDeg, zone),
    [verticalRecoilDeg, zone],
  );

  const status = badgeState(fps);
  const badgeClass =
    status === 'NOMINAL' ? 'badge-nominal' : status === 'MARGINAL' ? 'badge-marginal' : 'badge-desync';

  const tickerText = `FPS ${fps.toFixed(1)} · RECOIL ${verticalRecoilDeg}° (${regionalVariance >= 0 ? '+' : ''}${regionalVariance}° vs ${zone}) · SYNC ${syncOffsetMs}ms · SAMPLES [${recoilSeries.slice(0, 8).join(', ')}] · `;

  return (
    <div className="hud-overlay-canvas" aria-label="Recoil telemetry HUD">
      <div className="hud-metrics">
        <span className={`badge ${badgeClass}`}>{status}</span>
        <span>
          <strong>{fps.toFixed(1)}</strong> fps
        </span>
        <span>
          Recoil: <strong>{verticalRecoilDeg}°</strong> ({regionalVariance >= 0 ? '+' : ''}
          {regionalVariance}° {zone})
        </span>
        <span>
          Sync: <strong>{syncOffsetMs}ms</strong>
        </span>
      </div>
      <div className="ticker-viewport" aria-hidden="true">
        <div className="ticker-track">
          <span>{tickerText}</span>
          <span>{tickerText}</span>
        </div>
      </div>
    </div>
  );
}
