import { NextResponse } from 'next/server';
import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from '../../../../lib/public-config.ts';

function oauthClientId(authorization: string) {
  const token = authorization.slice('Bearer '.length).trim();
  const payload = token.split('.')[1];
  if (!payload) return null;
  try {
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return typeof claims?.client_id === 'string' && claims.client_id ? claims.client_id : null;
  } catch { return null; }
}

export async function POST(request: Request) {
  const authorization = request.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ')) return NextResponse.json({ accepted: false, error: 'Unauthorized' }, { status: 401 });
  if (!oauthClientId(authorization)) return NextResponse.json({ accepted: false, error: 'An OAuth app access token is required' }, { status: 403 });

  const raw = await request.json().catch(() => null);
  if (!raw || typeof raw !== 'object') return NextResponse.json({ accepted: false, error: 'Invalid command body' }, { status: 400 });
  const {
    user_id: _ignoredUserId,
    userId: _ignoredUserIdCamel,
    sourceSurface: _ignoredSource,
    ...body
  } = raw;
  const command = { ...body, sourceSurface: 'CHATGPT_MCP' };
  const upstream = await fetch(`${PUBLIC_SUPABASE_URL}/functions/v1/sim-command`, {
    method: 'POST',
    headers: { apikey: PUBLIC_SUPABASE_PUBLISHABLE_KEY, authorization, 'content-type': 'application/json' },
    body: JSON.stringify(command),
    cache: 'no-store'
  });
  const text = await upstream.text();
  return new NextResponse(text, {
    status: upstream.status,
    headers: { 'content-type': upstream.headers.get('content-type') ?? 'application/json', 'cache-control': 'no-store' }
  });
}
