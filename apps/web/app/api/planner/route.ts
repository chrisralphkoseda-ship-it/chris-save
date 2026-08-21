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
  let item;
  try { item = parsePlannerCreatePayload(await request.json()); }
  catch (error) {
    const status = error instanceof PrivateAlphaValidationError ? error.status : 400;
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Invalid planner item' }, { status });
  }
  const response = await fetch(`${PUBLIC_SUPABASE_URL}/rest/v1/private_planner_items?select=${fields}`, {
    method: 'POST', headers: { ...headers(authorization, true), prefer: 'return=representation' }, body: JSON.stringify(item), cache: 'no-store'
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) return NextResponse.json({ error: payload?.message ?? 'Unable to create planner item' }, { status: response.status });
  return NextResponse.json({ item: Array.isArray(payload) ? payload[0] : payload }, { status: 201, headers: { 'cache-control': 'no-store' } });
}
