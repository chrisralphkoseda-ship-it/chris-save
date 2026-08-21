import { NextResponse } from 'next/server';
import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from '../../../../lib/public-config.ts';

export const dynamic = 'force-dynamic';

const tables = [
  'profiles', 'sims', 'sim_current_state', 'life_events', 'sim_state_snapshots',
  'relationships', 'user_preferences', 'private_planner_items', 'avatars',
  'avatar_revisions', 'avatar_outfits', 'avatar_assets', 'goals'
] as const;

function authorization(request: Request) {
  const value = request.headers.get('authorization');
  return value?.startsWith('Bearer ') ? value : null;
}

async function readOwnedTable(table: string, auth: string) {
  const rows: unknown[] = [];
  for (let offset = 0; ; offset += 1000) {
    const response = await fetch(`${PUBLIC_SUPABASE_URL}/rest/v1/${table}?select=*`, {
      headers: {
        apikey: PUBLIC_SUPABASE_PUBLISHABLE_KEY,
        authorization: auth,
        accept: 'application/json',
        range: `${offset}-${offset + 999}`
      },
      cache: 'no-store'
    });
    if (!response.ok) throw new Error(`Unable to export ${table}`);
    const page = await response.json();
    if (!Array.isArray(page)) throw new Error(`Invalid export response for ${table}`);
    rows.push(...page);
    if (page.length < 1000) return rows;
  }
}

export async function GET(request: Request) {
  const auth = authorization(request);
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const values = await Promise.all(tables.map(async (table) => [table, await readOwnedTable(table, auth)] as const));
    const payload = {
      format: 'chris-save-account-export',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      data: Object.fromEntries(values)
    };
    return new NextResponse(JSON.stringify(payload, null, 2), {
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'content-disposition': 'attachment; filename="chris-save-export.json"',
        'cache-control': 'no-store'
      }
    });
  } catch {
    return NextResponse.json({ error: 'Your export could not be completed.' }, { status: 502 });
  }
}
