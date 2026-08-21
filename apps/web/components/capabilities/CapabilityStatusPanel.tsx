import Link from 'next/link';
import {
  Bell, CalendarBlank, ChatCircleDots, CheckCircle, CloudSlash, DeviceMobile,
  FirstAid, HouseLine, ListChecks, MapTrifold, PawPrint, PlugsConnected,
  ShieldCheck, Sparkle, UserCircle, WarningCircle
} from '@phosphor-icons/react';

export type CapabilitySection = 'social' | 'phone' | 'map' | 'home' | 'pets' | 'integrations' | 'saves' | 'suggestions' | 'notifications' | 'android';

type Status = 'LIVE' | 'SANDBOX' | 'BLOCKED';
type CapabilityCard = {
  title: string;
  status: Status;
  description: string;
  gate: string;
  href?: string;
  icon: typeof ShieldCheck;
};

const sections: Record<CapabilitySection, { eyebrow: string; title: string; summary: string; cards: CapabilityCard[] }> = {
  phone: {
    eyebrow: 'SANDBOX NAVIGATION',
    title: 'Your private life hub',
    summary: 'This phone surface is a real navigation hub for implemented private features. Unbuilt destinations remain visibly blocked and never claim to sync.',
    cards: [
      { title: 'Planner', status: 'LIVE', description: 'Open your private tasks, routines, and bills.', gate: 'Available now.', href: '/calendar', icon: ListChecks },
      { title: 'Calendar', status: 'LIVE', description: 'Review canonical upcoming items and planner dates.', gate: 'Available now.', href: '/calendar', icon: CalendarBlank },
      { title: 'My Sim', status: 'LIVE', description: 'Open the canonical profile and editable avatar studio.', gate: 'Available now.', href: '/sim', icon: UserCircle },
      { title: 'Integrations', status: 'SANDBOX', description: 'Review connection readiness without granting hidden scopes.', gate: 'Each provider has an explicit gate.', href: '/integrations', icon: PlugsConnected },
      { title: 'Social', status: 'BLOCKED', description: 'No feed, messages, presence, or follower graph exists yet.', gate: 'Requires RLS, moderation, block/report, and two-user isolation tests.', href: '/social', icon: ChatCircleDots },
      { title: 'Map', status: 'BLOCKED', description: 'No location permission is requested and no demo world is treated as live.', gate: 'Requires consent, precision/TTL controls, revocation, and a real map/weather provider.', href: '/map', icon: MapTrifold },
      { title: 'Save status', status: 'SANDBOX', description: 'Review the truthful legacy one-save boundary and multi-save gate.', gate: 'Multiple saves require a save-scoped migration and isolation suite.', href: '/saves', icon: ShieldCheck },
      { title: 'Suggestions', status: 'BLOCKED', description: 'No unexplained or invented advice is generated.', gate: 'Requires persisted evidence, rationale, expiry, feedback, and evaluation.', href: '/suggestions', icon: Sparkle },
      { title: 'Notifications', status: 'BLOCKED', description: 'No push subscription or private lock-screen payload exists.', gate: 'Requires opt-in, revocation, delivery audit, and privacy-safe payloads.', href: '/notifications', icon: Bell },
      { title: 'Shipping and money', status: 'BLOCKED', description: 'No shipping ledger, income schedule, bank link, or inferred wealth exists.', gate: 'Needs owned schemas, explicit quantities and currency, audit history, and export.', icon: ListChecks }
    ]
  },
  social: {
    eyebrow: 'BLOCKED · PRIVATE BY DEFAULT',
    title: 'Social world is not enabled',
    summary: 'Chris Save does not publish private Sim state, expose presence, or create simulated friends. This route documents the boundary until the social safety model is built and proven.',
    cards: [
      { title: 'Profiles and follows', status: 'BLOCKED', description: 'No cross-user profile or follow graph is deployed.', gate: 'Needs field-level visibility, RLS, rate limits, and adversarial two-user tests.', icon: UserCircle },
      { title: 'Messages and presence', status: 'BLOCKED', description: 'No DMs, typing state, or online status is collected.', gate: 'Needs membership checks, block enforcement, retention, and presence-scraping controls.', icon: ChatCircleDots },
      { title: 'Moderation and appeals', status: 'BLOCKED', description: 'No content can be published before server-side safety controls exist.', gate: 'Needs conduct policy, reports, audit records, reviewer access, and appeals.', icon: ShieldCheck }
    ]
  },
  map: {
    eyebrow: 'BLOCKED · LOCATION OFF',
    title: 'Sim Map needs your permission and a safe backend',
    summary: 'Chris Save is not requesting browser location, storing coordinates, or treating the labelled demo world as a live place. Exact sharing remains off by default.',
    cards: [
      { title: 'My location', status: 'BLOCKED', description: 'No location permission has been requested; the demo world label is not a coordinate.', gate: 'Needs just-in-time consent, coarse/exact modes, minimum retention, expiry, and revocation.', icon: MapTrifold },
      { title: 'Friend sharing', status: 'BLOCKED', description: 'No recipient can see location data.', gate: 'Requires recipient-scoped grants, block enforcement, audit history, and two-user tests.', icon: ShieldCheck },
      { title: 'Weather', status: 'BLOCKED', description: 'Authenticated screens show no fixture forecast.', gate: 'Requires a real provider, permissioned coordinates or manual place, timestamps, units, and failure handling.', icon: CloudSlash }
    ]
  },
  home: {
    eyebrow: 'BLOCKED · ORIGINAL ASSETS ONLY',
    title: 'Home builder is awaiting its versioned domain',
    summary: 'No decorative mock controls are presented as saved rooms. The canonical Sim remains independent of any future room visualization.',
    cards: [
      { title: 'Rooms and walls', status: 'BLOCKED', description: 'No normalized room or tile model exists.', gate: 'Needs versioned construction JSON, ownership, validation, and migrations.', icon: HouseLine },
      { title: 'Furniture placement', status: 'BLOCKED', description: 'No third-party game models or textures are bundled.', gate: 'Needs independently authored assets, collision rules, undo/redo, and rights records.', icon: Sparkle },
      { title: 'Avatar visualization', status: 'BLOCKED', description: 'The avatar is not falsely shown inside an unsaved home.', gate: 'Needs a tested 2D renderer, static low-power mode, and reduced-motion behavior.', icon: UserCircle },
      { title: 'Other characters', status: 'BLOCKED', description: 'No private household or original-character records are fabricated.', gate: 'Needs an owned character domain, relationships, avatar provenance, and save-scoped isolation.', icon: UserCircle }
    ]
  },
  pets: {
    eyebrow: 'BLOCKED · SEPARATE DOMAIN',
    title: 'Pets are not yet part of the save',
    summary: 'No pet data is invented, and owner Needs are never reused as pet Needs. A future pet domain will remain isolated and private by default.',
    cards: [
      { title: 'Pet profiles', status: 'BLOCKED', description: 'No species, traits, or pet avatars are stored.', gate: 'Needs owned, save-scoped schema and original avatar assets.', icon: PawPrint },
      { title: 'Care and routines', status: 'BLOCKED', description: 'No fake reminders or care state is generated.', gate: 'Needs explicit pet rules, planner linkage, receipts, and history.', icon: ListChecks },
      { title: 'Privacy', status: 'BLOCKED', description: 'Nothing is shared socially.', gate: 'Needs per-field visibility and the same block/report boundary as profiles.', icon: ShieldCheck }
    ]
  },
  integrations: {
    eyebrow: 'CONNECTION READINESS',
    title: 'Integrations are explicit, separate, and revocable',
    summary: 'Identity scopes never imply mailbox, health, location, or notification access. No provider is shown as connected without an end-to-end proof.',
    cards: [
      { title: 'ChatGPT MCP', status: 'SANDBOX', description: 'OAuth discovery, signed-token validation, reads, previews, confirmed writes, and receipts are implemented in preview code.', gate: 'Needs a deployed preview, dedicated OAuth test account, tool-selection tests, and cross-surface convergence proof.', icon: Sparkle },
      { title: 'Google identity', status: 'BLOCKED', description: 'The UI supports identity-only OAuth, but the live provider setting was observed disabled.', gate: 'Enable Google in Supabase and pass sign-in, linking, refresh, reset, export, and deletion tests.', icon: UserCircle },
      { title: 'Gmail', status: 'BLOCKED', description: 'No mailbox scope, token, cursor, or email data is requested or stored.', gate: 'Needs separate least-privilege consent, encrypted server token storage, selection controls, revocation, and audit.', icon: CloudSlash },
      { title: 'Google Health / Health Connect', status: 'BLOCKED', description: 'No health permission or metric is collected.', gate: 'Needs provider approval, per-type consent, non-medical copy, retention/export/deletion, and suggestion-only rules.', icon: FirstAid },
      { title: 'Web Push / FCM', status: 'BLOCKED', description: 'No push subscription is created and lock screens receive no private text.', gate: 'Needs opt-in subscriptions, revocation, delivery audit, deep links, and privacy-safe payloads.', icon: Bell },
      { title: 'Avatar image provider', status: 'BLOCKED', description: 'The manual editable avatar remains usable; photo generation is not simulated.', gate: 'Needs provider credentials, consent, metadata stripping, scanning, moderation, jobs, and deletion.', icon: CloudSlash },
      { title: 'Native Android', status: 'BLOCKED', description: 'No APK, AAB, wrapper, or substitute is offered.', gate: 'Review the exact source and build gates.', href: '/android', icon: DeviceMobile }
    ]
  },
  saves: {
    eyebrow: 'LEGACY SINGLE SAVE',
    title: 'Multiple saves are not enabled',
    summary: 'Your recovered account remains attached to one canonical Sim. The API will list and validate only that owned save; it will not fabricate switching or duplicate private data.',
    cards: [
      { title: 'Current save', status: 'LIVE', description: 'The authenticated account can read and update its one RLS-owned canonical save.', gate: 'Available through web and OAuth MCP.', icon: CheckCircle },
      { title: 'Create, duplicate, import, archive', status: 'BLOCKED', description: 'No multi-save records or active-session selection are deployed.', gate: 'Needs an additive save-scoping migration, idempotent backfill, isolation tests, and recoverability policy.', icon: WarningCircle },
      { title: 'Sensitive integrations', status: 'BLOCKED', description: 'Email, health, and exact location are not linked to any save.', gate: 'Future real-self linking requires separate explicit consent and fictional-save defaults.', icon: ShieldCheck },
      { title: 'Birthday, age, and zodiac', status: 'BLOCKED', description: 'No birthday is collected, no drifting age is stored, and no astrology reading is presented as fact.', gate: 'Needs timezone-derived age, field visibility, consent, and entertainment-only labelling.', icon: Sparkle }
    ]
  },
  suggestions: {
    eyebrow: 'BLOCKED · NO INVENTED ADVICE',
    title: 'Suggestions need evidence and expiry',
    summary: 'Chris Save does not generate unexplained recommendations or silently change canonical state.',
    cards: [
      { title: 'Rule suggestions', status: 'BLOCKED', description: 'No suggestion record is currently persisted.', gate: 'Needs evidence timestamps, rule version, rationale, uncertainty, expiry, snooze, dismissal, and acceptance receipt.', icon: Sparkle },
      { title: 'AI assistance', status: 'BLOCKED', description: 'No health or life conclusion is generated from missing data.', gate: 'Needs optional model adapter, safety evaluation, provenance, and deterministic confirmation boundary.', icon: ShieldCheck }
    ]
  },
  notifications: {
    eyebrow: 'BLOCKED · OPT-IN ONLY',
    title: 'Notifications are currently off',
    summary: 'No browser push or Android FCM subscription is registered, and no private reminder text is sent to lock screens.',
    cards: [
      { title: 'Web Push', status: 'BLOCKED', description: 'The PWA service worker does not subscribe to push.', gate: 'Needs explicit opt-in, key management, revocation, delivery audit, and safe update tests.', icon: Bell },
      { title: 'Android FCM', status: 'BLOCKED', description: 'No recovered native Android source or configured FCM project is available.', gate: 'Needs the native source, credentials outside the bundle, runtime permission, and device tests.', icon: DeviceMobile }
    ]
  },
  android: {
    eyebrow: 'BLOCKED · TRUE NATIVE ONLY',
    title: 'Android needs its original Kotlin source',
    summary: 'No APK or AAB is published from this branch. Chris Save will not disguise the PWA as a native build or replace the intended Jetpack Compose application with a WebView wrapper.',
    cards: [
      { title: 'Source recovery', status: 'BLOCKED', description: 'The Kotlin/Jetpack Compose module and Gradle wrapper were not recoverable from the available production artifacts.', gate: 'Provide or recover the complete native module and verify its lineage before edits.', icon: DeviceMobile },
      { title: 'Debug APK', status: 'BLOCKED', description: 'No installable artifact or hash exists.', gate: 'Requires JDK 17, Gradle 9.5, Android SDK 37, clean assembleDebug, emulator/device auth/read/write/realtime/offline tests, and SHA-256 recording.', icon: CloudSlash },
      { title: 'Release APK / AAB', status: 'BLOCKED', description: 'No signing material is present or requested.', gate: 'Requires owner-controlled signing configuration, release build/provenance, Play policy checks, and an update strategy. Never commit a keystore.', icon: ShieldCheck },
      { title: 'Chromebook path', status: 'SANDBOX', description: 'The responsive PWA is the current testable Chromebook path; Android large-screen parity is unverified.', gate: 'Install and exercise the PWA on a real Chromebook, then test the recovered native app with keyboard, mouse, resize, and offline flows.', icon: CheckCircle }
    ]
  }
};

export function CapabilityStatusPanel({ section, designPreview = false }: { section: CapabilitySection; designPreview?: boolean }) {
  const content = sections[section];
  const href = (target: string) => designPreview
    ? target === '/dashboard' ? '/demo' : `/demo?section=${target.slice(1)}`
    : target;
  return <section className="capability-page" aria-labelledby={`${section}-title`}>
    <header className="capability-hero">
      <span>{content.eyebrow}</span>
      <h1 id={`${section}-title`}>{content.title}</h1>
      <p>{content.summary}</p>
    </header>
    <div className="capability-grid">
      {content.cards.map((card) => {
        const Icon = card.icon;
        const inner = <>
          <div className="capability-card__heading"><Icon size={23} weight="duotone" aria-hidden="true"/><span data-status={card.status}>{card.status}</span></div>
          <h2>{card.title}</h2>
          <p>{card.description}</p>
          <small><strong>Next gate:</strong> {card.gate}</small>
        </>;
        return card.href
          ? <Link className="capability-card capability-card--link" href={href(card.href)} key={card.title}>{inner}</Link>
          : <article className="capability-card" key={card.title}>{inner}</article>;
      })}
    </div>
  </section>;
}
