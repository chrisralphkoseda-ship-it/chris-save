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
