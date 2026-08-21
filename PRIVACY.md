# Privacy and data lifecycle

Last reviewed: 2026-08-21. Public summary: `/privacy`.

## Principles

Chris Save is private by default, purpose-limited, evidence-based, and revocable. The application does not turn private Sim data into social content; does not infer canonical quantities; does not treat identity consent as Gmail/health/location consent; and does not enable a sensitive integration until collection, retention, export, deletion, audit, and failure behavior are documented and tested.

## Current inventory

| Domain | Examples | Purpose | Default visibility | Current retention / deletion |
|---|---|---|---|---|
| Supabase Auth | User id, email, providers, session metadata | Authentication and recovery | Self/provider | Provider session policy; auth user deletion cascades application rows |
| Profile/goals | Name fields, pronouns, timezone, description, career context, goals | Identity, onboarding, avatar/profile | Self | Until account deletion; field-visibility model not yet implemented |
| Canonical Sim | Profile, Needs, Skills, emotion, career, aspiration, relationships, milestones | Core simulation | Self | Current state until deletion; history is append-only except explicit correction/eligible future undo |
| Events/snapshots | Evidence, command payload, source, times, versions, receipts | Audit, reconstruction, conflict/recovery | Self | Until account deletion; no silent history rewrite |
| Planner | Tasks, routines, bills, notes, dates, amounts/currency, completion | Private planning | Self | Until archive/account deletion; granular retention policy pending |
| Preferences | Theme/font/accent/haptics/reduced motion | Private appearance/accessibility | Self | Until changed/account deletion |
| Avatar | Editable config, profile snapshot, outfits, app asset URLs, revision history | Deterministic avatar and rollback | Self | Revisions/assets until account deletion; provider photo inputs do not exist |
| OAuth MCP | OAuth client id in access token; explicitly invoked tool input/output | User-selected ChatGPT connection | Self/authorised client | MCP service does not persist tokens; canonical writes persist as events/receipts |
| Quick Log | User text, retained evidence, explicit proposals and canonical event receipts | Natural-language logging | Self | Evidence/event history until deletion |
| Demo | Labelled fictitious/local fixture | Public product exploration | Public | Shipped static fixture; never joined to an account |

## Optional OpenAI interpretation

When an operator configures `OPENAI_API_KEY`, Quick Log may send the user's submitted text to the OpenAI Responses API for strict evidence-category classification with `store:false`. Deterministic parsing remains available without the model. Model output cannot directly choose user identity/source or invent Need values, Skill progress, money, health facts, or other canonical quantities. This path requires a processor/retention review and dedicated preview tests before production promotion.

## Explicitly absent collection

The current implementation has no Gmail/mailbox/contact/Drive/Google Calendar ingestion, health samples, geolocation, weather history, social graph/posts/messages/presence, pet or home records, notification tokens/deliveries, bank connections, photo uploads, photo-generation sources, face recognition, advertising ids, or custom behavioural telemetry. Status routes say `BLOCKED` and do not contain connect controls that fake success.

## Exports and deletion

The branch implements an authenticated JSON export of RLS-visible profile, save, state, event, snapshot, relationship, preference, planner, avatar, asset-reference, and goal tables. Responses are attachment-only and `no-store`; the downloaded file becomes the user's responsibility.

Self-deletion requires the exact phrase `DELETE MY CHRIS SAVE` and a token issued no more than ten minutes earlier. A narrow private function deletes the authenticated `auth.users` row, invoking database cascades. This is not production-ready until an isolated branch proves the complete cascade inventory, stale-token denial, provider-session behavior, and any required legal retention/backup policy.

## Future sensitive domains

Before Gmail, health, location, notifications, photos, or social features can leave `BLOCKED`:

1. show separate just-in-time consent and exact scopes/data types;
2. collect the minimum data/precision and make background activity visible;
3. store provider credentials only in an approved encrypted server-side store;
4. implement status, last sync, failure, pause, scope review, revocation, export, deletion, and audit;
5. set and enforce a documented TTL/retention schedule;
6. prove two-user/object/save isolation and block behavior;
7. avoid private lock-screen text and public disclosure of sensitive fields;
8. complete processor, jurisdiction, age, support, and rights-request review.

Real email, health, and precise location must remain disconnected from fictional saves by default. Exact live-location sharing must be recipient-scoped, expiring, immediately revocable, auditable, and off by default; coarse sharing is a separate choice.

## Operational privacy

Never use production private data in fixtures, screenshots, CI output, error telemetry, model evaluation, moderation tests, or PRs. Logs must not include bearer/refresh tokens, provider credentials, raw mailbox/health/location payloads, or full private event bodies. Build SHA and non-sensitive service health may be public.

## Open governance gates

A monitored privacy/support channel, controller/processor record, definitive retention schedule, backup-deletion behavior, age policy, and jurisdiction-specific legal basis have not been established. Broad release is therefore blocked even where technical controls exist.
