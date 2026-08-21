import type { Metadata } from 'next';
import { LiveDashboard } from '../../components/dashboard/LiveDashboard';
import { AppShell } from '../../components/shell/AppShell';

export const metadata: Metadata = { title: 'Chris Save demo' };

export default function DemoPage() {
  return <AppShell designPreview><LiveDashboard /></AppShell>;
}
