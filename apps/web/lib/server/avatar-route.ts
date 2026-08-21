import { AvatarProfileSchema, AvatarStudioSaveSchema, createDefaultOutfits, normaliseAvatarConfig } from '../avatar';
import type { AvatarOutfit, AvatarProfile } from '../avatar';
import type { AvatarStudioEnvelope } from '../account';
import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from '../public-config';

type RouteResult = { status: number; payload: Record<string, any> };

function authorizedHeaders(authorization: string, json = false) {
  return {
    apikey: PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    authorization,
    accept: 'application/json',
    ...(json ? { 'content-type': 'application/json' } : {})
  };
}

function firstRow(value: unknown): Record<string, any> | null {
  return Array.isArray(value) && value[0] && typeof value[0] === 'object' ? value[0] : null;
}

async function errorPayload(response: Response) {
  return response.json().catch(() => null) as Promise<Record<string, any> | null>;
}

function upstreamStatus(response: Response, payload: Record<string, any> | null) {
  const message = String(payload?.message ?? '');
  if (payload?.code === '40001' || /\bconflict\b|still in progress/i.test(message)) return 409;
  if (payload?.code === '23505' || /idempotency key/i.test(message)) return 409;
  if (payload?.code === '22023') return 400;
  if (payload?.code === 'P0002') return 404;
  if (response.status === 401 || response.status === 403) return response.status;
  return response.status >= 400 && response.status < 500 ? response.status : 502;
}

function safeUpstreamMessage(status: number, payload: Record<string, any> | null, fallback: string) {
  const message = typeof payload?.message === 'string' ? payload.message : '';
  if (status === 409) return message || 'Avatar revision conflict.';
  if (status === 400 && message) return message;
  if (status === 404) return message || fallback;
  if (status === 401 || status === 403) return 'Your session is not authorized for this account.';
  return fallback;
}

async function jsonOrNull(response: Response) {
  return response.json().catch(() => null);
}

