import { Compass, Lightbulb, Mountains } from '@phosphor-icons/react';
import type { DashboardViewModel } from '../../lib/view-model';
import { Panel } from '../common/Panel';

const icons = [Lightbulb, Compass, Mountains] as const;

export function TraitsPanel({ traits }: { traits: DashboardViewModel['traits'] }) {
  return <Panel title="TRAITS" className="traits-panel">
    {traits.length ? <div className="traits-list">
      {traits.slice(0, 3).map((trait, index) => {
        const Icon = icons[index % icons.length]!;
        return <span className="trait-chip" key={trait}><Icon size={18} weight="duotone" aria-hidden="true"/>{trait}</span>;
      })}
    </div> : <p className="empty-state">No traits recorded.</p>}
  </Panel>;
}
