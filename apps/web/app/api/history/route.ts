import { NextResponse } from 'next/server';
import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from '../../../lib/public-config.ts';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const authorization = request.headers.get('authorization');
  const url = PUBLIC_SUPABASE_URL;
  const key = PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!authorization?.startsWith('Bearer ')) return NextResponse.json({ error:'Unauthorized' }, { status:401 });

  const { searchParams } = new URL(request.url);
  const limit = Math.max(1, Math.min(100, Number(searchParams.get('limit') ?? 50) || 50));
  const cursor = searchParams.get('cursor');
  const params = new URLSearchParams({
    select: 'id,event_kind,source_surface,idempotency_key,occurred_at,recorded_at,resulting_state_version,payload_json,supersedes_event_id',
    order: 'recorded_at.desc',
    limit: String(limit)
  });
  if (cursor) params.set('recorded_at', `lt.${cursor}`);

  const response = await fetch(`${url}/rest/v1/life_events?${params}`, {
    headers:{ apikey:key, authorization, accept:'application/json' }, cache:'no-store'
  });
  if (!response.ok) return NextResponse.json({ error:'Unable to read Sim history' }, { status:response.status });
  const rows = await response.json();
  if (!Array.isArray(rows)) return NextResponse.json({ error:'Invalid history response' }, { status:502 });
  return NextResponse.json({ events: rows, nextCursor: rows.length === limit ? rows.at(-1)?.recorded_at ?? null : null }, {
    headers:{ 'cache-control':'no-store' }
  });
}
