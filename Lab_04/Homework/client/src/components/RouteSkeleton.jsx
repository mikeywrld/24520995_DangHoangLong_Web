export default function RouteSkeleton({ label = 'Loading module...' }) {
  return (
    <section
      className="route-skeleton"
      aria-busy="true"
      aria-live="polite"
      aria-label={label}
    >
      <div className="skeleton-bar skeleton-title" />
      <div className="skeleton-bar skeleton-subtitle" />
      <div className="skeleton-grid">
        <div className="skeleton-card" />
        <div className="skeleton-card" />
        <div className="skeleton-card" />
      </div>
    </section>
  );
}
