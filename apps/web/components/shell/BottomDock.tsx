'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { CalendarBlank, CloudCheck, DeviceMobile, FastForward, GearSix, House, MapPin, Pause, Play, Sun } from '@phosphor-icons/react';
import { useLiveSim } from '../live/LiveSimProvider';
import { AvatarView } from '../avatar/AvatarView';

function formatSyncedAt(value: string | null) {
  if (!value) return 'Awaiting live state';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Live state connected';
  return new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(date);
}

export function BottomDock() {
  const { state, status, syncedAt, designPreview, account } = useLiveSim();
  const name = state?.profile?.name;
  const mood = state?.dominantEmotion ?? (status === 'error' ? 'Unavailable' : status === 'empty' ? 'Sign in' : 'Connecting');
  const syncLabel = useMemo(() => formatSyncedAt(syncedAt), [syncedAt]);

  return (
    <footer className="bottom-dock" data-testid="bottom-dock" data-live-status={status}>
      <div className="bottom-dock__sim">
        <span className="dock-avatar" aria-hidden="true"><AvatarView avatar={account?.avatar ?? null} name={name ?? 'Live Sim'} /></span>
        <div className="dock-sim-copy"><strong>{name ?? 'Live Sim'}</strong><span className="dock-mood">{mood}</span></div>
      </div>
      <div className="bottom-dock__actions" aria-label="Visual simulation controls">
        <button type="button" aria-label="Pause unavailable" title="Simulation controls are visual only" disabled><Pause size={20} weight="fill" aria-hidden="true" /></button>
        <button type="button" className="play" aria-label="Play unavailable" title="Simulation controls are visual only" disabled><Play size={23} weight="fill" aria-hidden="true" /></button>
        <button type="button" aria-label="Faster unavailable" title="Simulation controls are visual only" disabled><FastForward size={20} weight="fill" aria-hidden="true" /></button>
      </div>
      <div className="bottom-dock__time">
        <div><CloudCheck size={19} weight="duotone" aria-hidden="true" /><span>{designPreview ? 'Local preview' : syncLabel}</span></div>
        {designPreview ? <><div><Sun size={19} weight="duotone" aria-hidden="true" /><span>24°C</span></div><div><MapPin size={19} weight="duotone" aria-hidden="true" /><span>Willow Creek</span></div></> : <strong>Last synced</strong>}
      </div>
      <nav className="mobile-nav" aria-label="Mobile primary navigation">
        <Link href={designPreview ? '/demo' : '/dashboard'}><House size={21} weight="duotone"/><span>Home</span></Link>
        <Link href={designPreview ? '/demo?section=phone' : '/phone'}><DeviceMobile size={21} weight="duotone"/><span>Phone</span></Link>
        <Link href={designPreview ? '/demo?section=calendar' : '/calendar'}><CalendarBlank size={21} weight="duotone"/><span>Planner</span></Link>
        <Link href={designPreview ? '/demo?section=settings' : '/settings'}><GearSix size={21} weight="duotone"/><span>Settings</span></Link>
      </nav>
    </footer>
  );
}
