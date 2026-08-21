import { NextResponse } from 'next/server';
import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from '../../../lib/public-config.ts';

export async function POST(request: Request) {
  const authorization = request.headers.get('authorization');
  const url = PUBLIC_SUPABASE_URL;
  const key = PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!authorization?.startsWith('Bearer ')) return NextResponse.json({ accepted:false, error:'Unauthorized' }, { status:401 });
  if (!url || !key) return NextResponse.json({ accepted:false, error:'Supabase is not configured' }, { status:503 });

  const raw = await request.json();
  const { user_id: _ignoredUserId, userId: _ignoredUserIdCamel, sourceSurface: _ignoredSource, ...body } = raw ?? {};
  if (typeof body.text !== 'string' || !body.text.trim()) return NextResponse.json({ accepted:false, error:'Text is required' }, { status:400 });

  const payload = {
    ...body,
    text: body.text.trim(),
    idempotencyKey: typeof body.idempotencyKey === 'string' && body.idempotencyKey.trim()
      ? body.idempotencyKey.trim()
      : `web-log-${crypto.randomUUID()}`,
    sourceSurface:'WEB'
  };
  const upstream = await fetch(`${url}/functions/v1/interpret-event`, {
    method:'POST',
    headers:{ apikey:key, authorization, 'content-type':'application/json' },
    body:JSON.stringify(payload),
    cache:'no-store'
  });
  const text = await upstream.text();
  return new NextResponse(text, {
    status:upstream.status,
    headers:{ 'content-type':upstream.headers.get('content-type') ?? 'application/json', 'cache-control':'no-store' }
  });
}