export async function readAvatarStudio(authorization: string): Promise<RouteResult> {
  const headers = authorizedHeaders(authorization);
  const base = `${PUBLIC_SUPABASE_URL}/rest/v1`;
  const requests = [
    fetch(`${base}/profiles?select=honorific_title,given_name,middle_name,family_name,nickname,display_name,pronouns,description&limit=1`, { headers, cache: 'no-store' }),
    fetch(`${base}/avatars?select=source_kind,config_json,image_url,current_revision,active_outfit_key,updated_at,portrait_asset_id,full_body_asset_id&limit=1`, { headers, cache: 'no-store' }),
    fetch(`${base}/goals?select=id,title,status&status=neq.archived&order=position.asc&limit=5`, { headers, cache: 'no-store' }),
    fetch(`${base}/avatar_outfits?select=outfit_key,name,clothing_json,updated_in_revision&archived_at=is.null&order=created_at.asc`, { headers, cache: 'no-store' }),
    fetch(`${base}/avatar_revisions?select=id,revision,source_surface,state_version,created_at&order=revision.desc&limit=12`, { headers, cache: 'no-store' }),
    fetch(`${base}/avatar_assets?select=id,asset_kind,lifecycle_status,app_url,storage_path&lifecycle_status=eq.active&order=created_at.desc`, { headers, cache: 'no-store' }),
    fetch(`${base}/sim_current_state?select=state_version,state_json&limit=1`, { headers, cache: 'no-store' })
  ];

  const responses = await Promise.all(requests);
  const failed = responses.find((response) => !response.ok);
  if (failed) {
    const upstream = await errorPayload(failed);
    const status = upstreamStatus(failed, upstream);
    return { status, payload: { error: safeUpstreamMessage(status, upstream, 'The Avatar Studio could not be loaded.') } };
  }

  const [profiles, avatars, goals, outfits, revisions, assets, states] = await Promise.all(responses.map(jsonOrNull));
  const profileRow = firstRow(profiles);
  const avatarRow = firstRow(avatars);
  const stateRow = firstRow(states);
  if (!profileRow || !avatarRow || !stateRow) {
    return { status: 404, payload: { error: 'The canonical account, avatar, or Sim state was not found.' } };
  }

  const state = stateRow.state_json && typeof stateRow.state_json === 'object' ? stateRow.state_json : {};
  const stateProfile = state.profile && typeof state.profile === 'object' ? state.profile : {};
  const career = state.career && typeof state.career === 'object' ? state.career : {};
  const goalRows = Array.isArray(goals) ? goals : [];

  const profileCandidate: AvatarProfile = {
    title: String(profileRow.honorific_title ?? ''),
    givenName: String(profileRow.given_name ?? ''),
    middleName: String(profileRow.middle_name ?? ''),
    familyName: String(profileRow.family_name ?? ''),
    nickname: String(profileRow.nickname ?? ''),
    displayName: String(profileRow.display_name ?? stateProfile.name ?? 'Your Sim'),
    pronouns: String(profileRow.pronouns ?? ''),
    description: String(profileRow.description ?? ''),
    lifeStage: stateProfile.lifeStage ?? 'Young Adult',
    currentWorld: String(stateProfile.currentWorld ?? 'Willow Creek'),
    homeLabel: String(stateProfile.homeLabel ?? ''),
    careerTitle: String(career.displayTitle ?? ''),
    careerOrganisation: String(career.displayOrganisation ?? ''),
    goals: goalRows.map((goal: any) => ({ id: goal.id, title: goal.title, status: goal.status })).slice(0, 5)
  };
  const parsedProfile = AvatarProfileSchema.safeParse(profileCandidate);
  if (!parsedProfile.success) {
    return { status: 502, payload: { error: 'The saved Avatar Studio profile is invalid and was not returned.' } };
  }

  const savedOutfits: AvatarOutfit[] = (Array.isArray(outfits) ? outfits : []).map((outfit: any) => ({
    key: outfit.outfit_key,
    name: outfit.name,
    clothing: outfit.clothing_json
  }));
  const usableOutfits = savedOutfits.length ? savedOutfits : createDefaultOutfits();
  const activeOutfitKey = usableOutfits.some((outfit) => outfit.key === avatarRow.active_outfit_key)
    ? avatarRow.active_outfit_key
    : usableOutfits[0]!.key;

  const assetRows = Array.isArray(assets) ? assets : [];
  const fullBodyAsset = assetRows.find((asset: any) => asset.id === avatarRow.full_body_asset_id)
    ?? assetRows.find((asset: any) => asset.asset_kind === 'full_body');

  const envelope: AvatarStudioEnvelope = {
    stateVersion: Number(stateRow.state_version ?? 0),
    currentRevision: Number(avatarRow.current_revision ?? 0),
    updatedAt: avatarRow.updated_at ?? null,
    avatar: {
      sourceKind: String(avatarRow.source_kind ?? 'builder'),
      config: normaliseAvatarConfig(avatarRow.config_json),
      imageUrl: avatarRow.image_url ?? null,
      fullBodyImageUrl: fullBodyAsset?.app_url ?? null,
      currentRevision: Number(avatarRow.current_revision ?? 0),
      updatedAt: avatarRow.updated_at ?? null
    },
    profile: parsedProfile.data,
    outfits: usableOutfits,
    activeOutfitKey,
    revisions: (Array.isArray(revisions) ? revisions : []).map((revision: any) => ({
      id: revision.id,
      revision: Number(revision.revision),
      sourceSurface: revision.source_surface,
      stateVersion: Number(revision.state_version),
      createdAt: revision.created_at
    }))
  };

  return { status: 200, payload: envelope };
}

export async function applyAvatarStudio(authorization: string, body: unknown): Promise<RouteResult> {
  const parsed = AvatarStudioSaveSchema.safeParse(body);
  if (!parsed.success) {
    return {
      status: 400,
      payload: { accepted: false, error: parsed.error.issues[0]?.message ?? 'A valid Avatar Studio revision is required.' }
    };
  }

  const value = parsed.data;
  const response = await fetch(`${PUBLIC_SUPABASE_URL}/rest/v1/rpc/save_avatar_revision`, {
    method: 'POST',
    headers: authorizedHeaders(authorization, true),
    body: JSON.stringify({
      p_config: value.config,
      p_profile: value.profile,
      p_saved_outfits: value.savedOutfits,
      p_active_outfit_key: value.activeOutfitKey,
      p_expected_revision: value.expectedRevision,
      p_observed_state_version: value.observedStateVersion,
      p_idempotency_key: value.idempotencyKey,
      p_change_summary: value.changeSummary
    }),
    cache: 'no-store'
  });
  const payload = await jsonOrNull(response);
  if (!response.ok) {
    const upstream = payload && typeof payload === 'object' ? payload as Record<string, any> : null;
    const status = upstreamStatus(response, upstream);
    return {
      status,
      payload: { accepted: false, error: safeUpstreamMessage(status, upstream, 'The Avatar Studio revision could not be saved.') }
    };
  }
  if (!payload || typeof payload !== 'object') {
    return { status: 502, payload: { accepted: false, error: 'The Avatar Studio returned an invalid save receipt.' } };
  }
  return { status: 200, payload: payload as Record<string, any> };
}
