import { getBrowserAccessToken } from './auth';

export type LiveSimEnvelope = {
  stateVersion: number;
  state: Record<string, any>;
  updatedAt?: string | null;
};

export async function fetchLiveSim(fetcher: typeof fetch = fetch): Promise<LiveSimEnvelope | null> {
  const token = await getBrowserAccessToken();
  const response = await fetcher('/api/live-sim', {
    cache: 'no-store',
    credentials: 'include',
    headers: token ? { authorization: `Bearer ${token}` } : {}
  });
  if (response.status === 401 || response.status === 404) return null;
  if (!response.ok) throw new Error(`Live Sim request failed (${response.status})`);
  return response.json();
}
