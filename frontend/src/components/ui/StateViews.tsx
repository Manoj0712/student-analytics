export const FullPageMessage = ({ title, subtitle }: { title: string; subtitle?: string }) => (
  <div className="centered">
    <div className="card">
      <h2>{title}</h2>
      {subtitle && <p className="muted">{subtitle}</p>}
    </div>
  </div>
);

export const EmptyState = ({ title, subtitle }: { title: string; subtitle?: string }) => (
  <div className="stack">
    <div className="card">
      <h2>{title}</h2>
      {subtitle && <p className="muted">{subtitle}</p>}
    </div>
  </div>
);

