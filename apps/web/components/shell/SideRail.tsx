'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLiveSim } from '../live/LiveSimProvider';
import {
  Bell, Briefcase, CalendarBlank, ChartBar, ClockCounterClockwise, Coins, DiamondsFour,
  DeviceMobile, FloppyDisk, GearSix, GlobeHemisphereWest, Heartbeat, House, Lightbulb,
  MapTrifold, PawPrint, PlugsConnected, Star, Trophy, UserCircle, UsersThree
} from '@phosphor-icons/react';

const navItems = [
  ['Dashboard', '/dashboard', House],
  ['My Sim', '/sim', UserCircle],
  ['Needs', '/needs', Heartbeat],
  ['Skills', '/skills', ChartBar],
  ['Aspiration', '/aspiration', Star],
  ['Career', '/career', Briefcase],
  ['Relationships', '/relationships', UsersThree],
  ['Calendar', '/calendar', CalendarBlank],
  ['Milestones', '/milestones', Trophy],
  ['Save History', '/history', ClockCounterClockwise],
  ['Social', '/social', UsersThree],
  ['Phone', '/phone', DeviceMobile],
  ['Map', '/map', MapTrifold],
  ['Home', '/home', House],
  ['Pets', '/pets', PawPrint],
  ['Integrations', '/integrations', PlugsConnected],
  ['Saves', '/saves', FloppyDisk],
  ['Suggestions', '/suggestions', Lightbulb],
  ['Notifications', '/notifications', Bell],
  ['Android', '/android', DeviceMobile],
  ['Settings', '/settings', GearSix]
] as const;

export function SideRail({ demoSection = null }: { demoSection?: string | null }) {
  const { state, status, designPreview } = useLiveSim();
  const pathname = usePathname();
  const world = state?.profile?.currentWorld;

  return (
    <aside className="side-rail" aria-label="Primary">
      <div className="brand-lockup">
        <span className="brand-mark" aria-hidden="true"><DiamondsFour size={34} weight="fill" /></span>
        <div>
          <strong>CHRIS SAVE</strong>
          <span>Your Life. Your Sim.</span>
        </div>
      </div>
      <nav className="side-nav">
        {navItems.map(([label, href, Icon]) => {
          const section = href === '/dashboard' ? null : href.slice(1);
          const destination = designPreview ? (section ? `/demo?section=${section}` : '/demo') : href;
          const active = designPreview ? pathname === '/demo' && demoSection === section : pathname === href;
          return <Link className={active ? 'side-nav__item side-nav__item--active' : 'side-nav__item'} href={destination} key={href}>
            <Icon className="side-nav__icon" size={20} weight="duotone" aria-hidden="true" />
            <span>{label}</span>
          </Link>;
        })}
      </nav>
      <div className="rail-world" data-live-status={status}>
        <GlobeHemisphereWest size={25} weight="duotone" aria-hidden="true" />
        <div>
          <strong>{world ?? (status === 'error' ? 'Unavailable' : 'Live world')}</strong>
          <span>{designPreview ? 'Current World · Preview' : world ? 'Current World' : status === 'empty' ? 'Sign in to view' : 'Connecting'}</span>
        </div>
      </div>
      <div className="rail-balance">
        <span aria-hidden="true"><Coins size={25} weight="duotone" /></span>
        <div><small>Simoleons</small><strong>§{Number(state?.profile?.householdFunds ?? 0).toLocaleString()}</strong></div>
      </div>
    </aside>
  );
}
