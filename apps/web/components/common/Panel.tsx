import type { ReactNode } from 'react';

export function Panel({ title, className = '', children }: { title?: string; className?: string; children: ReactNode }) {
  return (
    <section className={`sim-panel ${className}`.trim()}>
      {title ? <h2 className="sim-panel__title">{title}</h2> : null}
      {children}
    </section>
  );
}
