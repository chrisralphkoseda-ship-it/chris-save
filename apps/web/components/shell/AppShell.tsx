import type { ReactNode } from 'react';
import { LiveSimProvider } from '../live/LiveSimProvider';
import { BottomDock } from './BottomDock';
import { SideRail } from './SideRail';
import { isDesignPreviewEnabled } from '../../lib/design-preview';
import { PreferenceRuntime } from '../settings/PreferenceRuntime';

export function AppShell({ children, designPreview: designPreviewOverride }: { children: ReactNode; designPreview?: boolean }) {
  const designPreview = designPreviewOverride ?? isDesignPreviewEnabled();
  return (
    <LiveSimProvider designPreview={designPreview}>
      <div className="sim-shell" data-design-preview={designPreview || undefined}>
        <PreferenceRuntime disabled={designPreview} />
        <SideRail />
        <main className="sim-main">{children}</main>
        <BottomDock />
      </div>
    </LiveSimProvider>
  );
}
