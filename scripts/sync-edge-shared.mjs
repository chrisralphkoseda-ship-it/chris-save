import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const sharedRoot = path.join(root, 'supabase', 'functions', '_shared');

async function sourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => {
    const target = path.join(directory, entry.name);
    return entry.isDirectory() ? sourceFiles(target) : entry.name.endsWith('.ts') ? [target] : [];
  }));
  return nested.flat().sort();
}

const files = await sourceFiles(sharedRoot);
assert.ok(files.length >= 10, 'Expected the recovered Edge shared domain and rules files.');
for (const file of files) {
  const source = await readFile(file, 'utf8');
  assert.doesNotMatch(source, /\bDeno\.(env|serve)\b/, `${path.relative(root, file)} must stay runtime-neutral`);
  for (const match of source.matchAll(/from['"](\.\.?\/[^'"]+\.ts)['"]/g)) {
    const imported = path.resolve(path.dirname(file), match[1]);
    assert.ok(files.includes(imported), `${path.relative(root, file)} imports a missing shared source: ${match[1]}`);
  }
}

const domainEntry = await readFile(path.join(root, 'packages', 'domain', 'src', 'index.ts'), 'utf8');
const rulesEntry = await readFile(path.join(root, 'packages', 'sims-rules', 'src', 'index.ts'), 'utf8');
assert.match(domainEntry, /supabase\/functions\/_shared\/domain\/index\.ts/);
assert.match(rulesEntry, /supabase\/functions\/_shared\/sims-rules\/index\.ts/);

const commandFunction = await readFile(path.join(root, 'supabase', 'functions', 'sim-command', 'index.ts'), 'utf8');
const interpretationFunction = await readFile(path.join(root, 'supabase', 'functions', 'interpret-event', 'index.ts'), 'utf8');
assert.match(commandFunction, /\.\.\/_shared\/domain\/index\.ts/);
assert.match(commandFunction, /\.\.\/_shared\/sims-rules\/index\.ts/);
assert.match(interpretationFunction, /\.\.\/_shared\/interpretation\.ts/);

console.log(`Edge shared contract verified (${files.length} runtime-neutral files).`);
