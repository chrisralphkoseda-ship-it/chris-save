import { Panel } from '../common/Panel';
import type { DashboardNeed } from '../../lib/view-model';
import { ChatCircleDots, ForkKnife, GameController, MoonStars, Shower, Smiley, Toilet } from '@phosphor-icons/react';
import { areNeedsAllGood } from '../../lib/needs-summary';

const icons = { bladder: Toilet, hunger: ForkKnife, energy: MoonStars, fun: GameController, social: ChatCircleDots, hygiene: Shower } as const;

export function NeedsPanel({ needs }: { needs: DashboardNeed[] }) {
  const allGood = areNeedsAllGood(needs);
  return (
    <Panel className="needs-panel">
      <div className="panel-heading"><h2 className="sim-panel__title">NEEDS</h2>{allGood ? <span className="all-good"><Smiley size={18} weight="fill" aria-hidden="true" />All Good</span> : null}</div>
      <div className="needs-grid">
        {needs.map((need) => {
          const Icon = icons[need.key as keyof typeof icons] ?? Smiley;
          return (
          <div className="need-row" key={need.key} aria-label={`${need.label} ${Math.round(need.value)} percent`}>
            <div className="need-icon" aria-hidden="true"><Icon size={25} weight="fill" /></div>
            <div className="need-copy">
              <div className="need-label"><strong>{need.label}</strong><span>{Math.round(need.value)}%</span></div>
              <div className="need-track"><span style={{ width: `${need.value}%` }} /></div>
            </div>
          </div>
        )})}
      </div>
    </Panel>
  );
}
