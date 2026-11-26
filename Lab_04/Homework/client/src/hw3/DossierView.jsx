import { useMemo } from 'react';
import { useParams } from 'react-router';
import { TRIBUNAL_CASES } from './tribunalData.js';
import { useAppealSlaTimer } from './useAppealSlaTimer.js';
import { AppealFormProvider, useAppealForm } from './AppealFormContext.jsx';
import AppealInputField from './AppealInputField.jsx';
import ShowData from './ShowData.jsx';

function AppealFormUI({ playerName }) {
  const { isValid, submitting, handleSubmit, submittedSnapshot, serverReceipt } = useAppealForm();

  return (
    <form className="appeal-form" onSubmit={handleSubmit} noValidate>
      <h3>File Formal Appeal — {playerName}</h3>
      <p className="muted">
        Synchronous Context Form Engine (zero <code>useEffect</code> validation waterfalls). Includes
        cross-field email confirmation and live <code>&lt;ShowData /&gt;</code> inspector.
      </p>

      <div className="form-grid">
        <AppealInputField
          name="appellantName"
          label="Appellant / Team Counsel Name"
          placeholder="e.g., Dang Hoang Long (Team Manager)"
        />
        <AppealInputField
          name="evidenceUrl"
          label="HTTPS Evidence Archive URL"
          type="url"
          placeholder="https://tribunal.esports.vn/exhibits/himass-0412"
        />
        <AppealInputField
          name="email"
          label="Official Contact Email"
          type="email"
          placeholder="counsel@esports.vn"
        />
        <AppealInputField
          name="confirmEmail"
          label="Confirm Contact Email (Cross-Field Check)"
          type="email"
          placeholder="counsel@esports.vn"
        />
      </div>

      <AppealInputField
        name="summary"
        label="Grounds for Appeal (minimum 20 characters)"
        placeholder="Cite disproportionality ratio, replay frame timestamps, and procedural notice gaps..."
        multiline
      />

      <div className="form-actions">
        <button type="submit" className="btn-primary" disabled={!isValid || submitting}>
          {submitting ? 'Submitting Appeal...' : 'Submit Fair-Play Appeal'}
        </button>
        <span className={isValid ? 'status-ok' : 'muted'}>
          {isValid ? 'All fields valid — ready to submit' : 'Complete all required fields to enable submit'}
        </span>
      </div>

      <ShowData data={submittedSnapshot} receipt={serverReceipt} />
    </form>
  );
}

export default function DossierView() {
  const { playerID } = useParams();
  const normalizedId = (playerID || '').toLowerCase();
  const record = TRIBUNAL_CASES.find((c) => c.id === normalizedId);

  // Compute stable deadline timestamp per case
  const deadlineMs = useMemo(() => {
    const hours = record ? record.slaHoursRemaining : 0;
    return Date.now() + hours * 3600 * 1000;
  }, [record]);

  const sla = useAppealSlaTimer(deadlineMs);

  // Explicit 404 boundary guard (Slide 23)
  if (!record) {
    return (
      <div role="alert" className="not-found-box">
        <h3>404: Player Dossier Not Found</h3>
        <p>
          No Fair-Play Appeal Tribunal dossier matches <code>/appeal/dossier/{playerID}</code>. Select{' '}
          <strong>Himass</strong> or <strong>TanVuu</strong> from the sidebar.
        </p>
      </div>
    );
  }

  const submitAppealToServer = async (values) => {
    const res = await fetch('/api/appeals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playerId: record.id,
        appellantName: values.appellantName,
        email: values.email,
        evidenceUrl: values.evidenceUrl,
        summary: values.summary,
      }),
    });
    const body = await res.json();
    if (!res.ok) {
      return { error: body.error || `HTTP ${res.status}` };
    }
    return body;
  };

  return (
    <div className="dossier-stack">
      <article className="panel-card">
        <div className="dossier-top">
          <div>
            <span className="tag">{record.caseCode}</span>
            <h3>
              {record.playerName} — {record.team}
            </h3>
          </div>
          <div className="sla-box" aria-live="polite">
            <span className="sla-label">Zero-Drift Appeal SLA Countdown</span>
            <strong className="sla-clock">{sla.formatted}</strong>
            <span className="sla-meta">
              Clock-Delta Sync · Tab Resyncs: {sla.resyncCount}
            </span>
          </div>
        </div>

        {/* Semantic HTML Definition List (Slide 23) */}
        <dl className="semantic-dl">
          <div>
            <dt>Player ID</dt>
            <dd>
              <code>{record.id}</code>
            </dd>
          </div>
          <div>
            <dt>Tribunal Status</dt>
            <dd>{record.status}</dd>
          </div>
          <div>
            <dt>Issued Penalty</dt>
            <dd>{record.issuedPenaltyDays} days</dd>
          </div>
          <div>
            <dt>Precedent Baseline</dt>
            <dd>{record.precedentBaselineDays} days</dd>
          </div>
          <div className="dl-full">
            <dt>Ruling Summary</dt>
            <dd>{record.rulingSummary}</dd>
          </div>
          <div className="dl-full">
            <dt>Technical Audit Findings</dt>
            <dd>{record.keyFindings}</dd>
          </div>
        </dl>
      </article>

      <AppealFormProvider
        key={record.id}
        initialValues={{
          appellantName: '',
          email: '',
          confirmEmail: '',
          evidenceUrl: '',
          summary: '',
        }}
        onValidSubmit={submitAppealToServer}
      >
        <AppealFormUI playerName={record.playerName} />
      </AppealFormProvider>
    </div>
  );
}
