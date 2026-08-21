# Build, preview, release, and rollback runbook

Last updated: 2026-08-21.

## Authoritative systems

- Repository: `chrisralphkoseda-ship-it/chris-save`
- Working branch: `codex/chris-save-recovery-20260820`
- Production web: `https://chris-save.vercel.app`
- Production MCP resource: `https://chris-save-mcp.vercel.app/mcp`
- Supabase production project: `qibnsftdypposnjfqtpu`
- Retained pre-change rollback deployments: web `dpl_FHFJkGB61C6vpJYVHuRQYy268TTu`; MCP `dpl_CKNBQZtQH8TyYbcv91UP9JNjCYaG`

Do not promote, merge a database branch, or mutate production until every mandatory gate below is recorded against one exact commit SHA.

## Local verification

Use Node/pnpm versions compatible with `packageManager` and the frozen lockfile.

```text
pnpm install --frozen-lockfile
pnpm verify
pnpm test
pnpm typecheck
pnpm build
pnpm audit --prod --audit-level high
```

`pnpm verify` checks workspace shape, Edge shared imports, MCP/domain catalogue alignment, focused tools, OAuth verifier architecture, and protected-resource metadata. The web and MCP test suites are dependency-backed. Deno/Edge and database execution still require their dedicated environments.

## Required public configuration

Web: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_MCP_SERVER_URL`, and build SHA (normally injected by Vercel). MCP: `MCP_RESOURCE_URL`, `CHRIS_SAVE_WEB_URL`, `SUPABASE_AUTH_ISSUER`, optional `SUPABASE_AUTH_JWKS_URL`, expected `MCP_TOKEN_AUDIENCE`, host/origin allowlists, and build SHA.

Never expose service-role keys, JWT signing secrets, OAuth client secrets, refresh tokens, OpenAI/provider keys, email/health tokens, push credentials, or Android signing material. `OPENAI_API_KEY` belongs only in the Supabase Edge secret store.

## Database preview

1. Obtain and state the Supabase branch cost; receive explicit confirmation.
2. Create a development branch from production. Production data is not copied, so create only synthetic dedicated test identities. If the provider reports that branching requires a higher plan, stop: do not upgrade billing or substitute a new project without separate explicit approval.
3. Apply `20260821090000_mcp_planner_and_rpc_hardening.sql` to the branch through the migration API.
4. Confirm migration version and introspect function privileges, receipt tables, indexes, triggers, and RLS.
5. Re-run security and performance advisors. Expected: public definer warnings and missing planner FK index disappear. Leaked-password protection remains a production dashboard action.
6. Test: two users (where schema permits), foreign planner ids, caller `userId/sourceSurface`, create replay/same-key-different-body conflict, concurrent completion replay, recent/stale deletion token, export visibility, and cascades.
7. Never merge the branch until matching web/MCP previews use it and all gates pass.

Current gate result, 2026-08-21: the quoted branch cost was `$0.01344/hour` and was explicitly approved, but Supabase rejected creation before provisioning or charging because development branching requires the Pro plan or above. No development branch exists. A disposable native PostgreSQL 17.6 harness subsequently applied all 14 migrations and passed synthetic two-user RLS, planner idempotency/source, cross-owner denial, same-key concurrency, token-freshness, and 16-direct-FK deletion-cascade checks twice after correcting a one-second test-boundary defect. This is useful migration evidence but does not replace Supabase Auth, PostgREST, Realtime, Storage, advisors, or matched-preview testing. The remaining safe choices are explicit approval for a Supabase plan change or explicit approval to create a separate isolated project.

## Edge preview

Deploy `sim-command` and `interpret-event` from the same commit/mirror to the non-production project. Preserve JWT verification. Configure the optional OpenAI key/model only server-side. Test preview-no-write, explicit apply, deterministic fallback, model failure, evidence-only categories, stale state, idempotent replay, and source provenance.

## Vercel previews

Deploy web with root `apps/web` and MCP with root `apps/mcp` from the same Git SHA. Point preview public URLs/issuer/keys at the isolated Supabase branch. Set MCP allowed host to its generated preview hostname and web allowed origin to the generated web preview. Never copy production private data.

Smoke checks:

- web `/api/health` and MCP `/health` expose the same SHA;
- security headers and `Cache-Control: no-store` on successful and error APIs;
- both protected-resource metadata forms, unauthenticated 401 challenge, dynamic registration/PKCE, authenticated initialize, tools/list;
- signed-out and `/demo` private-data/write isolation;
- email confirmation/reset, live dashboard, planner, avatar, export, deletion test account;
- MCP read, preview, confirmed write, idempotent replay, stale conflict, planner receipt, and Realtime convergence;
- manifest/icon/install/offline/update/cache inspection;
- keyboard, screen reader, reduced motion, contrast and required viewport screenshots;
- deployment/build/runtime logs after deliberate traffic, with no tokens/private payloads.

## Production gate

Required before production: clean frozen install; supply-chain review; all verify/test/typecheck/build checks; isolated migration/RLS tests; dedicated identity OAuth tests; two-user and required multi-save isolation (or an explicit scope decision that keeps multi-save blocked); matched previews; PWA/accessibility/browser evidence; native Android source/build gate or explicit blocked release scope; monitored privacy/security support; backup/checkpoint; rollback rehearsal; reviewer approval.

If any gate is missing, keep the feature `SANDBOX`/`BLOCKED` and do not alias preview to production.

## Promotion order

1. Record production backup/checkpoint capability and current migration list.
2. Apply only the already-tested additive migration(s).
3. Deploy the exact tested Edge bundles.
4. Promote the exact tested web and MCP artifacts—no rebuild from a different SHA.
5. Run production health/auth/read/write/idempotency/conflict/convergence/PWA smokes with a dedicated account.
6. Record SHA, deployment ids, migration versions, timestamps, and Android artifact hashes if applicable.
7. Inspect logs/advisors after traffic before declaring healthy.

## Rollback

For a critical web/MCP regression, immediately restore aliases to web `dpl_FHFJkGB61C6vpJYVHuRQYy268TTu` and MCP `dpl_CKNBQZtQH8TyYbcv91UP9JNjCYaG`, then verify health and OAuth discovery. Database changes are additive: do not delete events, reset production, or run destructive down migrations. Disable affected new endpoints if necessary and forward-fix schema/functions. Preserve incident evidence without secrets/private payloads.

For OAuth failure, keep the MCP 401 challenge/metadata endpoint available, revoke affected clients/sessions at Supabase, and do not fall back to a static bearer token. For PWA cache issues, ship a new service-worker cache version and safe update path; do not cache-bust by storing private responses.
