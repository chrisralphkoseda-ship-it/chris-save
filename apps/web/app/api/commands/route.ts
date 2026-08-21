import { NextResponse } from 'next/server';
import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from '../../../lib/public-config.ts';

export async function POST(request: Request) {
  const authorization = request.headers.get('authorization');
  const url = PUBLIC_SUPABASE_URL;
  const key = PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!authorization?.startsWith('Bearer ')) return NextResponse.json({ accepted:false, error:'Unauthorized' }, { status:401 });
  if (!url || !key) return NextResponse.json({ accepted:false, error:'Supabase is not configured' }, { status:503 });
  const raw = await request.json();
  const { user_id: _ignoredUserId, userId: _ignoredUserIdCamel, ...body } = raw ?? {};
  const command = { ...body, sourceSurface:'WEB' };
  const upstream = await fetch(`${url}/functions/v1/sim-command`, {
    method:'POST', headers:{ apikey:key, authorization, 'content-type':'application/json' }, body:JSON.stringify(command), cache:'no-store'
  });
  const text = await upstream.text();
  return new NextResponse(text, { status:upstream.status, headers:{ 'content-type':upstream.headers.get('content-type') ?? 'application/json', 'cache-control':'no-store' } });
}
