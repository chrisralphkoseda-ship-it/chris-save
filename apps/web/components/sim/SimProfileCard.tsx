'use client';

import { Panel } from '../common/Panel';
import type { DashboardViewModel } from '../../lib/view-model';
import { Briefcase, House, MapPin, UserCircle } from '@phosphor-icons/react';
import { AvatarView } from '../avatar/AvatarView';
import { useLiveSim } from '../live/LiveSimProvider';

export function SimProfileCard({ vm }: { vm: DashboardViewModel }) {
  const { account } = useLiveSim();
  return (
    <Panel className="profile-panel">
      <div className="profile-portrait"><AvatarView avatar={account?.avatar ?? null} name={vm.profile.name} priority /></div>
      <div className="profile-copy">
        <h1>{vm.profile.name}</h1>
        <strong className="life-stage">{vm.profile.lifeStage}</strong>
        <dl>
          <div><dt><UserCircle size={17} weight="duotone" aria-hidden="true" />Life Stage</dt><dd>{vm.profile.lifeStage}</dd></div>
          <div><dt><Briefcase size={17} weight="duotone" aria-hidden="true" />Career</dt><dd>{vm.career?.title ?? 'No career recorded'}</dd></div>
          <div><dt><MapPin size={17} weight="duotone" aria-hidden="true" />World</dt><dd>{vm.profile.currentWorld}</dd></div>
          <div><dt><House size={17} weight="duotone" aria-hidden="true" />Home</dt><dd>{vm.profile.homeLabel ?? 'No home recorded'}</dd></div>
        </dl>
      </div>
    </Panel>
  );
}
