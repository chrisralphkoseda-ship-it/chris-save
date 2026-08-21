import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(new URL('..', import.meta.url).pathname.replace(/^\/(?:([A-Za-z]:))/, '$1'));
const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { cwd: root })
  .toString('utf8').split('\0').filter(Boolean);
const patterns = [
  ['OpenAI-style secret', /\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}\b/g],
  ['Supabase secret key', /\bsb_secret_[A-Za-z0-9_-]{20,}\b/g],
  ['GitHub personal token', /\bgh[opsu]_[A-Za-z0-9]{20,}\b/g],
  ['JWT-like credential', /\beyJ[A-Za-z0-9_-]{30,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g],
  ['private key', new RegExp(['-----BEGIN', '(?: RSA| EC| OPENSSH)? PRIVATE KEY-----'].join(''), 'g')],
  ['legacy static MCP token assignment', /SIM_LIVE_MCP_ACCESS_TOKEN\s*[=:]\s*['"][^'"]{12,}['"]/g],
  ['service-role assignment', /SUPABASE_SERVICE_ROLE_KEY\s*[=:]\s*['"][^'"]{12,}['"]/g]
];
const findings = [];

for (const relative of files) {
  const bytes = await readFile(path.join(root, relative));
  if (bytes.length > 5_000_000 || bytes.includes(0)) continue;
  const source = bytes.toString('utf8');
  for (const [label, pattern] of patterns) {
    pattern.lastIndex = 0;
    if (pattern.test(source)) findings.push(`${relative}: ${label}`);
  }
}

assert.deepEqual(findings, [], `Potential credentials found:\n${findings.join('\n')}`);
console.log(`Secret-pattern verification passed (${files.length} repository files inspected).`);
