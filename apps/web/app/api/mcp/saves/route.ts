import { NextResponse } from 'next/server';
import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from '../../../../lib/public-config.ts';

export const dynamic = 'force-dynamic';

function oauthAuthorization(request: Request) {
  const authorization = request.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ')) return null;
  const payload = authorization.slice('Bearer '.length).trim().split('.')[1];
  if (!payload) return null;
  try {
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return typeof claims?.client_id === 'string' && claims.client_id ? authorization : null;
  } catch {
    return null;
  }
}

function upstreamHeaders(authorization: string) {
  return { apikey: PUBLIC_SUPABASE_PUBLISHABLE_KEY, authorization, accept: 'application/json' };
}

async function ownedSaves(authorization: string) {
  const [savesResponse, stateResponse] = await Promise.all([
    fetch(`${PUBLIC_SUPABASE_URL}/rest/v1/sims?select=id,name,ruleset_version,created_at&order=created_at.asc`, {
      headers: upstreamHeaders(authorization), cache: 'no-store'
    }),
    fetch(`${PUBLIC_SUPABASE_URL}/rest/v1/sim_current_state?select=sim_id,state_version,updated_at`, {
      headers: upstreamHeaders(authorization), cache: 'no-store'
    })
  ]);
  if (!savesResponse.ok || !stateResponse.ok) return null;
  const saves = await savesResponse.json();
  const states = await stateResponse.json();
  if (!Array.isArray(saves) || !Array.isArray(states)) return null;
  const stateById = new Map(states.map((state) => [state.sim_id, state]));
  return saves.map((save) => {
    const state = stateById.get(save.id);
    return {
      id: save.id,
      name: save.name,
      rulesetVersion: save.ruleset_version,
      stateVersion: state?.state_version ?? null,
      updatedAt: state?.updated_at ?? null,
      active: true
    };
  });
}

export async function GET(request: Request) {
  const authorization = oauthAuthorization(request);
  if (!authorization) return NextResponse.json({ error: 'An OAuth app access token is required' }, { status: 401 });
  const saves = await ownedSaves(authorization);
  if (!saves) return NextResponse.json({ error: 'Unable to read owned saves' }, { status: 502 });
  return NextResponse.json({
    saves,
    activeSaveId: saves[0]?.id ?? null,
    selectionMode: 'legacy-single-save',
    supportsMultipleSaves: false
  }, { headers: { 'cache-control': 'no-store' } });
}

export async function POST(request: Request) {
  const authorization = oauthAuthorization(request);
  if (!authorization) return NextResponse.json({ error: 'An OAuth app access token is required' }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.saveId !== 'string') return NextResponse.json({ error: 'A valid saveId is required' }, { status: 400 });
  const saves = await ownedSaves(authorization);
  if (!saves) return NextResponse.json({ error: 'Unable to read owned saves' }, { status: 502 });
  const selected = saves.find((save) => save.id === body.saveId);
  if (!selected) return NextResponse.json({ error: 'Owned save not found' }, { status: 404 });
  return NextResponse.json({
    selectedSave: selected,
    activeSaveId: selected.id,
    selectionMode: 'legacy-single-save',
    supportsMultipleSaves: false
  }, { headers: { 'cache-control': 'no-store' } });
}
