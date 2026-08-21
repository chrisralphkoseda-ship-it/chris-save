# Chris Save recovery manifest

Recovered on 20–21 August 2026. This file records provenance, confidence, and known gaps. It deliberately contains no credentials, access tokens, private user data, or browser-session material.

## Release anchors

| Surface | Verified production artifact | Role during recovery |
| --- | --- | --- |
| Web | Vercel deployment `dpl_FHFJkGB61C6vpJYVHuRQYy268TTu` | Exact deployed source recovery and rollback candidate |
| MCP | Vercel deployment `dpl_CKNBQZtQH8TyYbcv91UP9JNjCYaG` | Behavioural reference and rollback candidate; uploaded source not yet recovered |
| Database | Supabase project `qibnsftdypposnjfqtpu` | Read-only recovery of migration history, schema metadata, deployed Edge Functions, and advisor findings |
| GitHub | `chrisralphkoseda-ship-it/chris-save`, branch `codex-cloud-setup` at `194c90d` | Most complete reachable Git history; older prototype only |

## Recovered source

| Domain | Local paths | Source | Confidence | Notes |
| --- | --- | --- | --- | --- |
| Next.js routes | `apps/web/app/**` | Vercel web production Source view | Exact / high | 30 of 30 text files recovered, including all API routes and the 72 KB production stylesheet. |
| React components | `apps/web/components/**` | Vercel web production Source view | Exact / high, one gap | 36 of 37 files recovered. `components/traits/TraitsPanel.tsx` was selected in the source viewer but the browser connection stalled before a verified copy. |
| Web build config | `apps/web/package.json`, `apps/web/tsconfig.json`, `apps/web/next-env.d.ts` | Vercel web production Source view | Exact / high | Copied and signature-checked against visible source. |
| Root package config | `package.json` | Vercel web production Source view via verified clipboard content | Exact / high | Includes pnpm `10.34.5` and the production verification commands. |
| Workspace config | `pnpm-workspace.yaml` | Reachable Git branch | Exact to Git / medium for production | Same two workspace globs required by recovered root scripts. |
| Web libraries | `apps/web/lib/**` | Not yet recovered | Missing | Thirteen production library files remain to be reconstructed from public bundles, route contracts, and tests. |
| Applied database migrations | `supabase/migrations/**` | `supabase_migrations.schema_migrations.statements` | Exact / high | All 13 applied migrations recovered byte-for-byte from database migration history. |
| `sim-command` Edge Function | `supabase/functions/sim-command/**`, shared domain/rules | Supabase deployed function version 2 | Exact / high | Deployment SHA-256 `24855e20a4f539a7a9ef95789849b47e7a823b6b93cd0da589774273018564ae`. |
| `interpret-event` Edge Function | `supabase/functions/interpret-event/**`, shared interpreter | Supabase deployed function version 1 | Exact / high | Deployment SHA-256 `504199ff8fcbb85c5987fb6a376c3d2f51d9303ce072d6dfd53d4d5021823974`. |
| `noop-placeholder` Edge Function | Not copied | Supabase deployed function version 1 | Exact metadata / intentionally omitted | Contains only an unused response and is not part of the target architecture. |
| MCP server | `apps/mcp/**` | Not yet recovered | Missing | Live endpoint and OAuth metadata were verified, but the exact uploaded source was not recovered before the source-viewer connection stalled. |
| Android application | `apps/android/**` | No reachable archive, Git history, or deployment artifact | Missing | Must be independently restored or reimplemented as native Kotlin/Compose and truthfully reported as SANDBOX until built and smoke-tested. |
| Public portrait/full-body assets | `/assets/chris-sim-portrait.jpg`, `/assets/chris-sim-full-body.webp` | Referenced by recovered code and deployed migrations | Referenced only | Public URLs were verified; provenance and rights must be recorded before inclusion in Git. |

## Searches performed

- Checked both reachable Git branches, the open pull request, and reachable Git history. The prompt-referenced commit `53a4091` was not present on the remote.
- Checked the local Downloads directory and Google Drive, including trash, for the named recovery archives. Neither named source archive was present.
- Inspected Vercel web and MCP deployment metadata, routes, build logs, and source trees available to the authenticated owner.
- Queried Supabase migration history, deployed Edge Function files, public schema metadata, branches, and security/performance advisors using read-only operations.

## Current known production findings

- `/demo` is intended to be read-only, but its navigation currently sends visitors to protected routes and then `/login`; the recovered implementation must keep demo navigation inside the read-only context.
- The production browser bundle creates more than one Supabase `GoTrueClient` for the same storage key. The recovered implementation must use one browser client singleton.
- Web manifest, service worker, icons, and Android-discovery paths return 404 in the current deployment.
- Production web responses expose HSTS but lack the required CSP and broader security-header set.
- Supabase currently reports four externally callable `SECURITY DEFINER` warnings, leaked-password protection disabled, and a missing covering index for `private.planner_completion_keys(planner_item_id)`.
- The current schema enforces one `sims.user_id` and one `sim_current_state.user_id`; multiple saves require an additive, staged migration rather than an in-place destructive rewrite.

## Recovery rule

The Vercel artifacts above remain rollback candidates. No production database migration or alias promotion may occur until the recovered branch has a frozen install, migration/RLS tests, web and MCP previews from one commit, authenticated cross-surface receipts, and an Android artifact or an explicit Wave 4 gate decision.
