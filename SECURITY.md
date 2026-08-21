# Security model

Last reviewed: 2026-08-21. This document describes the current branch. It is not a claim that mandatory production gates have passed.

## Trust boundaries

The authoritative mutation path is:

`web / OAuth MCP / future native Android → authenticated canonical command or narrow RPC → strict validation and deterministic rules → atomic event + snapshot/current-state version → Realtime → clients`.

The browser, MCP caller, and future Android app are untrusted clients. They may propose owned resource identifiers and payload values allowed by a schema, but they cannot choose `userId`, `sourceSurface`, a foreign owner, or a confirmed state version. Supabase Auth establishes subject identity; RLS is the primary row boundary. The Edge command handler and narrow database functions provide invariants and atomicity.

## Implemented controls

- Browser and MCP bundles contain publishable configuration only. Service-role credentials, OAuth client secrets, refresh tokens, provider keys, signing secrets, and email/health tokens are prohibited.
- Canonical write handlers strip caller identity/provenance, authenticate the bearer, load only the owned Sim, reject stale/future observed versions, validate strict command schemas, and commit with idempotency.
- Natural-language updates are preview-first. Apply requires literal confirmation, the preview idempotency key/time/version, and server-derived provenance. The optional model classifies evidence only and uses structured output with API storage disabled.
- Avatar revisions validate the complete configuration/profile/outfit graph and expected revision/state version. Source surface is derived from the OAuth token.
- Planner writes use strict field allowlists. The additive migration introduces `(user_id, idempotency_key)` receipts and JWT-derived MCP provenance; it is not production-active until branch gates pass.
- Public PostgREST RPC gateways are `SECURITY INVOKER`. Narrow privileged implementations live in the unexposed `private` schema, pin `search_path=''`, re-check `auth.uid()`, and expose only specific signatures.
- Self-deletion requires an exact phrase and a token issued within ten minutes. Cascades are tested before release; production does not receive this RPC until migration gates pass.
- OAuth MCP access tokens are verified with the issuer's asymmetric JWKS through `jose`; accepted algorithms are ES256, RS256, and EdDSA. Issuer, configured audience, expiry, authenticated role, UUID subject, and OAuth `client_id` are required. Ordinary browser session tokens lacking `client_id` are rejected at the MCP boundary.
- MCP publishes RFC-style protected-resource metadata and bearer challenges. Every tool carries OAuth metadata and truthful read-only/idempotent/destructive/open-world annotations. All responses are `no-store`.
- The MCP upstream client accepts root-relative paths only, pins the trusted web origin, disallows redirects (preventing bearer exfiltration), applies a timeout/response-size cap, and returns structured failures without logging tokens.
- The web sets CSP, `frame-ancestors 'none'`, `X-Frame-Options: DENY`, HSTS, MIME sniffing protection, referrer policy, permissions policy, COOP, and CORP. API responses are globally `no-store`.
- The service worker caches only public offline/static assets. It excludes `/api`, `/auth`, OAuth paths, non-GET methods, private HTML, and navigation responses; offline navigation falls back to a static page.
- Demo mode uses a local labelled fixture, rewrites navigation within `/demo`, disables write controls, and does not attach authenticated data.

## Threat register

