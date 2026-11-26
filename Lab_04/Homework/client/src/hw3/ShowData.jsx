export default function ShowData({ data, receipt }) {
  if (!data) return null;

  return (
    <section className="showdata-panel" aria-live="polite" aria-label="Submitted appeal inspector">
      <div className="showdata-header">
        <h4>Live &lt;ShowData /&gt; Inspector</h4>
        {receipt?.appealId && (
          <span className="status-ok">POST /api/appeals · 201 Created</span>
        )}
      </div>

      {/* Semantic JSON state inspector using <dl>/<dt>/<dd> (Slide 25) */}
      <dl className="semantic-dl compact">
        {Object.entries(data).map(([key, val]) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>{String(val)}</dd>
          </div>
        ))}
        {receipt?.appealId && (
          <div className="dl-full">
            <dt>Server Appeal UUID</dt>
            <dd>
              <code>{receipt.appealId}</code>
            </dd>
          </div>
        )}
      </dl>

      <pre className="json-pre">
        <code>{JSON.stringify({ payload: data, serverReceipt: receipt }, null, 2)}</code>
      </pre>
    </section>
  );
}
