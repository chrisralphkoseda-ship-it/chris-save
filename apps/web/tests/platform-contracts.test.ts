import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import config from '../next.config.ts';
import manifest from '../app/manifest.ts';

test('security headers cover every route and private APIs are no-store', async () => {
  const rules = await config.headers!();
  const global = rules.find((rule) => rule.source === '/:path*');
  const api = rules.find((rule) => rule.source === '/api/:path*');
  const names = new Set(global?.headers.map((header) => header.key));
  for (const required of ['Content-Security-Policy', 'Permissions-Policy', 'Referrer-Policy', 'X-Content-Type-Options', 'X-Frame-Options', 'Strict-Transport-Security']) {
    assert.equal(names.has(required), true, `${required} must be configured`);
  }
  const csp = global?.headers.find((header) => header.key === 'Content-Security-Policy')?.value ?? '';
  assert.match(csp, /frame-ancestors 'none'/);
  assert.match(csp, /object-src 'none'/);
  assert.match(global?.headers.find((header) => header.key === 'Permissions-Policy')?.value ?? '', /geolocation=\(\)/);
  assert.match(api?.headers.find((header) => header.key === 'Cache-Control')?.value ?? '', /no-store/);
});

test('manifest exposes installable any and maskable icons', () => {
  const value = manifest();
  assert.equal(value.display, 'standalone');
  assert.equal(value.start_url, '/dashboard?source=pwa');
  assert.equal(value.icons?.some((icon) => icon.sizes === '192x192'), true);
  assert.equal(value.icons?.some((icon) => String(icon.purpose).includes('maskable')), true);
});

test('service worker never caches API or authentication traffic', async () => {
  const worker = await readFile(new URL('../public/sw.js', import.meta.url), 'utf8');
  assert.match(worker, /url\.pathname\.startsWith\('\/api\/'\)/);
  assert.match(worker, /url\.pathname\.startsWith\('\/auth\/'\)/);
  assert.doesNotMatch(worker, /cache\.put\(request[\s\S]*mode === 'navigate'/);
  assert.match(worker, /fetch\(request\)\.catch\(\(\) => caches\.match\('\/offline'\)\)/);
});

test('password recovery explicitly exchanges its PKCE code', async () => {
  const reset = await readFile(new URL('../components/auth/PasswordReset.tsx', import.meta.url), 'utf8');
  assert.match(reset, /searchParams\.get\('code'\)/);
  assert.match(reset, /exchangeCodeForSession\(code\)/);
  assert.match(reset, /history\.replaceState/);
});

test('Google identity is gated by the live provider setting', async () => {
  const login = await readFile(new URL('../components/auth/LoginForm.tsx', import.meta.url), 'utf8');
  assert.match(login, /\/auth\/v1\/settings/);
  assert.match(login, /settings\?\.external\?\.google === true/);
  assert.match(login, /disabled=\{busy \|\| googleAvailable !== true\}/);
});

test('opt-in web haptics are support-gated and success-triggered', async () => {
  const haptics = await readFile(new URL('../lib/haptics.ts', import.meta.url), 'utf8');
  const preferences = await readFile(new URL('../components/settings/PreferenceRuntime.tsx', import.meta.url), 'utf8');
  const quickLog = await readFile(new URL('../components/commands/QuickLog.tsx', import.meta.url), 'utf8');
  assert.match(haptics, /dataset\.haptics !== 'true'/);
  assert.match(haptics, /typeof navigator\.vibrate !== 'function'/);
  assert.match(haptics, /visibilityState !== 'visible'/);
  assert.match(preferences, /dataset\.haptics = String\(preferences\.haptics_enabled\)/);
  assert.match(quickLog, /applyQuickLog\(preview\)[\s\S]*playSuccessHaptic\(\)/);
});

test('planner migration derives provenance and returns idempotent receipts', async () => {
  const migration = await readFile(new URL('../../../supabase/migrations/20260821090000_mcp_planner_and_rpc_hardening.sql', import.meta.url), 'utf8');
  const createRoute = await readFile(new URL('../app/api/planner/route.ts', import.meta.url), 'utf8');
  const updateRoute = await readFile(new URL('../app/api/planner/[id]/route.ts', import.meta.url), 'utf8');
  assert.match(migration, /auth\.jwt\(\)->>'client_id'/);
  assert.match(migration, /private\.planner_write_receipts/);
  assert.match(migration, /primary key \(user_id, idempotency_key\)/);
  assert.match(migration, /idempotentReplay/);
  assert.match(migration, /planner_completion_keys_item_idx/);
  assert.match(migration, /alter function public\.save_avatar_revision[\s\S]*security invoker/);
  assert.match(migration, /DELETE MY CHRIS SAVE/);
  assert.match(migration, /v_issued_at > v_now \+ 60[\s\S]*v_now - v_issued_at > 600/);
  assert.match(createRoute, /requireReceipt[\s\S]*Receipt-backed planner writes[\s\S]*status: 503/);
  assert.match(updateRoute, /requireReceipt[\s\S]*Receipt-backed planner writes[\s\S]*status: 503/);
});
