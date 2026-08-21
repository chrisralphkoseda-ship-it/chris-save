import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const required = [
  'RECOVERY_MANIFEST.md', 'FEATURE_STATUS.md', 'SECURITY.md', 'PRIVACY.md', 'ASSET_RIGHTS.md', 'RUNBOOK.md',
  'apps/web/package.json', 'apps/web/next.config.ts', 'apps/web/app/manifest.ts', 'apps/web/public/sw.js',
  'apps/mcp/package.json', 'apps/mcp/src/http.ts', 'apps/mcp/verify-mcp.ts',
  'supabase/functions/sim-command/index.ts', 'supabase/functions/interpret-event/index.ts'
];

for (const relative of required) {
  assert.ok((await stat(path.join(root, relative))).isFile(), `Required workspace file is missing: ${relative}`);
}

for (const obsolete of ['apps/web/src', 'apps/apps', 'apps/api']) {
  await assert.rejects(() => stat(path.join(root, obsolete)), `Obsolete shadow source still exists: ${obsolete}`);
}

const packageFiles = [
  'package.json', 'apps/web/package.json', 'apps/mcp/package.json',
  'packages/domain/package.json', 'packages/sims-rules/package.json'
];
const names = new Set();
for (const relative of packageFiles) {
  const value = JSON.parse(await readFile(path.join(root, relative), 'utf8'));
  assert.ok(value.name && !names.has(value.name), `Package name is missing or duplicated: ${value.name}`);
  names.add(value.name);
}

const migrations = (await readdir(path.join(root, 'supabase', 'migrations'))).filter((file) => file.endsWith('.sql')).sort();
assert.ok(migrations.length >= 14, 'Expected the recovered migrations plus additive hardening.');
assert.equal(new Set(migrations.map((file) => file.slice(0, 14))).size, migrations.length, 'Migration timestamps must be unique.');

const lock = await readFile(path.join(root, 'pnpm-lock.yaml'), 'utf8');
assert.match(lock, /lockfileVersion:/);
assert.doesNotMatch(lock, /SIM_LIVE_MCP_ACCESS_TOKEN/);

console.log(`Workspace contract verified (${packageFiles.length - 1} packages, ${migrations.length} migrations).`);
