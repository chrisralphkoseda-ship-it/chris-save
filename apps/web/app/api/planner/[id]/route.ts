import { NextResponse } from 'next/server';
import { PrivateAlphaValidationError, parsePlannerPatchPayload } from '../../../../lib/private-alpha';
import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from '../../../../lib/public-config';

const fields = 'id,kind,title,notes,due_at,all_day,recurrence,status,amount_minor,currency,completion_count,last_completed_at,created_at,updated_at';
function auth(request: Request) { const value = request.headers.get('authorization'); return value?.startsWith('Bearer ') ? value : null; }
function headers(authorization: string, json = false) { return { apikey: PUBLIC_SUPABASE_PUBLISHABLE_KEY, authorization, accept: 'application/json', ...(json ? { 'content-type': 'application/json' } : {}) }; }
function validId(value: string) { return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value); }

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const authorization = auth(request);
  if (!authorization) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await context.params;
  if (!validId(id)) return NextResponse.json({ error: 'Planner item id is invalid' }, { status: 400 });
  let operation;
  try { operation = parsePlannerPatchPayload(await request.json()); }
  catch (error) {
    const status = error instanceof PrivateAlphaValidationError ? error.status : 400;
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Invalid planner update' }, { status });
  }

  let response: Response;
  if (operation.action === 'complete') {
    response = await fetch(`${PUBLIC_SUPABASE_URL}/rest/v1/rpc/complete_private_planner_item`, {
      method: 'POST', headers: headers(authorization, true), body: JSON.stringify({ p_item_id: id, p_idempotency_key: operation.idempotencyKey }), cache: 'no-store'
    });
  } else {
    const changes = operation.action === 'archive' ? { status: 'archived' } : operation.changes;
    response = await fetch(`${PUBLIC_SUPABASE_URL}/rest/v1/private_planner_items?id=eq.${encodeURIComponent(id)}&select=${fields}`, {
      method: 'PATCH', headers: { ...headers(authorization, true), prefer: 'return=representation' }, body: JSON.stringify(changes), cache: 'no-store'
    });
  }
  const payload = await response.json().catch(() => null);
  if (!response.ok) return NextResponse.json({ error: payload?.message ?? 'Unable to update planner item' }, { status: response.status });
  const item = Array.isArray(payload) ? payload[0] : payload;
  if (!item) return NextResponse.json({ error: 'Planner item not found' }, { status: 404 });
  return NextResponse.json({ item }, { headers: { 'cache-control': 'no-store' } });
}
