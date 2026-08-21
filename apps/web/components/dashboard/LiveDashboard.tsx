'use client';

import { useMemo } from 'react';
import { useLiveSim } from '../live/LiveSimProvider';
import { toDashboardViewModel } from '../../lib/view-model';
import { SimProfileCard } from '../sim/SimProfileCard';
import { NeedsPanel } from '../needs/NeedsPanel';
import { TraitsPanel } from '../traits/TraitsPanel';
import { AspirationPanel } from '../aspiration/AspirationPanel';
import { MoodPanel } from '../mood/MoodPanel';
import { SkillsPanel } from '../skills/SkillsPanel';
import { CareerPanel } from '../career/CareerPanel';
import { UpcomingPanel } from '../schedule/UpcomingPanel';
import { QuickLog } from '../commands/QuickLog';
import { NeedEditor } from '../commands/NeedEditor';
import { AdvancedControlPanel } from '../commands/AdvancedControlPanel';

export function LiveDashboard() {
  const { state, status, designPreview } = useLiveSim();

  const vm = useMemo(() => state ? toDashboardViewModel(state) : null, [state]);
  if (!vm) return <div className="dashboard-status" data-status={status}>{status === 'empty' ? 'Sign in to connect your live Sim.' : status === 'error' ? 'Live Sim connection unavailable.' : 'Connecting to live Sim…'}</div>;

  return (
    <div className="dashboard-grid" data-state-version={designPreview ? undefined : vm.stateVersion}>
      {designPreview ? <div className="preview-banner" role="status"><strong>Design preview</strong><span>Local visual fixture · live writes are disabled</span></div> : null}
      <SimProfileCard vm={vm} />
      <div className="needs-stack"><NeedsPanel needs={vm.needs} /><NeedEditor needs={vm.needs} stateVersion={vm.stateVersion} designPreview={designPreview} /></div>
      <TraitsPanel traits={vm.traits} />
      <AspirationPanel aspiration={vm.aspiration} />
      <MoodPanel mood={vm.mood} />
      <SkillsPanel skills={vm.skills} />
      <CareerPanel career={vm.career} designPreview={designPreview} />
      <UpcomingPanel upcoming={vm.upcoming} designPreview={designPreview} />
      <div className="dashboard-controls"><QuickLog stateVersion={vm.stateVersion} designPreview={designPreview} /><AdvancedControlPanel stateVersion={vm.stateVersion} designPreview={designPreview} /></div>
    </div>
  );
}
