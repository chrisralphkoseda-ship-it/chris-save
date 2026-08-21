'use client';

import Link from 'next/link';
import type { SupabaseClient } from '@supabase/supabase-js';
import { FormEvent, useEffect, useState } from 'react';
import { getBrowserSupabaseClient } from '../../lib/auth';

let recoveryExchange: { code: string; promise: Promise<void> } | null = null;

function exchangeRecoveryCode(client: SupabaseClient, code: string) {
  if (recoveryExchange?.code === code) return recoveryExchange.promise;
  const promise = client.auth.exchangeCodeForSession(code).then(({ error }) => {
    if (error) throw error;
  });
  recoveryExchange = { code, promise };
  return promise;
}

export function PasswordReset() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [canUpdate, setCanUpdate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    let active = true;
    let unsubscribe = () => {};
    void getBrowserSupabaseClient().then(async (client) => {
      if (!client || !active) return;
      const url = new URL(window.location.href);
      const recoveryError = url.searchParams.get('error_description') || url.searchParams.get('error');
      if (recoveryError) {
        if (active) setStatus(recoveryError);
        return;
      }
      const code = url.searchParams.get('code');
      if (code) {
        try {
          await exchangeRecoveryCode(client, code);
          url.searchParams.delete('code');
          window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
        } catch (error) {
          if (active) setStatus(error instanceof Error ? error.message : 'The recovery link could not be verified.');
          return;
        }
      }
      if (!active) return;
      const { data } = await client.auth.getSession();
      if (active && data.session) setCanUpdate(true);
      const listener = client.auth.onAuthStateChange((event, session) => {
        if (active && (event === 'PASSWORD_RECOVERY' || session)) setCanUpdate(true);
      });
      unsubscribe = () => listener.data.subscription.unsubscribe();
    });
    return () => { active = false; unsubscribe(); };
  }, []);

  async function requestReset(event: FormEvent) {
    event.preventDefault(); setBusy(true); setStatus('');
    try {
      const client = await getBrowserSupabaseClient();
      if (!client) throw new Error('Supabase is not configured for this deployment.');
      const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/reset`
      });
      if (error) throw error;
      setStatus('If that account exists, a password-reset link has been sent.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'The reset email could not be sent.');
    } finally { setBusy(false); }
  }

  async function updatePassword(event: FormEvent) {
    event.preventDefault(); setBusy(true); setStatus('');
    try {
      const client = await getBrowserSupabaseClient();
      if (!client) throw new Error('Supabase is not configured for this deployment.');
      const { error } = await client.auth.updateUser({ password });
      if (error) throw error;
      setStatus('Password updated. Returning to your dashboard…');
      window.setTimeout(() => window.location.assign('/dashboard'), 900);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'The password could not be updated.');
    } finally { setBusy(false); }
  }

  return <div className="auth-card">
    <div className="auth-brand"><div className="auth-gem" aria-hidden="true"/><div><p className="eyebrow">CHRIS SAVE</p><span>Account recovery</span></div></div>
    <div><h1>{canUpdate ? 'Choose a new password' : 'Reset your password'}</h1><p className="auth-copy">Recovery uses your account email. Chris Save never asks for your email-provider password.</p></div>
    {canUpdate ? <form onSubmit={updatePassword}>
      <label>New password<input required minLength={8} type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)}/></label>
      <button className="auth-primary" disabled={busy} type="submit">{busy ? 'Updating…' : 'Update password'}</button>
    </form> : <form onSubmit={requestReset}>
      <label>Email<input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)}/></label>
      <button className="auth-primary" disabled={busy} type="submit">{busy ? 'Sending…' : 'Send reset link'}</button>
    </form>}
    {status ? <p className="auth-status" role="status">{status}</p> : null}
    <Link className="auth-demo-link" href="/login">Return to sign in</Link>
  </div>;
}
