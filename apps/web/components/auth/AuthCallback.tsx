'use client';

import { useEffect, useState } from 'react';
import { fetchAccount } from '../../lib/account';
import { getBrowserSupabaseClient, safeAuthDestination } from '../../lib/auth';

export function AuthCallback() {
  const [status, setStatus] = useState('Securing your save…');

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const url = new URL(window.location.href);
        const oauthError = url.searchParams.get('error_description') || url.searchParams.get('error');
        if (oauthError) throw new Error(oauthError);
        const client = await getBrowserSupabaseClient();
        if (!client) throw new Error('Authentication is not configured.');
        const code = url.searchParams.get('code');
        if (code) {
          const { error } = await client.auth.exchangeCodeForSession(code);
          if (error) throw error;
        }
        const { data, error } = await client.auth.getSession();
        if (error) throw error;
        if (!data.session) throw new Error('No authenticated session was returned.');
        if (!active) return;
        setStatus('Finding your Sim…');
        const account = await fetchAccount();
        const intended = safeAuthDestination(window.sessionStorage.getItem('chris-save-auth-next'));
        window.sessionStorage.removeItem('chris-save-auth-next');
        window.location.replace(account?.onboardingComplete ? intended : '/onboarding');
      } catch (error) {
        if (!active) return;
        const message = error instanceof Error ? error.message : 'Authentication could not be completed.';
        setStatus(`${message} Returning to sign in…`);
        window.setTimeout(() => window.location.replace(`/login?error=${encodeURIComponent(message)}`), 1800);
      }
    })();
    return () => { active = false; };
  }, []);

  return <main className="auth-page"><section className="auth-callback" aria-live="polite"><div className="auth-gem auth-gem--pulse" aria-hidden="true"/><p className="eyebrow">CHRIS SAVE</p><h1>{status}</h1><p>Your identity is being joined to its private, canonical Sim.</p></section></main>;
}
