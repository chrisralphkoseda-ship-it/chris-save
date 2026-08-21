import { Panel } from '../common/Panel';
import type { DashboardViewModel } from '../../lib/view-model';
import { Barbell, BookOpenText, CalendarBlank, UsersThree } from '@phosphor-icons/react';
const upcomingIcons = { calendar: CalendarBlank, study: BookOpenText, fitness: Barbell, mentoring: UsersThree } as const;
export function UpcomingPanel({ upcoming, designPreview = false }: { upcoming: DashboardViewModel['upcoming']; designPreview?: boolean }) {
  return <Panel className="upcoming-panel"><div className="panel-heading"><h2 className="sim-panel__title">UPCOMING</h2>{designPreview ? <span className="preview-metadata-label">Preview metadata</span> : null}</div>{upcoming.length ? <ul>{upcoming.map(item=>{const Icon=upcomingIcons[item.kind as keyof typeof upcomingIcons] ?? CalendarBlank;return <li key={item.id}><Icon size={22} weight="duotone" aria-hidden="true" /><time>{item.when}</time><strong>{item.title}</strong><span>{item.time}</span></li>})}</ul> : <p className="empty-state">No upcoming items synced.</p>}</Panel>;
}
