import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Privacy · Chris Save', description: 'What Chris Save collects, why, and how to export or delete it.' };

export default function PrivacyPage() {
  return <main className="policy-shell">
    <nav><Link href="/">Chris Save</Link><div><Link href="/security">Security</Link><Link href="/login">Sign in</Link></div></nav>
    <article>
      <span className="policy-eyebrow">PRIVACY NOTICE · 21 AUGUST 2026</span>
      <h1>Your private life data stays private by default.</h1>
      <p className="policy-lead">Chris Save is a private life-simulation companion. It does not sell personal data, read Gmail, collect health or location data, publish social profiles, or register push notifications in the current release.</p>

      <h2>Data used by live features</h2>
      <ul>
        <li><strong>Account and identity:</strong> Supabase Auth user id, email, display/profile fields, timezone, goals, and onboarding choices.</li>
        <li><strong>Canonical save:</strong> Sim profile, six Needs, Skills, mood, career, aspirations, relationships, events, snapshots, version receipts, and ruleset version.</li>
        <li><strong>Private tools:</strong> planner items, appearance preferences, editable avatar configuration, outfits, asset references, and revision history.</li>
        <li><strong>ChatGPT connection:</strong> OAuth client id and the minimum authorised Sim/tool inputs needed for a selected MCP call. Chris Save does not passively read unrelated ChatGPT conversations.</li>
        <li><strong>Quick Log:</strong> user-authored text and retained evidence may be stored in canonical event history. If the optional OpenAI interpreter is configured, the text is sent for evidence classification with API storage disabled; model output cannot directly invent canonical numbers.</li>
      </ul>

      <h2>Purpose and legal choice</h2>
      <p>Data is used only to provide the account, canonical save, planner, avatar, history, preferences, and explicitly invoked connection features. Consent is requested separately before any future mailbox, health, location, notification, photo, or social processing. Those capabilities are currently blocked.</p>

      <h2>Storage, sharing, and retention</h2>
      <p>Application data is stored in Supabase behind row-level security. The web and MCP services run on Vercel. Private records remain until the owner deletes the account or a documented retention rule is introduced. Operational providers may retain limited security and request logs under their own terms; Chris Save does not add custom advertising or behavioural telemetry.</p>

      <h2>Your controls</h2>
      <ul>
        <li>Sign out and revoke the ChatGPT OAuth connection from the authorising client/provider.</li>
        <li>Download an authenticated JSON account export from <strong>Settings → Your Data</strong>.</li>
        <li>Delete the authentication account and cascading Chris Save records from <strong>Settings → Your Data</strong>. A recent sign-in and exact destructive phrase are required.</li>
        <li>Keep the read-only demo separate: it uses labelled fixture data and cannot write.</li>
      </ul>

      <h2>Not yet collected</h2>
      <p>Gmail/mailbox content, contacts, Drive, Google Calendar, health samples, precise or coarse location, weather history, social posts/messages/presence, pets, homes, uploaded photos, generated-photo sources, bank data, push tokens, and Android device data are not collected by the current implementation.</p>

      <h2>Questions and rights requests</h2>
      <p>Authenticated users should use the in-product export and deletion controls. No public privacy mailbox is configured yet; broader release remains blocked until a monitored support and rights-request channel, retention schedule, and processor review are in place.</p>
    </article>
  </main>;
}
