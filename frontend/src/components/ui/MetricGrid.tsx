import type { ReactNode } from 'react';

export const MetricGrid = ({ items }: { items: Array<{ label: string; value: ReactNode }> }) => (
  <div className="metrics">
    {items.map((item) => (
      <div className="metric" key={item.label}>
        <div className="metric-label">{item.label}</div>
        <div className="metric-value">{item.value}</div>
      </div>
    ))}
  </div>
);

