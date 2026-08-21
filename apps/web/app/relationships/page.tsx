import { LiveSectionPage } from '../../components/live/LiveSectionPage';
import { AppShell } from '../../components/shell/AppShell';

export default function Page() {
  return <AppShell><LiveSectionPage section="relationships" /></AppShell>;
}