| Threat | Current control | Remaining gate |
|---|---|---|
| Credential/token theft | No secrets in source/client; short-lived bearer verification; no-store; redirect pinning; CSP | Add secret scanner in CI; exercise revocation and compromised-session response |
| Account takeover | Supabase Auth, confirmation/reset, recent token for deletion | Enable leaked-password protection; test MFA/reauth policy and recovery abuse |
| OAuth CSRF/code interception | Supabase OAuth 2.1 authorization-code flow with PKCE S256 and consent UI | Authenticated dynamic-registration E2E; validate state/redirect/client display |
| MCP token confusion | Signature, issuer, audience, expiry, role, subject, client id | Move from default Supabase `aud=authenticated` to resource-specific audience hook after safe rollout |
| IDOR / cross-user access | Server-derived subject, RLS, owned queries, strict UUIDs | Required two-user × multi-save adversarial suite is blocked by multi-save migration |
| Caller provenance spoofing | Web/MCP gateways remove source/user; Edge derives from token | Add first-party Android provenance claim when native source is recovered |
| Stale/lost updates | `observedStateVersion` conflicts and expected avatar revision | Exercise real concurrent clients and Realtime reconnect |
| Idempotency replay/confusion | User-scoped keys and command/request comparison | Run concurrent branch tests for planner receipts and all MCP writes |
| SQL privilege escalation | RLS; private definer functions; pinned search path; invoker public wrappers | Apply migration on branch and rerun Supabase security advisor |
| XSS/clickjacking | React escaping, strict CSP, frame deny, no inline app HTML except nonce-less prepaint script currently allowed by hash/inline policy review | Browser CSP report-only tuning and dependency audit |
| CSRF | Bearer APIs; SameSite provider session behavior; destructive exact confirmation | Review every future cookie-authenticated endpoint and Origin policy |
| SSRF/bearer exfiltration | MCP origin pin, root-relative routes, redirect error, provider integrations absent | Add allowlisted egress adapters for each future provider |
| Realtime leakage | Authenticated RLS-owned channels in recovered app | Two-user channel subscription tests before release/multi-save work |
| Service-worker data leak | Static allowlist; API/auth/private navigation excluded | Browser cache inspection and update-cycle test |
| Export leakage | Auth bearer, RLS reads, attachment, no-store | Test pagination/size; consider streaming/encryption guidance for larger accounts |
| Destructive deletion abuse | Exact phrase, recent token, private definer, cascade | Branch cascade inventory, reauth UX, recovery/retention policy |
| File upload/malware/face misuse | Feature has no endpoint and is BLOCKED | Consent, type/size sniffing, metadata stripping, scanning, moderation, signed storage, deletion |
| Location abuse | No permission, storage, or sharing endpoints | Precision/TTL/recipient grants, revocation/audit, block tests before implementation |
| Health/email exposure | Identity scopes separated; no tokens or ingestion | Encrypted server token store, scope review/revoke/delete/audit, least privilege |
| Presence scraping/spam/moderation evasion | Social/presence endpoints absent | Rate limits, visibility, blocks, reports, moderation audit and appeal operations |
| Supply-chain compromise | Frozen lockfile, pinned MCP security dependencies | Run clean frozen install and package audit in CI; review build provenance |

## Secret handling

Allowed public variables are the Supabase URL, publishable key, public web/MCP URLs, and build SHA. Secrets belong only in managed deployment/Edge environments and must never appear in Git, browser bundles, Android resources, screenshots, fixtures, logs, PR text, or MCP responses. Production private data is prohibited in tests and screenshots.

## Security advisor disposition

The pre-migration production advisor reported three externally executable public `SECURITY DEFINER` gateways and one missing planner-completion FK index. Migration `20260821090000_mcp_planner_and_rpc_hardening.sql` changes public gateways to invoker mode, grants only the private implementations they call, and adds the index. These findings are not considered resolved until the migration runs on an isolated branch and both advisor classes are re-queried.

Supabase leaked-password protection is disabled and cannot be fixed by repository SQL; enabling and testing it is a mandatory dashboard gate. Unused-index notices are informational on a young database. Do not remove integrity/query indexes without production workload evidence.

## Reporting and incident response

A monitored public disclosure mailbox is not configured, so broad production release remains blocked. Until ownership is established, avoid sharing exploit details or private data publicly. For an incident: revoke affected OAuth clients/sessions, disable the relevant deployment/Edge route, preserve logs without tokens/private payloads, restore the last known web/MCP aliases, forward-fix additive database state, and never rewrite event history.
