import { NextResponse } from 'next/server';
import { applyAvatarStudio, readAvatarStudio } from '../../../lib/server/avatar-route.ts';

export const dynamic = 'force-dynamic';

function authorization(request: Request) {
  const value = request.headers.get('authorization');
  return value?.startsWith('Bearer ') ? value : null;
}

export async function GET(request: Request) {
  const token = authorization(request);
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const result = await readAvatarStudio(token);
  return NextResponse.json(result.payload, { status: result.status, headers: { 'cache-control': 'no-store' } });
}

export async function PATCH(request: Request) {
  const token = authorization(request);
  if (!token) return NextResponse.json({ accepted: false, error: 'Unauthorized' }, { status: 401 });
  const body = await request.json().catch(() => null);
  const result = await applyAvatarStudio(token, body);
  return NextResponse.json(result.payload, { status: result.status, headers: { 'cache-control': 'no-store' } });
}
