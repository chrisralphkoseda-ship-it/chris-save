import { NextResponse } from 'next/server';
import { DEFAULT_PREFERENCES, PrivateAlphaValidationError, parsePreferencesPayload } from '../../../lib/private-alpha';
import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from '../../../lib/public-config';

export const dynamic = 'force-dynamic';

function auth(request: Request) {
  const authorization = request.headers.get('authorization');
  return authorization?.startsWith('Bearer ') ? authorization : null;
}

function headers(authorization: string, json = false) {
  return { apikey: PUBLIC_SUPABASE_PUBLISHABLE_KEY, authorization, accept: 'application/json', ...(json ? { 'content-type': 'application/json' } : {}) };
}

export async function GET(request: Request) {
  const authorization = auth(request);
  if (!authorization) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const response = await fetch(`${PUBLIC_SUPABASE_URL}/rest/v1/user_preferences?select=theme_mode,font_choice,accent_choice,haptics_enabled,reduce_motion&limit=1`, { headers: headers(authorization), cache: 'no-store' });
  if (!response.ok) return NextResponse.json({ error: 'Unable to read preferences' }, { status: response.status });
  const rows = await response.json();
  return NextResponse.json({ preferences: Array.isArray(rows) && rows[0] ? rows[0] : DEFAULT_PREFERENCES }, { headers: { 'cache-control': 'no-store' } });
}

export async function PUT(request: Request) {
  const authorization = auth(request);
  if (!authorization) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  let preferences;
  try { preferences = parsePreferencesPayload(await request.json()); }
  catch (error) {
    const status = error instanceof PrivateAlphaValidationError ? error.status : 400;
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Invalid preferences' }, { status });
  }
  const response = await fetch(`${PUBLIC_SUPABASE_URL}/rest/v1/user_preferences?on_conflict=user_id`, {
    method: 'POST', headers: { ...headers(authorization, true), prefer: 'resolution=merge-duplicates,return=representation' },
    body: JSON.stringify(preferences), cache: 'no-store'
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) return NextResponse.json({ error: payload?.message ?? 'Unable to save preferences' }, { status: response.status });
  return NextResponse.json({ preferences: Array.isArray(payload) ? payload[0] : payload }, { headers: { 'cache-control': 'no-store' } });
}
