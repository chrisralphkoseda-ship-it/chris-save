import type { SupabaseClient } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from './public-config';

let browserClientPromise: Promise<SupabaseClient> | null = null;

export async function getBrowserSupabaseClient() {
  if (typeof window === 'undefined') return null;
  if (!browserClientPromise) {
    browserClientPromise = import('@supabase/supabase-js').then(({ createClient }) => createClient(
      PUBLIC_SUPABASE_URL,
      PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
          flowType: 'pkce'
        }
      }
    ));
  }
  return browserClientPromise;
}

export async function getBrowserAccessToken() {
  const client = await getBrowserSupabaseClient();
  if (!client) return null;
  const { data } = await client.auth.getSession();
  return data.session?.access_token ?? null;
}

export function safeAuthDestination(destination: string | null | undefined, fallback = '/dashboard') {
  if (!destination?.startsWith('/') || destination.startsWith('//')) return fallback;
  if (destination.startsWith('/login') || destination.startsWith('/auth/callback')) return fallback;
  return destination;
}
