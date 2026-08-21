'use client';

import { PaintBrush, SpeakerHigh } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { getBrowserAccessToken } from '../../lib/auth';
import { playSuccessHaptic } from '../../lib/haptics';
import { DEFAULT_PREFERENCES, preferencesToRequest, type PreferenceRecord } from '../../lib/private-alpha';
import { Panel } from '../common/Panel';
import { applyPreferenceDom, PREFERENCE_EVENT } from './PreferenceRuntime';

export function PreferencesPanel({ designPreview = false }: { designPreview?: boolean }) {
  const [preferences, setPreferences] = useState<PreferenceRecord>({ ...DEFAULT_PREFERENCES });
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (designPreview) return;
    let active = true;
    void getBrowserAccessToken().then(async (token) => {
      if (!token) return;
      const response = await fetch('/api/preferences', { cache: 'no-store', headers: { authorization: `Bearer ${token}` } });
      const body = await response.json();
      if (active && response.ok && body?.preferences) setPreferences(body.preferences);
    });
    return () => { active = false; };
  }, [designPreview]);

  function change(next: PreferenceRecord) {
    setPreferences(next);
    if (!designPreview) {
      applyPreferenceDom(next);
      window.dispatchEvent(new CustomEvent(PREFERENCE_EVENT, { detail: next }));
    }
  }

  async function save() {
    if (designPreview) return;
    setBusy(true); setStatus('');
    try {
      const token = await getBrowserAccessToken();
      if (!token) throw new Error('Your sign-in has expired.');
      const response = await fetch('/api/preferences', { method: 'PUT', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify(preferencesToRequest(preferences)) });
      const body = await response.json();
      if (!response.ok) throw new Error(body?.error ?? 'Preferences could not be saved.');
      change(body.preferences);
      setStatus('Appearance preferences saved.');
      playSuccessHaptic();
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Preferences could not be saved.'); }
    finally { setBusy(false); }
  }

  return <Panel title="APPEARANCE" className="detail-panel preferences-panel">
    <div className="preferences-heading"><span><PaintBrush size={22} weight="duotone"/></span><div><strong>Make the dashboard feel like yours</strong><small>Theme, type, accent, and motion follow this account.</small></div></div>
    <div className="preferences-grid">
      <label>Theme<select value={preferences.theme_mode} onChange={(event) => change({ ...preferences, theme_mode: event.target.value as PreferenceRecord['theme_mode'] })}><option value="system">Follow device</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
      <label>Typeface<select value={preferences.font_choice} onChange={(event) => change({ ...preferences, font_choice: event.target.value as PreferenceRecord['font_choice'] })}><option value="nunito">Nunito</option><option value="arial">Arial</option><option value="system">System</option></select></label>
      <label>Accent<select value={preferences.accent_choice} onChange={(event) => change({ ...preferences, accent_choice: event.target.value as PreferenceRecord['accent_choice'] })}><option value="emerald">Emerald</option><option value="cobalt">Cobalt</option><option value="violet">Violet</option><option value="amber">Amber</option></select></label>
      <label className="preference-toggle"><input type="checkbox" checked={preferences.reduce_motion} onChange={(event) => change({ ...preferences, reduce_motion: event.target.checked })}/><span>Reduce motion</span></label>
      <label className="preference-toggle"><input type="checkbox" checked={preferences.haptics_enabled} onChange={(event) => change({ ...preferences, haptics_enabled: event.target.checked })}/><span><SpeakerHigh size={15}/>Interface haptics</span></label>
    </div>
    <button className="command-primary" type="button" disabled={designPreview || busy} onClick={save}>{busy ? 'Saving…' : designPreview ? 'Preferences are read-only in demo' : 'Save appearance'}</button>
    {status ? <p className="settings-inline-status" role="status">{status}</p> : null}
  </Panel>;
}
