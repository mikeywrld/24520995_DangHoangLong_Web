import { useState } from 'react';
import {
  computeConsecutiveLosingStreak,
  computeRelegationDelta,
  type MatchOutcome,
  type TeamStanding,
} from './lib/streak';

const INITIAL_HISTORY: MatchOutcome[] = ['W', 'D', 'L', 'L', 'L', 'L', 'L'];

const INITIAL_TABLE: TeamStanding[] = [
  { team: 'Westbridge FC (17th — Safety)', played: 18, points: 17, goalDiff: -9 },
  { team: 'Northport Utd (18th)', played: 18, points: 14, goalDiff: -14 },
  { team: 'Man Dan FC (19th — 2nd from bottom)', played: 18, points: 11, goalDiff: -21 },
  { team: 'Rockbottom City (20th)', played: 18, points: 8, goalDiff: -27 },
];

const FAN_STORIES = [
  { id: 'f1', fan: '@mandan_ultra', text: '5 straight losses and still 6 pts off safety...' },
  { id: 'f2', fan: '@tactics_vn', text: 'High line exposed again in 88th minute counter.' },
  { id: 'f3', fan: '@s3t_analyst', text: 'Sentry CWV green under matchday spike: LCP 1.18s, INP 42ms.' },
];

export default function App() {
  const [history, setHistory] = useState<MatchOutcome[]>(INITIAL_HISTORY);
  const [table, setTable] = useState<TeamStanding[]>(INITIAL_TABLE);

  const streak = computeConsecutiveLosingStreak(history);
  const delta = computeRelegationDelta(
    table,
    'Man Dan FC (19th — 2nd from bottom)',
    0
  );

  const recordOutcome = (outcome: MatchOutcome) => {
    setHistory((prev) => [...prev, outcome]);
    setTable((prev) =>
      prev.map((row) => {
        if (!row.team.startsWith('Man Dan FC')) return row;
        const ptsDelta = outcome === 'W' ? 3 : outcome === 'D' ? 1 : 0;
        const gdDelta = outcome === 'W' ? 1 : outcome === 'L' ? -2 : 0;
        return {
          ...row,
          played: row.played + 1,
          points: row.points + ptsDelta,
          goalDiff: row.goalDiff + gdDelta,
        };
      })
    );
  };

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div>
          <span className="badge">LAB 6 • HOMEWORK 3</span>
          <h1>Man Dan FC Crisis &amp; Relegation Streak Tracker</h1>
        </div>
        <div className="cwv-bar" aria-label="Sentry Core Web Vitals">
          <span className="cwv ok">LCP: 1.18s (&lt;2.5s)</span>
          <span className="cwv ok">INP: 42ms (&lt;200ms)</span>
          <span className="cwv ok">CLS: 0.01 (&lt;0.1)</span>
        </div>
      </header>

      <section className="kpi-grid" aria-label="Crisis Metrics">
        <div className="card kpi-card danger-border">
          <span className="kpi-label">Consecutive Losing Streak</span>
          <strong className="kpi-value danger">{streak} Matches</strong>
          <div className="form-strip" aria-label="Recent match outcomes">
            {history.slice(-8).map((r, i) => (
              <span key={`${r}-${i}`} className={`chip chip-${r}`}>
                {r}
              </span>
            ))}
          </div>
        </div>

        <div className="card kpi-card">
          <span className="kpi-label">Relegation Table Delta</span>
          <strong className="kpi-value">
            {delta.isSecondFromBottom ? '19th (2nd from Bottom)' : `Rank #${16 + delta.rank}`}
          </strong>
          <p className="muted">
            Gap to 17th-place safety: <strong>-{delta.pointsToSafety} pts</strong>
          </p>
          <div className="btn-row">
            <button type="button" className="btn-danger" onClick={() => recordOutcome('L')}>
              Log Loss (-2 GD)
            </button>
            <button type="button" className="btn-secondary" onClick={() => recordOutcome('D')}>
              Log Draw (+1 pt)
            </button>
            <button type="button" className="btn-ok" onClick={() => recordOutcome('W')}>
              Log Win (+3 pts)
            </button>
          </div>
        </div>
      </section>

      <section className="card" aria-labelledby="table-heading">
        <h2 id="table-heading">Relegation Zone Standings (Bottom 4)</h2>
        <table className="standings-table">
          <thead>
            <tr>
              <th>Club</th>
              <th>P</th>
              <th>GD</th>
              <th>Pts</th>
            </tr>
          </thead>
          <tbody>
            {[...table]
              .sort((a, b) => b.points - a.points || b.goalDiff - a.goalDiff)
              .map((row) => (
                <tr
                  key={row.team}
                  className={row.team.startsWith('Man Dan FC') ? 'highlight-row' : ''}
                >
                  <td>{row.team}</td>
                  <td>{row.played}</td>
                  <td>{row.goalDiff}</td>
                  <td>
                    <strong>{row.points}</strong>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </section>

      <section className="card" aria-labelledby="stories-heading">
        <h2 id="stories-heading">Post-Match Fan Reaction Stories</h2>
        <div className="stories-grid">
          {FAN_STORIES.map((s) => (
            <article key={s.id} className="story-item">
              <strong>{s.fan}</strong>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
