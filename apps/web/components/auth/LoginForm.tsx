'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import { getBrowserSupabaseClient, safeAuthDestination } from '../../lib/auth';
import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from '../../lib/public-config';

export function LoginForm() {
  const [mode, setMode] = useState<'signin'|'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [status, setStatus] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [googleAvailable, setGoogleAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    void fetch(`${PUBLIC_SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: PUBLIC_SUPABASE_PUBLISHABLE_KEY },
      cache: 'no-store'
    }).then(async (response) => {
      const settings = response.ok ? await response.json() : null;
      if (active) setGoogleAvailable(settings?.external?.google === true);
    }).catch(() => { if (active) setGoogleAvailable(false); });
    return () => { active = false; };
  }, []);

  function destination() {
    const next = new URLSearchParams(window.location.search).get('next');
    return safeAuthDestination(next);
  }

  async function continueWithGoogle() {
    if (googleAvailable !== true) {
      setStatus('Google identity is not enabled for this deployment. Use email and password for now.');
      return;
    }
    setBusy(true); setStatus('');
    try {
      const client = await getBrowserSupabaseClient();
      if (!client) throw new Error('Supabase is not configured for this deployment.');
      window.sessionStorage.setItem('chris-save-auth-next', destination());
      const { error } = await client.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/auth/callback` }
      });
      if (error) throw error;
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Google sign-in could not begin.');
      setBusy(false);
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setStatus('');
    try {
      const client = await getBrowserSupabaseClient();
      if (!client) throw new Error('Supabase is not configured for this deployment.');
      if (mode === 'signin') {
        const { error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
        window.location.assign(destination());
        return;
      }
      const cleanName = displayName.trim() || email.split('@')[0] || 'Player';
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: { data: { display_name: cleanName, sim_name: cleanName } }
      });
      if (error) throw error;
      if (data.session) window.location.assign('/onboarding');
      else setStatus('Account created. Check your email to confirm it, then sign in.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Authentication failed.');
    } finally { setBusy(false); }
  }

  return <form className="auth-card" onSubmit={submit}>
    <div className="auth-brand"><div className="auth-gem" aria-hidden="true" /><div><p className="eyebrow">CHRIS SAVE</p><span>Your Life. Your Sim.</span></div></div>
    <div><h1>{mode === 'signin' ? 'Enter your save' : 'Create your save'}</h1>
    <p className="auth-copy">One private identity for your live Sim across the web and ChatGPT.</p></div>
    <button className="google-auth" disabled={busy || googleAvailable !== true} type="button" onClick={continueWithGoogle}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.09-1.93 3.27-4.77 3.27-8.1Z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.24 1.06-3.71 1.06-2.87 0-5.3-1.94-6.16-4.54H2.15v2.84A11 11 0 0 0 12 23Z"/><path fill="#FBBC05" d="M5.84 14.09A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.43.34-2.09V7.07H2.15A11 11 0 0 0 1 12c0 1.77.42 3.44 1.15 4.93l3.69-2.84Z"/><path fill="#EA4335" d="M12 5.37c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.58 10.58 0 0 0 12 1a11 11 0 0 0-9.85 6.07l3.69 2.84c.86-2.6 3.29-4.54 6.16-4.54Z"/></svg>
      {busy ? 'Connecting…' : googleAvailable === null ? 'Checking Google sign-in…' : googleAvailable ? 'Continue with Google' : 'Google sign-in unavailable'}
    </button>
    <p className="google-privacy">{googleAvailable === false ? 'Google identity is not enabled in this deployment. Email/password access remains available.' : 'Identity only. Chris Save never asks to read your Gmail messages, contacts, Drive, or Calendar.'}</p>
    <div className="auth-divider"><span>or use email</span></div>
    {mode === 'signup' && <label>Sim name<input autoComplete="name" value={displayName} onChange={e=>setDisplayName(e.target.value)} placeholder="Chris" /></label>}
    <label>Email<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} /></label>
    <label>Password<input required minLength={8} type="password" autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} value={password} onChange={e=>setPassword(e.target.value)} /></label>
    <button className="auth-primary" disabled={busy} type="submit">{busy ? 'Connecting…' : mode === 'signin' ? 'Sign in' : 'Create account'}</button>
    {status && <p className="auth-status" role="status">{status}</p>}
    {mode === 'signin' ? <Link className="auth-demo-link" href="/auth/reset">Forgot your password?</Link> : null}
    <button className="auth-switch" type="button" onClick={()=>{setMode(mode === 'signin' ? 'signup' : 'signin');setStatus('')}}>{mode === 'signin' ? 'New save? Create an account' : 'Already have a save? Sign in'}</button>
    <Link className="auth-demo-link" href="/demo">Explore Chris’s read-only demo</Link>
    <p className="auth-policy-links"><Link href="/privacy">Privacy</Link><span>·</span><Link href="/security">Security</Link></p>
  </form>;
}
