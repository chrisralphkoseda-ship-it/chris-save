import { getBrowserAccessToken } from './auth';
import type { AvatarConfig, AvatarOutfit, AvatarProfile, AvatarStudioSave } from './avatar';
import { DEFAULT_AVATAR, createDefaultOutfits } from './avatar';

export type AccountProfile = {
  userId: string;
  title: string;
  givenName: string;
  middleName: string;
  familyName: string;
  nickname: string;
  displayName: string;
  pronouns: string | null;
  timezone: string;
  description: string | null;
  onboardingCompletedAt: string | null;
};

export type AccountAvatar = {
  sourceKind: 'portrait' | 'generated' | 'config' | string;
  config: AvatarConfig | null;
  imageUrl: string | null;
  fullBodyImageUrl?: string | null;
  currentRevision: number;
  updatedAt: string | null;
};

export type AccountGoal = {
  id: string;
  title: string;
  position: number;
  status: 'active' | 'completed' | 'archived';
};

export type AccountEnvelope = {
  profile: AccountProfile;
  avatar: AccountAvatar | null;
  goals: AccountGoal[];
  onboardingComplete: boolean;
};

export type OnboardingPayload = {
  displayName: string;
  career: string;
  goals: string[];
  needs: Record<'bladder' | 'hunger' | 'energy' | 'fun' | 'social' | 'hygiene', number>;
  avatar: AvatarConfig;
  lifeStage: 'Infant' | 'Toddler' | 'Child' | 'Teen' | 'Young Adult' | 'Adult' | 'Elder';
  currentWorld: string;
  homeLabel: string;
  description: string;
  timezone: string;
};

export type AvatarRevisionSummary = {
  id: string;
  revision: number;
  sourceSurface: 'WEB' | 'ANDROID_NATIVE' | 'CHATGPT_MCP' | 'SYSTEM' | string;
  stateVersion: number;
  createdAt: string;
};

export type AvatarStudioEnvelope = {
  stateVersion: number;
  currentRevision: number;
  updatedAt: string | null;
  avatar: AccountAvatar;
  profile: AvatarProfile;
  outfits: AvatarOutfit[];
  activeOutfitKey: string;
  revisions: AvatarRevisionSummary[];
};

export type AvatarSaveResult = {
  accepted?: boolean;
  avatarRevision?: number;
  revisionId?: string;
  stateVersion?: number;
  eventIds?: string[];
  sourceSurface?: string;
  idempotentReplay?: boolean;
};

async function authenticatedJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getBrowserAccessToken();
  if (!token) throw new Error('Your sign-in has expired.');

  const headers = new Headers(init.headers);
  headers.set('authorization', `Bearer ${token}`);
  if (init.body !== undefined && !headers.has('content-type')) headers.set('content-type', 'application/json');

  const response = await fetch(path, {
    ...init,
    headers,
    cache: 'no-store',
    credentials: 'include'
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(payload?.error ?? payload?.message ?? `Request failed with status ${response.status}`);
  }
  return payload as T;
}

export async function fetchAccount(): Promise<AccountEnvelope | null> {
  const token = await getBrowserAccessToken();
  if (!token) return null;
  return authenticatedJson<AccountEnvelope>('/api/account');
}

export function completeOnboarding(payload: OnboardingPayload) {
  return authenticatedJson<{ accepted: boolean; stateVersion?: number }>('/api/account', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function fetchAvatarStudio() {
  return authenticatedJson<AvatarStudioEnvelope>('/api/avatar');
}

export function saveAvatarStudio(payload: AvatarStudioSave) {
  return authenticatedJson<AvatarSaveResult>('/api/avatar', {
    method: 'PATCH',
    body: JSON.stringify(payload)
  });
}

export const DEMO_ACCOUNT: AccountEnvelope = {
  profile: {
    userId: '00000000-0000-4000-8000-000000000000',
    title: '',
    givenName: 'Chris',
    middleName: '',
    familyName: '',
    nickname: 'Chris',
    displayName: 'Chris',
    pronouns: 'He / Him',
    timezone: 'Europe/London',
    description: 'A friendly mathematics teacher building an ambitious, adventurous life.',
    onboardingCompletedAt: '2026-08-07T00:00:00.000Z'
  },
  avatar: {
    sourceKind: 'portrait',
    config: DEFAULT_AVATAR,
    imageUrl: '/assets/chris-sim-portrait.jpg',
    fullBodyImageUrl: '/assets/chris-sim-full-body.webp',
    currentRevision: 7,
    updatedAt: '2026-08-14T13:34:00.000Z'
  },
  goals: [{
    id: 'demo-goal',
    title: 'Become an expert in educational economics',
    position: 0,
    status: 'active'
  }],
  onboardingComplete: true
};

export const DEMO_AVATAR_STUDIO: AvatarStudioEnvelope = {
  stateVersion: 12,
  currentRevision: 7,
  updatedAt: '2026-08-14T13:34:00.000Z',
  avatar: DEMO_ACCOUNT.avatar!,
  profile: {
    title: '',
    givenName: 'Chris',
    middleName: '',
    familyName: '',
    nickname: 'Chris',
    displayName: 'Chris',
    pronouns: 'He / Him',
    description: 'A focused and kind educator who loves maths, fitness, and helping others grow.',
    lifeStage: 'Young Adult',
    currentWorld: 'Willow Creek',
    homeLabel: 'Streamlet Single',
    careerTitle: 'Teacher of Mathematics',
    careerOrganisation: 'Rugby School Thailand',
    goals: [{ title: 'Become an expert in educational economics', status: 'active' }]
  },
  outfits: createDefaultOutfits(),
  activeOutfitKey: 'everyday-scholar',
  revisions: [{
    id: '20000000-0000-4000-8000-000000000007',
    revision: 7,
    sourceSurface: 'WEB',
    stateVersion: 12,
    createdAt: '2026-08-14T13:34:00.000Z'
  }]
};
