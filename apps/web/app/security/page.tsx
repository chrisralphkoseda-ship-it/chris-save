import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Security · Chris Save', description: 'Security architecture and current verification status for Chris Save.' };

export default function SecurityPage() {
  return <main className="policy-shell">
    <nav><Link href="/">Chris Save</Link><div><Link href="/privacy">Privacy</Link><Link href="/login">Sign in</Link></div></nav>
    <article>
      <span className="policy-eyebrow">SECURITY OVERVIEW · 21 AUGUST 2026</span>
      <h1>One authenticated command boundary, with honest release gates.</h1>
      <p className="policy-lead">Chris Save derives owner identity and source provenance on the server. Browser, MCP, and future Android clients cannot choose a user id for writes or advance confirmed state before the canonical backend accepts a versioned command.</p>

      <h2>Implemented controls</h2>
      <ul>
        <li>Supabase Auth and row-level security isolate the current owner’s records.</li>
        <li>Canonical commands use strict schemas, idempotency keys, observed state versions, atomic event/snapshot updates, and receipts.</li>
        <li>Quick Log separates no-write preview from explicit confirmed apply and refuses to invent quantitative state.</li>
        <li>MCP uses OAuth 2.1 discovery, PKCE at the authorisation server, asymmetric JWKS verification, issuer/audience/expiry/client checks, per-tool security metadata, and `no-store` responses.</li>
        <li>Content Security Policy, frame blocking, permissions policy, referrer policy, MIME sniffing protection, HSTS, and private API cache controls are configured.</li>
        <li>The PWA service worker never caches API/auth traffic or authenticated HTML.</li>
        <li>Only public publishable configuration enters browser bundles; server secrets and provider credentials are absent from source.</li>
      </ul>

      <h2>Verification still required</h2>
      <p>Broad or production release is blocked until preview database migration tests, two-user/multi-save isolation, live Google identity, authenticated MCP read/write/idempotency/conflict tests, cross-surface convergence, accessibility/browser checks, and native Android recovery/build tests pass. Leaked-password protection also remains a Supabase dashboard action.</p>

      <h2>Unsupported surfaces remain closed</h2>
      <p>Social publishing, location, Gmail, health, push, image upload/generation, homes, and pets have no enabled write endpoints. Their routes show explicit blocked gates rather than mock connections.</p>

      <h2>Reporting</h2>
      <p>No monitored public security mailbox is configured. Production promotion remains blocked until a responsible disclosure channel and response ownership are established. Do not include credentials, access tokens, or private user data in a report.</p>
    </article>
  </main>;
}
