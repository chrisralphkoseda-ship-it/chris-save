# ADR 0001: Keep the Edge-compatible shared domain canonical

- Status: Accepted
- Date: 2026-08-21

## Context

The recoverable Git tree contained stale package-level domain/rules code while the deployed Supabase Edge functions depended on a newer split domain and projection engine. Maintaining two hand-copied implementations would allow canonical enums and rules to drift.

## Decision

`supabase/functions/_shared/domain` and `supabase/functions/_shared/sims-rules` are the runtime-neutral canonical source. Workspace packages `@chris-save/domain` and `@chris-save/sims-rules` re-export those exact files. Edge functions import them directly. Verification rejects Deno runtime APIs inside shared files, missing relative imports, package-entry drift, and MCP catalogue drift.

## Consequences

The deployed Deno layout remains simple and exact. Node tooling can typecheck the same source. Package consumers rely on TypeScript source exports and therefore require a compatible bundler; a future compiled package may be added without changing canonical ownership.
