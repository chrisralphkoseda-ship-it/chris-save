# ADR 0002: OAuth-only MCP with preview and confirmed writes

- Status: Accepted for preview
- Date: 2026-08-21

## Context

The previous verifier referenced a removed static MCP token. The production service advertises Supabase OAuth 2.1, but authenticated tool discovery/writes were not proven. MCP calls can expose highly private life data and can mutate canonical state.

## Decision

MCP accepts only signed Supabase OAuth access tokens containing an OAuth `client_id`. It validates asymmetric signature, issuer, configured audience, expiry, authenticated role, and UUID subject; it never accepts a repository/static token. Protected-resource metadata and runtime bearer challenges point clients to Supabase OAuth 2.1. Tool metadata declares OAuth and truthful behavior.

Natural-language writes are preview/apply. Every direct write requires literal confirmation, a current observed state/revision where applicable, and a stable idempotency key. Owner and source are server-derived. The MCP upstream client pins the web origin and refuses redirects. Unsupported passive interception, unsolicited messaging, and sensitive integrations remain blocked.

## Consequences

The current Supabase default access-token audience is `authenticated`; `MCP_TOKEN_AUDIENCE` validates it. Moving to a resource-specific audience requires a tested custom access-token hook and coordinated configuration. Authenticated E2E and dynamic-registration tests remain production gates.
