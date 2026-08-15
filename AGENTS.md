# Chris Save — Codex Cloud Instructions

## Mission
Chris Save is a private, Sims-inspired life companion. All implementation work must preserve one authoritative Sim state shared by the web app, Android app, and ChatGPT MCP surface.

## Source-of-truth rules
- Treat repository code and versioned repository documentation as authoritative for implementation.
- Do not infer product requirements from old commits when newer docs disagree.
- Before substantial changes, inspect `docs/CODEX_CLOUD_HANDOFF.md` and the architecture/specification files it references.
- The production web surface is `https://chris-save.vercel.app/dashboard`.
- The public MCP endpoint is `https://chris-save-mcp.vercel.app/mcp`.
- Never copy secrets, service-role credentials, OAuth client secrets, tokens, or production credentials into source control.

## Non-negotiable architecture
1. One canonical Sim state for ChatGPT/MCP, web, and Android.
2. Mutation flow: surface → canonical command → validation/rules → atomic event + new state version → Supabase current state/history → Realtime → clients.
3. Clients do not choose `userId` for writes. Identity comes from authenticated server context.
4. Supabase Auth + RLS is the user boundary. Service-role credentials never reach browser, Android, or ChatGPT clients.
5. Confirmed client state advances only after backend acceptance and a newer `stateVersion`.
6. Natural-language interpretation may propose canonical commands but must not invent percentages, XP, moodlet weights, relationship deltas, or unsupported game effects.
7. Automatic undo is conservative: only the latest event can be auto-undone by restoring the exact predecessor snapshot.
8. Preserve Sims-inspired originality. Do not copy proprietary EA assets, logos, fonts, music, or pixel-identical UI.
9. Durable ChatGPT-originated writes require preview plus explicit human confirmation, unless a future specification explicitly changes this rule.
10. Idempotency is mandatory for replayable confirmed commands.

## Product requirements currently in force
- Google authentication supplies identity only using minimum identity scopes; Gmail mailbox access is not part of the current product.
- First-login onboarding captures display name, career/occupation, goals, six starting needs, and a persistent editable avatar configuration.
- Avatar configuration is deterministic and layered, with skin tone, hair colour/style, face shape, eyes, brows, expression, top, background, and accent.
- ChatGPT tool surface centres on `get_my_sim`, `interpret_life_update`, and `apply_life_update`, while existing atomic Sim operations remain supported where implemented.
- The dashboard must render the authenticated user's own state, not merely a public Chris demonstration fixture.

## Engineering protocol
- Start every task by inspecting the relevant code, package scripts, migrations, tests, and current branch state.
- Prefer small, reviewable branches/PRs over broad rewrites.
- Do not deploy or merge to production unless the task explicitly authorises it.
- Run the narrowest relevant tests first, then typecheck/build/integration checks appropriate to the changed surface.
- If tests or build scripts are missing or broken, report that clearly and improve them when within task scope.
- Preserve backwards compatibility with existing event/history, planner, undo, appearance, and MCP flows unless the task explicitly supersedes them.
- Never silently replace event-sourced needs with a competing mutable table.

## Repository health warning
The connected GitHub repository may lag the currently deployed product. Before feature development, reconcile repository state against the newest authoritative source/deployment artifacts. Do not assume `main` exactly matches production merely because it is connected to Vercel.

## Preferred first Codex task
Audit the repository against production and the newest supplied project artifacts. Produce a reconciliation report before implementing new features. Identify missing files, divergent routes, deployment configuration, schema/migration drift, and MCP differences; then propose the safest synchronization plan without overwriting newer production work.
