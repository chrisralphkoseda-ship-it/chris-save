import { SimCommandSchema, SimStateSchema } from '../_shared/domain/index.ts';
import { applyCommand } from '../_shared/sims-rules/index.ts';
import { createSimCommandHandler, type AuthIdentity } from './handler-core.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

function serviceHeaders(extra: HeadersInit = {}) {
  return {
    apikey: SUPABASE_SERVICE_ROLE_KEY,
    authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
    'content-type': 'application/json',
    ...extra
  };
}

function tokenSource(authorization: string): AuthIdentity['sourceSurface'] {
  const payload = authorization.slice('Bearer '.length).trim().split('.')[1];
  if (!payload) return 'WEB';
  try {
    const normalized = payload.replaceAll('-', '+').replaceAll('_', '/').padEnd(Math.ceil(payload.length / 4) * 4, '=');
    const claims = JSON.parse(atob(normalized));
    return typeof claims?.client_id === 'string' && claims.client_id ? 'CHATGPT_MCP' : 'WEB';
  } catch {
    return 'WEB';
  }
}

async function authenticate(request: Request): Promise<AuthIdentity | null> {
  const authorization = request.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ')) return null;
  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: SUPABASE_ANON_KEY, authorization }
  });
  if (!response.ok) return null;
  const user = await response.json();
  return typeof user?.id === 'string'
    ? { userId: user.id, sourceSurface: tokenSource(authorization) }
    : null;
}

async function loadOwnedSim(userId: string) {
  const simResponse = await fetch(`${SUPABASE_URL}/rest/v1/sims?user_id=eq.${encodeURIComponent(userId)}&select=id&limit=1`, { headers: serviceHeaders() });
  if (!simResponse.ok) throw new Error(`Unable to resolve owned Sim (${simResponse.status})`);
  const sims = await simResponse.json();
  if (!Array.isArray(sims) || sims.length !== 1) return null;
  const simId = sims[0].id;
  const stateResponse = await fetch(`${SUPABASE_URL}/rest/v1/sim_current_state?sim_id=eq.${encodeURIComponent(simId)}&user_id=eq.${encodeURIComponent(userId)}&select=state_json&limit=1`, { headers: serviceHeaders() });
  if (!stateResponse.ok) throw new Error(`Unable to load current Sim state (${stateResponse.status})`);
  const rows = await stateResponse.json();
  if (!Array.isArray(rows) || rows.length !== 1) return null;
  return { simId, state: SimStateSchema.parse(rows[0].state_json) };
}

async function hashCommand(command: unknown) {
  const bytes = new TextEncoder().encode(JSON.stringify(command));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function commit({ userId, simId, command, projection, commandHash }: any) {
  const event = projection.events[0];
  if (!event) throw new Error('Accepted projection produced no life event');
  const rpcResponse = await fetch(`${SUPABASE_URL}/rest/v1/rpc/commit_sim_projection`, {
    method: 'POST',
    headers: serviceHeaders(),
    body: JSON.stringify({
      p_user_id: userId,
      p_sim_id: simId,
      p_idempotency_key: command.idempotencyKey,
      p_command_hash: commandHash,
      p_observed_state_version: command.observedStateVersion ?? null,
      p_source_surface: command.sourceSurface,
      p_event_kind: event.kind,
      p_occurred_at: event.occurredAt,
      p_ruleset_version: event.rulesetVersion,
      p_event_payload: event.payload,
      p_next_state: projection.nextState,
      p_supersedes_event_id: event.supersedesEventId ?? null
    })
  });
  const text = await rpcResponse.text();
  if (!rpcResponse.ok) {
    let message = text;
    try { message = JSON.parse(text)?.message ?? text; } catch { /* Keep upstream text. */ }
    throw new Error(message || `Command transaction failed (${rpcResponse.status})`);
  }
  const result = JSON.parse(text);
  return {
    eventIds: result.eventIds ?? [],
    stateVersion: result.stateVersion,
    state: SimStateSchema.parse(result.state)
  };
}

export const handler = createSimCommandHandler({
  authenticate,
  parseCommand: (input) => SimCommandSchema.parse(input),
  loadOwnedSim,
  project: (state, command) => applyCommand(SimStateSchema.parse(state), SimCommandSchema.parse(command)),
  commit,
  hashCommand
});

Deno.serve(handler);
