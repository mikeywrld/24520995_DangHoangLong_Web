import { useMemo } from 'react';
import { NavLink, Outlet } from 'react-router';
import { computeDisproportionalityMatrix, TRIBUNAL_CASES } from './tribunalData.js';

export default function FairPlayAppealPortal() {
  // Disproportionality Derived Matrix computed synchronously during render (Slide 33)
  const matrix = useMemo(() => computeDisproportionalityMatrix(TRIBUNAL_CASES), []);

  return (
    <section className="module-section" aria-labelledby="hw3-heading">
      <div className="module-header">
        <div>
          <span className="eyebrow">HOMEWORK 3 · MULTI-ROUTE DOSSIER + ZERO-DRIFT SLA + CONTEXT FORM</span>
          <h2 id="hw3-heading">Esports Fair-Play Appeal Tribunal — Himass &amp; TanVuu Case Study</h2>
          <p className="module-desc">
            Nested React Router v7 dossier routing (<code>/appeal/dossier/:playerID</code>),{' '}
            <code>useMemo</code> Disproportionality Derived Matrix, zero-drift{' '}
            <code>useAppealSlaTimer()</code> with Page Visibility API resync, and synchronous Context Form
            Engine.
          </p>
        </div>
      </div>

      {/* Disproportionality Derived Matrix */}
      <div className="panel-card matrix-card">
        <h3>Disproportionality Derived Matrix (Computed via useMemo)</h3>
        <div className="table-wrap">
          <table className="matrix-table">
            <thead>
              <tr>
                <th>Player</th>
                <th>Case Code</th>
                <th>Issued Penalty</th>
                <th>Precedent Baseline</th>
                <th>Excess Days</th>
                <th>Disproportionality Ratio</th>
                <th>Assessment</th>
              </tr>
            </thead>
            <tbody>
              {matrix.map((row) => (
                <tr key={row.id}>
                  <td>
                    <strong>{row.playerName}</strong>
                  </td>
                  <td>
                    <code>{row.caseCode}</code>
                  </td>
                  <td>{row.issuedPenaltyDays} days</td>
                  <td>{row.precedentBaselineDays} days</td>
                  <td>+{row.excessDays} days</td>
                  <td>
                    <strong>{row.ratio}×</strong>
                  </td>
                  <td>
                    <span className="badge-warn">{row.severityBand}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Master-Detail CSS Grid Layout (Slide 10 & Slide 23) */}
      <div className="tribunal-grid">
        <nav className="dossier-sidebar" aria-label="Player case dossiers">
          <h3>Case Dossiers</h3>
          {TRIBUNAL_CASES.map((item) => (
            <NavLink
              key={item.id}
              to={`/appeal/dossier/${item.id}`}
              className={({ isActive }) => (isActive ? 'dossier-link active' : 'dossier-link')}
            >
              <strong>{item.playerName}</strong>
              <span>{item.caseCode}</span>
            </NavLink>
          ))}
          <NavLink
            to="/appeal/dossier/unknown-player"
            className={({ isActive }) => (isActive ? 'dossier-link active' : 'dossier-link')}
          >
            <strong>Test 404 Guard</strong>
            <span>/dossier/unknown-player</span>
          </NavLink>
        </nav>

        <div className="dossier-main">
          <Outlet />
        </div>
      </div>
    </section>
  );
}
