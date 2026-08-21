import { NextResponse } from 'next/server';
import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from '../../../lib/public-config.ts';

export const dynamic = 'force-dynamic';

function authorizedHeaders(authorization: string, json = false) {
  return {
    apikey: PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    authorization,
    accept: 'application/json',
    ...(json ? { 'content-type': 'application/json' } : {})
  };
}

function getAuthorization(request: Request) {
  const authorization = request.headers.get('authorization');
  return authorization?.startsWith('Bearer ') ? authorization : null;
}

async function readError(response: Response, fallback: string) {
  const payload = await response.json().catch(() => null);
  return payload?.message || payload?.error_description || payload?.error || fallback;
}

export async function GET(request: Request) {
  const authorization = getAuthorization(request);
  if (!authorization) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const headers = authorizedHeaders(authorization);
  const [profileResponse, avatarResponse, goalsResponse] = await Promise.all([
    fetch(`${PUBLIC_SUPABASE_URL}/rest/v1/profiles?select=user_id,honorific_title,given_name,middle_name,family_name,nickname,display_name,pronouns,timezone,description,onboarding_completed_at&limit=1`, { headers, cache: 'no-store' }),
    fetch(`${PUBLIC_SUPABASE_URL}/rest/v1/avatars?select=source_kind,config_json,image_url,current_revision,updated_at&limit=1`, { headers, cache: 'no-store' }),
    fetch(`${PUBLIC_SUPABASE_URL}/rest/v1/goals?select=id,title,position,status&order=position.asc`, { headers, cache: 'no-store' })
  ]);

  const failed = [profileResponse, avatarResponse, goalsResponse].find((response) => !response.ok);
  if (failed) {
    return NextResponse.json({ error: await readError(failed, 'Unable to read account') }, { status: failed.status });
  }

  const [profiles, avatars, goals] = await Promise.all([profileResponse.json(), avatarResponse.json(), goalsResponse.json()]);
  if (!Array.isArray(profiles) || !profiles[0]) return NextResponse.json({ error: 'Account profile not found' }, { status: 404 });
  const profile = profiles[0];
  const avatar = Array.isArray(avatars) ? avatars[0] : null;

  return NextResponse.json({
    profile: {
      userId: profile.user_id,
      title: profile.honorific_title ?? '',
      givenName: profile.given_name ?? '',
      middleName: profile.middle_name ?? '',
      familyName: profile.family_name ?? '',
      nickname: profile.nickname ?? '',
      displayName: profile.display_name,
      pronouns: profile.pronouns ?? null,
      timezone: profile.timezone,
      description: profile.description ?? null,
      onboardingCompletedAt: profile.onboarding_completed_at ?? null
    },
    avatar: avatar ? {
      sourceKind: avatar.source_kind,
      config: avatar.config_json ?? null,
      imageUrl: avatar.image_url ?? null,
      currentRevision: Number(avatar.current_revision ?? 0),
      updatedAt: avatar.updated_at ?? null
    } : null,
    goals: Array.isArray(goals) ? goals.map((goal: any) => ({
      id: goal.id,
      title: goal.title,
      position: goal.position,
      status: goal.status
    })) : [],
    onboardingComplete: Boolean(profile.onboarding_completed_at)
  }, { headers: { 'cache-control': 'no-store' } });
}

export async function POST(request: Request) {
  const authorization = getAuthorization(request);
  if (!authorization) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const payload = await request.json().catch(() => null);
  if (!payload || typeof payload !== 'object') return NextResponse.json({ error: 'A valid onboarding payload is required' }, { status: 400 });

  const response = await fetch(`${PUBLIC_SUPABASE_URL}/rest/v1/rpc/complete_account_onboarding`, {
    method: 'POST',
    headers: authorizedHeaders(authorization, true),
    body: JSON.stringify({ p_payload: payload }),
    cache: 'no-store'
  });
  if (!response.ok) return NextResponse.json({ error: await readError(response, 'Unable to complete onboarding') }, { status: response.status });
  return NextResponse.json(await response.json(), { headers: { 'cache-control': 'no-store' } });
}
