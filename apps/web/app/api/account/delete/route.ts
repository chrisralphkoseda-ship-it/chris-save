import { NextResponse } from 'next/server';
import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from '../../../../lib/public-config.ts';

export async function POST(request: Request) {
  const authorization = request.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ')) return NextResponse.json({ deleted: false, error: 'Unauthorized' }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (body?.confirmation !== 'DELETE MY CHRIS SAVE') {
    return NextResponse.json({ deleted: false, error: 'Exact deletion confirmation is required' }, { status: 400 });
  }
  const upstream = await fetch(`${PUBLIC_SUPABASE_URL}/rest/v1/rpc/delete_own_account`, {
    method: 'POST',
    headers: {
      apikey: PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      authorization,
      'content-type': 'application/json'
    },
    body: JSON.stringify({ p_confirmation: body.confirmation }),
    cache: 'no-store'
  });
  const payload = await upstream.json().catch(() => null);
  if (!upstream.ok) {
    const message = upstream.status === 401 || upstream.status === 403
      ? 'Sign in again before deleting your account.'
      : payload?.message ?? 'Your account could not be deleted.';
    return NextResponse.json({ deleted: false, error: message }, { status: upstream.status });
  }
  return NextResponse.json(payload, { headers: { 'cache-control': 'no-store' } });
}
