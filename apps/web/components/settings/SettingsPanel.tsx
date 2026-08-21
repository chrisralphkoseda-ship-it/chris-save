'use client';

import { Check, Copy, LinkSimple, OpenAiLogo, PencilSimple, ShieldCheck } from '@phosphor-icons/react';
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
    </div>
  );
}
