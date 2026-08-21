import type { Metadata } from 'next';
import { LiveDashboard } from '../../components/dashboard/LiveDashboard';
import { LiveSectionPage, type LiveSection } from '../../components/live/LiveSectionPage';
import { AppShell } from '../../components/shell/AppShell';

export const metadata: Metadata = { title: 'Chris Save demo' };

const sections = new Set<LiveSection>([
  'sim', 'needs', 'skills', 'aspiration', 'career', 'relationships', 'calendar', 'milestones', 'history', 'settings',
  'social', 'phone', 'map', 'home', 'pets', 'integrations', 'saves', 'suggestions', 'notifications', 'android'
]);

export default async function DemoPage({ searchParams }: { searchParams: Promise<{ section?: string }> }) {
  const { section } = await searchParams;
  const selected = section && sections.has(section as LiveSection) ? section as LiveSection : null;
  return <AppShell designPreview demoSection={selected}>{selected ? <LiveSectionPage section={selected}/> : <LiveDashboard />}</AppShell>;
}
