import { NextResponse } from 'next/server';
import { applyAvatarStudio, readAvatarStudio } from '../../../../lib/server/avatar-route.ts';

export const dynamic = 'force-dynamic';

function oauthAuthorization(request: Request) {
  const authorization = request.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ')) return { authorization: null, clientId: null };
  const payload = authorization.slice('Bearer '.length).trim().split('.')[1];
  if (!payload) return { authorization, clientId: null };
  try {
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return { authorization, clientId: typeof claims?.client_id === 'string' && claims.client_id ? claims.client_id : null };
  } catch { return { authorization, clientId: null }; }
}

export async function GET(request: Request) {
  const auth = oauthAuthorization(request);
  if (!auth.authorization) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!auth.clientId) return NextResponse.json({ error: 'An OAuth app access token is required' }, { status: 403 });
  const result = await readAvatarStudio(auth.authorization);
  return NextResponse.json(result.payload, { status: result.status, headers: { 'cache-control': 'no-store' } });
}

export async function PATCH(request: Request) {
  const auth = oauthAuthorization(request);
  if (!auth.authorization) return NextResponse.json({ accepted: false, error: 'Unauthorized' }, { status: 401 });
  if (!auth.clientId) return NextResponse.json({ accepted: false, error: 'An OAuth app access token is required' }, { status: 403 });
  const body = await request.json().catch(() => null);
  const result = await applyAvatarStudio(auth.authorization, body);
  return NextResponse.json(result.payload, { status: result.status, headers: { 'cache-control': 'no-store' } });
}
