'use client';

import { useEffect, useState } from 'react';
import { getBrowserAccessToken } from '../../lib/auth';
import { Panel } from '../common/Panel';
import { DESIGN_PREVIEW_WRITE_MESSAGE } from '../../lib/design-preview';

type HistoryEvent = {
  id: string;
  event_kind: string;
  source_surface: string;
  occurred_at: string;
  resulting_state_version: number;
  payload_json: Record<string, unknown>;
};

export function HistoryPanel({ designPreview = false }: { designPreview?: boolean }) {
  const [events, setEvents] = useState<HistoryEvent[]>([]);
  const [status, setStatus] = useState<'loading'|'ready'|'error'>('loading');

  useEffect(() => {
    if (designPreview) {
      setStatus('ready');
      return;
    }
    let disposed = false;
    void getBrowserAccessToken().then(async (token) => {
      if (!token) { if (!disposed) setStatus('ready'); return; }
      const response = await fetch('/api/history?limit=50', { cache:'no-store', headers:{ authorization:`Bearer ${token}` } });
      if (!response.ok) throw new Error('Unable to read history');
      const body = await response.json();
      if (!disposed) { setEvents(Array.isArray(body.events) ? body.events : []); setStatus('ready'); }
    }).catch(() => { if (!disposed) setStatus('error'); });
    return () => { disposed = true; };
  }, [designPreview]);

  return (
    <Panel title="SAVE HISTORY" className="detail-panel">
      {status === 'loading' ? <p className="empty-state">Loading canonical event history…</p> : null}
      {status === 'error' ? <p className="empty-state">History is temporarily unavailable.</p> : null}
      {status === 'ready' && events.length === 0 ? <p className="empty-state">{designPreview ? `${DESIGN_PREVIEW_WRITE_MESSAGE} Canonical history is not loaded.` : 'No life events recorded yet.'}</p> : null}
      {events.length ? <div className="history-list">{events.map((event) => (
        <article className="history-row" key={event.id}>
          <div><strong>{event.event_kind.replaceAll('_',' ')}</strong><span>{event.source_surface.replaceAll('_',' ')}</span></div>
          <div><strong>v{event.resulting_state_version}</strong><time>{new Date(event.occurred_at).toLocaleString()}</time></div>
        </article>
      ))}</div> : null}
    </Panel>
  );
}
