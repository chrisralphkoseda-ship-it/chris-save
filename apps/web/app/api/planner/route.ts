import { NextResponse } from 'next/server';
import { PrivateAlphaValidationError, parsePlannerCreatePayload } from '../../../lib/private-alpha';
import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from '../../../lib/public-config';

export const dynamic = 'force-dynamic';

const fields = 'id,kind,title,notes,due_at,all_day,recurrence,status,amount_minor,currency,completion_count,last_completed_at,created_at,updated_at';
function auth(request: Request) { const value = request.headers.get('authorization'); return value?.startsWith('Bearer ') ? value : null; }
function headers(authorization: string, json = false) { return { apikey: PUBLIC_SUPABASE_PUBLISHABLE_KEY, authorization, accept: 'application/json', ...(json ? { 'content-type': 'application/json' } : {}) }; }

export async function GET(request: Request) {
  const authorization = auth(request);
  if (!authorization) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const response = await fetch(`${PUBLIC_SUPABASE_URL}/rest/v1/private_planner_items?select=${fields}&status=neq.archived&order=due_at.asc.nullslast,created_at.asc`, { headers: headers(authorization), cache: 'no-store' });
  if (!response.ok) return NextResponse.json({ error: 'Unable to read private planner' }, { status: response.status });
  return NextResponse.json({ items: await response.json(), serverTime: new Date().toISOString() }, { headers: { 'cache-control': 'no-store' } });
}

export async function POST(request: Request) {
  const authorization = auth(request);
  if (!authorization) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const raw = await request.json().catch(() => null);
  const idempotencyKey = raw && typeof raw.idempotencyKey === 'string' ? raw.idempotencyKey.trim() : '';
  const requireReceipt = raw?.requireReceipt === true;
  if (idempotencyKey.length < 8 || idempotencyKey.length > 200) {
    return NextResponse.json({ error: 'A valid idempotency key is required' }, { status: 400 });
  }
  let item;
  try {
    const { idempotencyKey: _ignoredKey, requireReceipt: _ignoredReceipt, ...candidate } = raw ?? {};
    item = parsePlannerCreatePayload(candidate);
  }
  catch (error) {
    const status = error instanceof PrivateAlphaValidationError ? error.status : 400;
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Invalid planner item' }, { status });
  }
  let response = await fetch(`${PUBLIC_SUPABASE_URL}/rest/v1/rpc/create_private_planner_item`, {
    method: 'POST', headers: headers(authorization, true),
    body: JSON.stringify({ p_payload: item, p_idempotency_key: idempotencyKey }), cache: 'no-store'
  });
  let payload = await response.json().catch(() => null);
  // Compatibility while the additive migration moves through branch and
  // production gates. MCP task writes remain withheld until the RPC exists.
  if (response.status === 404 && payload?.code === 'PGRST202') {
    if (requireReceipt) {
      return NextResponse.json(
        { error: 'Receipt-backed planner writes are not available in this environment' },
        { status: 503, headers: { 'cache-control': 'no-store', 'retry-after': '60' } }
      );
    }
    response = await fetch(`${PUBLIC_SUPABASE_URL}/rest/v1/private_planner_items?select=${fields}`, {
      method: 'POST', headers: { ...headers(authorization, true), prefer: 'return=representation' }, body: JSON.stringify(item), cache: 'no-store'
    });
    payload = await response.json().catch(() => null);
    if (response.ok) payload = { item: Array.isArray(payload) ? payload[0] : payload, receipt: null, idempotentReplay: false };
  }
  if (!response.ok) return NextResponse.json({ error: payload?.message ?? 'Unable to create planner item' }, { status: response.status });
  if (!payload?.item) return NextResponse.json({ error: 'Invalid planner receipt' }, { status: 502 });
  return NextResponse.json(payload, { status: 201, headers: { 'cache-control': 'no-store' } });
}
