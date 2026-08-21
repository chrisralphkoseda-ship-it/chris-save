import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const catalogue = await readFile(new URL('../supabase/functions/_shared/domain/catalogues.ts', import.meta.url), 'utf8');
const mcp = await readFile(new URL('../apps/mcp/src/server.ts', import.meta.url), 'utf8');

function quotedValues(source, pattern, label) {
  const match = source.match(pattern);
  assert.ok(match?.[1], `Could not find ${label}.`);
  return [...match[1].matchAll(/'([^']+)'/g)].map((value) => value[1]);
}

const pairs = [
  ['Needs', /CanonicalNeedKeySchema=z\.enum\(\[([^\]]+)\]\)/, /const NEEDS = \[([^\]]+)\] as const;/s],
  ['Skills', /CanonicalSkillSchema=z\.enum\(\[([^\]]+)\]\)/, /const SKILLS = \[([^\]]+)\] as const;/s],
  ['Emotions', /CanonicalEmotionSchema=z\.enum\(\[([^\]]+)\]\)/, /const EMOTIONS = \[([^\]]+)\] as const;/s],
  ['Traits', /CanonicalTraitSchema=z\.enum\(\[([^\]]+)\]\)/, /const TRAITS = \[([^\]]+)\] as const;/s]
];

for (const [label, domainPattern, mcpPattern] of pairs) {
  assert.deepEqual(
    quotedValues(mcp, mcpPattern, `MCP ${label}`),
    quotedValues(catalogue, domainPattern, `canonical ${label}`),
    `${label} drifted between the canonical domain and MCP tool schema.`
  );
}

for (const tool of ['get_my_saves', 'select_save', 'get_my_sim', 'get_history', 'get_tasks', 'create_task', 'complete_task', 'interpret_life_update', 'preview_life_update', 'apply_life_update']) {
  assert.match(mcp, new RegExp(`registerTool\\('${tool}'`), `Required MCP tool is missing: ${tool}`);
}
assert.doesNotMatch(mcp, /userId\s*:/, 'MCP tools must not accept a caller-controlled userId.');
assert.doesNotMatch(mcp, /sourceSurface\s*:/, 'MCP tools must not accept a caller-controlled sourceSurface.');

console.log('MCP domain mirror verified (catalogues and focused tools match).');
