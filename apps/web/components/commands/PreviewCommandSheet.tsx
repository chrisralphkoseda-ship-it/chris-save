import type { ReactNode } from 'react';
import { X } from '@phosphor-icons/react';

export function PreviewCommandSheet({
  triggerClassName,
  openLabel,
  closeLabel,
  icon,
  children
}: {
  triggerClassName: string;
  openLabel: string;
  closeLabel: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <details className="preview-command-details">
      <summary className={triggerClassName}>
        <span className="preview-command-trigger-state preview-command-trigger-state--open">
          {icon}
          <span>{openLabel}</span>
        </span>
        <span className="preview-command-trigger-state preview-command-trigger-state--close">
          <X size={18} weight="bold" aria-hidden="true" />
          <span>{closeLabel}</span>
        </span>
      </summary>
      <div className="command-sheet-backdrop">{children}</div>
    </details>
  );
}
