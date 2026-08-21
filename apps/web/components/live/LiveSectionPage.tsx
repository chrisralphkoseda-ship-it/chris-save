'use client';

import { useMemo } from 'react';
import { toDashboardViewModel } from '../../lib/view-model';
import { CapabilityStatusPanel, type CapabilitySection } from '../capabilities/CapabilityStatusPanel';
import { AspirationPanel } from '../aspiration/AspirationPanel';
import { AvatarStudio } from '../avatar/AvatarStudio';
import { CareerPanel } from '../career/CareerPanel';
import { AdvancedControlPanel } from '../commands/AdvancedControlPanel';
import { NeedEditor } from '../commands/NeedEditor';
import { HistoryPanel } from '../history/HistoryPanel';
import { MilestonesPanel } from '../milestones/MilestonesPanel';
import { PlannerPanel } from '../planner/PlannerPanel';
import { NeedsPanel } from '../needs/NeedsPanel';
import { RelationshipsPanel } from '../relationships/RelationshipsPanel';
import { UpcomingPanel } from '../schedule/UpcomingPanel';
import { SettingsPanel } from '../settings/SettingsPanel';
import { SkillsPanel } from '../skills/SkillsPanel';
import { useLiveSim } from './LiveSimProvider';

export type LiveSection = 'sim'|'needs'|'skills'|'aspiration'|'career'|'relationships'|'calendar'|'milestones'|'history'|'settings'|CapabilitySection;

const capabilitySections = new Set<CapabilitySection>(['social', 'phone', 'map', 'home', 'pets', 'integrations', 'saves', 'suggestions', 'notifications', 'android']);

export function LiveSectionPage({ section }: { section: LiveSection }) {
  const { state, status, designPreview } = useLiveSim();
  const vm = useMemo(() => state ? toDashboardViewModel(state) : null, [state]);

  if (section === 'history') return <div className="detail-page"><HistoryPanel designPreview={designPreview} /></div>;
  if (capabilitySections.has(section as CapabilitySection)) {
    return <div className="detail-page"><CapabilityStatusPanel section={section as CapabilitySection} designPreview={designPreview}/></div>;
  }
  if (!vm) return <div className="dashboard-status" data-status={status}>{status === 'empty' ? 'Sign in to connect your live Sim.' : status === 'error' ? 'Live Sim connection unavailable.' : 'Connecting to live Sim…'}</div>;

  return <div className="detail-page" data-state-version={designPreview ? undefined : vm.stateVersion}>{renderSection(section, vm, state, designPreview)}</div>;
}

function renderSection(section: LiveSection, vm: ReturnType<typeof toDashboardViewModel>, state: any, designPreview: boolean) {
  switch (section) {
    case 'sim': return <AvatarStudio vm={vm} state={state} designPreview={designPreview} />;
    case 'needs': return <><NeedsPanel needs={vm.needs} /><NeedEditor needs={vm.needs} stateVersion={vm.stateVersion} designPreview={designPreview} /></>;
    case 'skills': return <><SkillsPanel skills={vm.skills} /><AdvancedControlPanel stateVersion={vm.stateVersion} designPreview={designPreview} /></>;
    case 'aspiration': return <><AspirationPanel aspiration={vm.aspiration} /><AdvancedControlPanel stateVersion={vm.stateVersion} designPreview={designPreview} /></>;
    case 'career': return <><CareerPanel career={vm.career} designPreview={designPreview} /><AdvancedControlPanel stateVersion={vm.stateVersion} designPreview={designPreview} /></>;
    case 'relationships': return <><RelationshipsPanel relationships={Array.isArray(state?.relationships) ? state.relationships : []} /><AdvancedControlPanel stateVersion={vm.stateVersion} designPreview={designPreview} /></>;
    case 'calendar': return <><UpcomingPanel upcoming={vm.upcoming} designPreview={designPreview} /><PlannerPanel designPreview={designPreview} /></>;
    case 'milestones': return <MilestonesPanel milestones={Array.isArray(state?.milestones) ? state.milestones : []} />;
    case 'settings': return <SettingsPanel state={state} designPreview={designPreview} />;
    case 'history': return null;
  }
}
