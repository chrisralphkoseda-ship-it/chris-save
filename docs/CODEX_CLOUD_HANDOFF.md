# Codex Cloud Handoff — Chris Save

## Objective
Use Codex Cloud as the primary implementation environment for Chris Save while retaining GitHub as the canonical code history and Vercel/Supabase as deployment/data infrastructure.

## Known production surfaces
- Web: https://chris-save.vercel.app/dashboard
- Demo: https://chris-save.vercel.app/demo
- MCP: https://chris-save-mcp.vercel.app/mcp

## Connected repository
- Repository: `chrisralphkoseda-ship-it/chris-save`
- Default branch: `main`
- Codex setup branch: `codex-cloud-setup`

## Current caution
At the time this handoff was created, the newest visible GitHub commits were dated 2026-08-07, while material product work continued after that date. Therefore:

**Do not begin broad feature implementation until repository ↔ production/source reconciliation is completed.**

The supplied project archives from 2026-08-08 identify baseline commit `53a40916e67fc41fde3d7a49cdc33fe39b459e19`, but subsequent web/auth/MCP work may exist outside the current GitHub `main` history. Treat this as an evidence point, not proof that the archive is the newest production source.

## Product architecture
Chris Save uses a monorepo model with web, Android, shared packages, Supabase-backed state/history, and an MCP/ChatGPT integration. The architectural invariant is one authoritative Sim state.

Conceptual mutation pipeline:

`Surface → canonical command → validation/rules → atomic event + new state version → Supabase current state/history → Realtime → clients`

## Canonical command vocabulary
Implementation should support the equivalent of:
- `record_event`
- `set_need` / `update_need`
- `add_skill_progress`
- `add_moodlet`
- `remove_moodlet`
- `update_relationship`
- `update_career`
- `update_aspiration`
- `update_profile` / `update_sim`
- `correct_state`
- `undo_event`
- `get_live_sim` / `get_my_sim`
- `get_history`

ChatGPT conversational flow additionally centres on:
- `get_my_sim`
- `interpret_life_update`
- `apply_life_update`

## Authentication and privacy
- Website identity: Supabase Google OAuth.
- Google identity scopes are deliberately narrow (`openid email profile`).
- Gmail mailbox reading/sending is deferred and must not be added implicitly.
- MCP/ChatGPT uses OAuth 2.1 authorisation-code flow with PKCE tied to the same Chris Save identity.
- User ownership is derived server-side; never trust caller-supplied user IDs.
- RLS remains mandatory.
- Service-role secrets remain server-only.

## Avatar/onboarding target
Authenticated first-time users should create a Sim before entering the dashboard. Required data includes:
- display name
- career/occupation
- one or more goals
- bladder, hunger, energy, fun, social, hygiene starting needs
- persistent avatar configuration

Avatar configuration should remain editable and deterministic rather than being stored only as a transient image.

## First Codex mission: repository reconciliation
Work on a fresh branch from `codex-cloud-setup` and perform the following before changing product behaviour:

1. Inventory the repository tree, package managers, build scripts, CI, migrations, web routes, MCP implementation, auth code, and Vercel configuration.
2. Establish what `main` currently builds and whether tests/typecheck succeed.
3. Compare repository implementation with the known production URLs and project architecture.
4. Look for evidence of missing post-2026-08-07 work, especially Google login, onboarding/avatar, dashboard UI, Supabase schema, OAuth/MCP endpoints, and deployment configuration.
5. Do not overwrite production or deploy.
6. Produce `docs/RECONCILIATION_REPORT.md` containing:
   - repository state
   - working/broken build commands
   - divergences and missing components
   - migration/schema risks
   - auth/MCP risks
   - recommended synchronization sequence
   - explicit blockers requiring human-provided artifacts or credentials
7. Commit only the report and any strictly necessary non-destructive diagnostic/configuration fixes. Open a PR for review.

## Definition of ready for feature development
The repository is ready when:
- the canonical production source is represented in GitHub;
- web build and typecheck pass;
- schema/migrations are ordered and reproducible;
- auth callbacks and MCP endpoints are represented in source;
- no production secrets are committed;
- deployment configuration is understood;
- Codex can make feature branches and run verification without reconstructing the project from chat history.

## Subsequent implementation order
After reconciliation:
1. Stabilise source/build/deployment parity.
2. Complete authenticated user dashboard data binding.
3. Complete first-login onboarding and persistent avatar creator.
4. Harden MCP OAuth and `get_my_sim`.
5. Implement preview/confirm/apply life-update flow with idempotent receipts.
6. Add regression/integration tests.
7. Only then expand secondary product features.
