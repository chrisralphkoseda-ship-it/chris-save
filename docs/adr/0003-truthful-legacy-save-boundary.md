# ADR 0003: Preserve the legacy save safely until multi-save isolation is proven

- Status: Accepted as an interim blocker
- Date: 2026-08-21

## Context

The new product requirement calls for multiple isolated saves, but the recovered production schema enforces one `sims` row per user and many dependent tables assume that invariant. A rushed migration could cross-wire state, events, planner rows, avatars, integrations, or Realtime channels.

## Decision

The branch exposes the existing save honestly: web `/saves` and MCP `get_my_saves` report `legacy-single-save` and `supportsMultipleSaves:false`; `select_save` only validates the sole RLS-owned id. It does not persist a fictitious selection or claim duplicate/archive/import support. Sensitive integrations remain disconnected.

Multi-save stays `BLOCKED` until an additive model/backfill scopes every dependent object, active selection is session-safe, old users retain all history, and at least two users × two saves pass UI/API/storage/Realtime/MCP isolation tests.

## Consequences

This does not satisfy the final multi-save acceptance criterion; it prevents a security/data-loss regression while independent Wave 1 work proceeds. Production promotion must explicitly retain the blocker or complete the migration and evidence.
