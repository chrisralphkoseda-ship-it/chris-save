'use client';

import { useEffect, useState } from 'react';
import { getBrowserSupabaseClient } from '../../lib/auth';

type AuthorizationDetails = {
  client?: { name?: string };
  client_name?: string;
  scope?: string;
  redirect_uri?: string;
};

export function OAuthConsent() {
  const [details, setDetails] = useState<AuthorizationDetails | null>(null);
  const [status, setStatus] = useState('Loading authorization request…');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const authorizationId = new URLSearchParams(window.location.search).get('authorization_id');
        if (!authorizationId) throw new Error('Missing authorization_id.');
        const client = await getBrowserSupabaseClient();
        if (!client) throw new Error('Supabase is not configured for this deployment.');
        const { data: sessionData } = await client.auth.getSession();
        if (!sessionData.session) {
          const next = `${window.location.pathname}${window.location.search}`;
          window.location.assign(`/login?next=${encodeURIComponent(next)}`);
          return;
        }
        const oauth = (client.auth as any).oauth;
        if (!oauth?.getAuthorizationDetails) throw new Error('OAuth server support is not available in this Supabase client.');
        const { data, error } = await oauth.getAuthorizationDetails(authorizationId);
        if (error) throw error;
        if (!cancelled) {
          setDetails(data ?? {});
          setStatus('');
        }
      } catch (error) {
        if (!cancelled) setStatus(error instanceof Error ? error.message : 'Unable to load authorization request.');
      }
    }
    void load();
    return () => { cancelled = true; };
  }, []);

  async function decide(action: 'approve' | 'deny') {
    setBusy(true); setStatus('');
    try {
      const authorizationId = new URLSearchParams(window.location.search).get('authorization_id');
      if (!authorizationId) throw new Error('Missing authorization_id.');
      const client = await getBrowserSupabaseClient();
      if (!client) throw new Error('Supabase is not configured for this deployment.');
      const oauth = (client.auth as any).oauth;
      const method = action === 'approve' ? oauth?.approveAuthorization : oauth?.denyAuthorization;
      if (!method) throw new Error('OAuth authorization controls are unavailable.');
      const { data, error } = await method.call(oauth, authorizationId);
      if (error) throw error;
      const redirectUrl = data?.redirect_url;
      if (typeof redirectUrl !== 'string' || !redirectUrl) throw new Error('Authorization server returned no redirect URL.');
      window.location.assign(redirectUrl);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Authorization decision failed.');
      setBusy(false);
    }
  }

  const scopes = (details?.scope ?? '').split(/\s+/).filter(Boolean);
  const clientName = details?.client?.name ?? details?.client_name ?? 'ChatGPT';

  return <section className="auth-card oauth-consent-card" aria-labelledby="oauth-title">
    <div className="auth-gem" aria-hidden="true" />
    <p className="eyebrow">CHRIS SAVE · CONNECT</p>
    <h1 id="oauth-title">Connect {clientName}?</h1>
    <p className="auth-copy">This connection will act as your signed-in Sim identity. Every change still passes through the same canonical command API and save history.</p>
    {details && <div className="oauth-consent-details">
      <strong>Requested access</strong>
      <ul>{(scopes.length ? scopes : ['your signed-in Sim']).map(scope => <li key={scope}>{scope}</li>)}</ul>
      {details.redirect_uri && <small>Returns to {details.redirect_uri}</small>}
    </div>}
    {status && <p className="auth-status" role="status">{status}</p>}
    <div className="oauth-consent-actions">
      <button className="auth-primary" type="button" disabled={busy || !details} onClick={() => void decide('approve')}>Approve connection</button>
      <button className="auth-switch" type="button" disabled={busy || !details} onClick={() => void decide('deny')}>Deny</button>
    </div>
  </section>;
}
