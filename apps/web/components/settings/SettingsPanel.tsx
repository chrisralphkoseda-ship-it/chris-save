'use client';

import { Check, Copy, DownloadSimple, LinkSimple, OpenAiLogo, PencilSimple, ShieldCheck, Trash } from '@phosphor-icons/react';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getBrowserSupabaseClient } from '../../lib/auth';
import { PUBLIC_BUILD_SHA, PUBLIC_CHATGPT_APPS_URL, PUBLIC_MCP_SERVER_URL } from '../../lib/public-config';
import { Panel } from '../common/Panel';
import { DESIGN_PREVIEW_WRITE_MESSAGE } from '../../lib/design-preview';
import { useLiveSim } from '../live/LiveSimProvider';
import { PreferencesPanel } from './PreferencesPanel';

export function SettingsPanel({ state, designPreview = false }: { state: any; designPreview?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [deletePhrase, setDeletePhrase] = useState('');
  const [accountStatus, setAccountStatus] = useState('');
  const { account } = useLiveSim();
  const router = useRouter();
  async function signOut() {
    if (designPreview) return;
    setBusy(true);
    try {
      const client = await getBrowserSupabaseClient();
      await client?.auth.signOut();
      router.replace('/login');
      router.refresh();
    } finally { setBusy(false); }
  }
  async function copyMcpUrl() {
    try {
      await navigator.clipboard.writeText(PUBLIC_MCP_SERVER_URL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }
  async function exportAccount() {
    if (designPreview) return;
    setBusy(true); setAccountStatus('Preparing your private export…');
    try {
      const client = await getBrowserSupabaseClient();
      const { data } = await client?.auth.getSession() ?? { data: { session: null } };
      if (!data.session?.access_token) throw new Error('Sign in again before exporting your account.');
      const response = await fetch('/api/account/export', { headers: { authorization: `Bearer ${data.session.access_token}` }, cache: 'no-store' });
      if (!response.ok) throw new Error((await response.json().catch(() => null))?.error ?? 'Export failed.');
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url; anchor.download = 'chris-save-export.json'; anchor.click();
      URL.revokeObjectURL(url);
      setAccountStatus('Export downloaded to this device.');
    } catch (error) { setAccountStatus(error instanceof Error ? error.message : 'Export failed.'); }
    finally { setBusy(false); }
  }
  async function deleteAccount() {
    if (designPreview || deletePhrase !== 'DELETE MY CHRIS SAVE') return;
    setBusy(true); setAccountStatus('Deleting your account…');
    try {
      const client = await getBrowserSupabaseClient();
      const { data } = await client?.auth.getSession() ?? { data: { session: null } };
      if (!data.session?.access_token) throw new Error('Sign in again before deleting your account.');
      const response = await fetch('/api/account/delete', {
        method: 'POST',
        headers: { authorization: `Bearer ${data.session.access_token}`, 'content-type': 'application/json' },
        body: JSON.stringify({ confirmation: deletePhrase })
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.error ?? 'Account deletion failed.');
      await client?.auth.signOut({ scope: 'local' });
      router.replace('/login'); router.refresh();
    } catch (error) { setAccountStatus(error instanceof Error ? error.message : 'Account deletion failed.'); setBusy(false); }
  }
  return (
    <div className="settings-sections">
    <Panel title="ACCOUNT" className="detail-panel settings-account-panel">
      <div className="account-heading"><div><h2>{account?.profile.displayName ?? state?.profile?.name ?? 'Your Sim'}</h2><p>{account?.profile.description ?? 'Your private identity and canonical Sim are joined.'}</p></div><span><ShieldCheck size={21} weight="duotone"/>Private save</span></div>
      <div className="account-goals"><strong>Active goals</strong>{account?.goals.filter((goal) => goal.status === 'active').length ? <ol>{account.goals.filter((goal) => goal.status === 'active').map((goal) => <li key={goal.id}>{goal.title}</li>)}</ol> : <p>No account goals recorded yet.</p>}</div>
    </Panel>
    <Panel title="AVATAR STUDIO" className="detail-panel settings-avatar-panel">
      <div className="settings-avatar-launch"><span><PencilSimple size={24} weight="duotone"/></span><div><h2>Shape the whole Sim</h2><p>Face, hair, body, clothing, saved outfits, name, career, and identity now live in one versioned studio.</p><small>Current revision: {account?.avatar?.currentRevision ?? (designPreview ? 7 : 0)}</small></div><Link href={designPreview ? '/demo?section=sim' : '/sim'}>Open Avatar Studio</Link></div>
    </Panel>
    <Panel title="CHATGPT CONNECTION" className="detail-panel chatgpt-connect-panel">
      <div className="chatgpt-connect-heading"><span><OpenAiLogo size={27} weight="duotone"/></span><div><h2>Bring your Sim into ChatGPT</h2><p>Read your current save, preview a natural-language life update, then apply it only after you confirm.</p></div></div>
      <div className="mcp-link-field"><code>{PUBLIC_MCP_SERVER_URL}</code><button type="button" onClick={copyMcpUrl}>{copied ? <Check size={17} weight="bold"/> : <Copy size={17}/>}<span>{copied ? 'Copied' : 'Copy link'}</span></button></div>
      <ol className="connect-steps"><li>Open ChatGPT’s app and connector settings.</li><li>Choose to add a custom MCP app.</li><li>Paste the Chris Save link and complete secure sign-in.</li></ol>
      <a className="chatgpt-open-link" href={PUBLIC_CHATGPT_APPS_URL} target="_blank" rel="noreferrer"><LinkSimple size={17} weight="bold"/>Open ChatGPT apps</a>
      <p className="connector-privacy"><ShieldCheck size={15} weight="duotone"/>The connector receives your authorised Sim state—not your Gmail mailbox.</p>
    </Panel>
    <PreferencesPanel designPreview={designPreview} />
    <Panel title="SYSTEM" className="detail-panel">
      <dl className="settings-grid">
        <div><dt>Ruleset</dt><dd>{state?.rulesetVersion ?? 'Unavailable'}</dd></div>
        <div><dt>State version</dt><dd>{designPreview ? 'Not active' : Number.isInteger(state?.stateVersion) ? state.stateVersion : 'Unavailable'}</dd></div>
        <div><dt>Realtime</dt><dd>{designPreview ? 'Disabled in design preview' : 'Supabase canonical state'}</dd></div>
        <div><dt>Write policy</dt><dd>{designPreview ? DESIGN_PREVIEW_WRITE_MESSAGE : 'Validated command API only'}</dd></div>
        <div><dt>Build</dt><dd><code>{PUBLIC_BUILD_SHA.slice(0, 12)}</code></dd></div>
      </dl>
      <button className="command-primary settings-signout" type="button" disabled={designPreview||busy} onClick={signOut}>{busy ? 'Signing out…' : designPreview ? 'Sign-out unavailable in preview' : 'Sign out'}</button>
    </Panel>
    <Panel title="YOUR DATA" className="detail-panel account-data-panel">
      <h2>Export or delete your account</h2>
      <p>Export first if you want a copy. Deletion removes the authentication account and cascading Chris Save records; it cannot be undone from this screen.</p>
      <div className="account-data-links"><Link href="/privacy">Privacy</Link><Link href="/security">Security</Link><Link href={designPreview ? '/demo?section=saves' : '/saves'}>Save status</Link><Link href={designPreview ? '/demo?section=integrations' : '/integrations'}>Connections</Link></div>
      <button className="account-export" type="button" disabled={designPreview||busy} onClick={exportAccount}><DownloadSimple size={17}/>Download JSON export</button>
      <label className="account-delete-confirm">Type <strong>DELETE MY CHRIS SAVE</strong> to enable permanent deletion<input value={deletePhrase} disabled={designPreview||busy} onChange={(event) => setDeletePhrase(event.target.value)} autoComplete="off"/></label>
      <button className="account-delete" type="button" disabled={designPreview||busy||deletePhrase !== 'DELETE MY CHRIS SAVE'} onClick={deleteAccount}><Trash size={17}/>Delete account permanently</button>
      {accountStatus ? <p className="settings-inline-status" role="status">{accountStatus}</p> : null}
    </Panel>
    </div>
  );
}
