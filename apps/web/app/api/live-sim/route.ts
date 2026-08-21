import { NextResponse } from 'next/server';
import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from '../../../lib/public-config.ts';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const authorization = request.headers.get('authorization');
  const url = PUBLIC_SUPABASE_URL;
  const key = PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!authorization?.startsWith('Bearer ')) return NextResponse.json({ error:'Unauthorized' }, { status:401 });

  const response = await fetch(`${url}/rest/v1/sim_current_state?select=state_version,state_json,updated_at&limit=1`, {
    headers:{ apikey:key, authorization, accept:'application/json' }, cache:'no-store'
  });
  if (!response.ok) return NextResponse.json({ error:'Unable to read live Sim' }, { status:response.status });
  const rows = await response.json();
  if (!Array.isArray(rows) || rows.length === 0) return NextResponse.json({ error:'No Sim configured' }, { status:404 });
  const row = rows[0];
  return NextResponse.json({ stateVersion:row.state_version, state:row.state_json, updatedAt:row.updated_at }, { headers:{'cache-control':'no-store'} });
}
