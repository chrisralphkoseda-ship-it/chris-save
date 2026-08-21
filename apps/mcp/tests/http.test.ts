import assert from 'node:assert/strict';
import test from 'node:test';
import { handleChrisSaveMcpRequest } from '../src/http.ts';
import { TEST_CONFIG, TEST_VERIFIER, mcpRequest, rpc } from './fixtures.ts';

const dependencies = { config: TEST_CONFIG, verifier: TEST_VERIFIER };

test('health and protected-resource metadata are explicit and never cacheable', async () => {
  const health = await handleChrisSaveMcpRequest(new Request('https://mcp.test/health'), dependencies);
  assert.equal(health.status, 200);
  assert.match(health.headers.get('cache-control') ?? '', /no-store/);
  assert.equal(health.headers.get('x-content-type-options'), 'nosniff');
  assert.deepEqual(await health.json(), {
    ok: true,
    service: 'chris-save-mcp',
    auth: 'oauth-2.1',
    buildSha: 'test-sha'
  });

  for (const path of ['/.well-known/oauth-protected-resource', '/.well-known/oauth-protected-resource/mcp']) {
    const metadata = await handleChrisSaveMcpRequest(new Request(`https://mcp.test${path}`), dependencies);
    const body = await metadata.json();
    assert.equal(body.resource, TEST_CONFIG.resource);
    assert.deepEqual(body.authorization_servers, [TEST_CONFIG.authorizationServer]);
    assert.deepEqual(body.scopes_supported, ['openid', 'email', 'profile']);
  }
});

test('unauthenticated MCP requests receive a standards-shaped bearer challenge', async () => {
  const request = mcpRequest(rpc('initialize', {
    protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' }
  }));
  request.headers.delete('authorization');
  const response = await handleChrisSaveMcpRequest(request, dependencies);
  assert.equal(response.status, 401);
  assert.match(response.headers.get('www-authenticate') ?? '', /^Bearer /);
  assert.match(response.headers.get('www-authenticate') ?? '', /resource_metadata=/);
  assert.match(response.headers.get('cache-control') ?? '', /no-store/);
});

test('rejects unrecognized hosts and browser origins before parsing credentials', async () => {
  const host = await handleChrisSaveMcpRequest(new Request('https://attacker.test/mcp'), dependencies);
  assert.equal(host.status, 421);
  const origin = await handleChrisSaveMcpRequest(new Request('https://mcp.test/mcp', {
    method: 'POST', headers: { origin: 'https://attacker.test' }, body: '{}'
  }), dependencies);
  assert.equal(origin.status, 403);
});

test('performs an authenticated MCP initialization', async () => {
  const response = await handleChrisSaveMcpRequest(mcpRequest(rpc('initialize', {
    protocolVersion: '2025-06-18',
    capabilities: {},
    clientInfo: { name: 'test-client', version: '1.0.0' }
  })), dependencies);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('cache-control') ?? '', /no-store/);
  const payload = await response.json();
  assert.equal(payload.result.serverInfo.name, 'chris-save-mcp');
  assert.match(payload.result.instructions, /explicit user confirmation/i);
});

test('tool discovery advertises honest annotations and OAuth security for every tool', async () => {
  const response = await handleChrisSaveMcpRequest(mcpRequest(rpc('tools/list')), dependencies);
  assert.equal(response.status, 200);
  const payload = await response.json();
  const tools: Array<any> = payload.result.tools;
  const names = tools.map((tool) => tool.name);
  assert.deepEqual(names, [
    'get_my_saves', 'select_save', 'get_my_sim', 'get_history', 'get_tasks',
    'create_task', 'complete_task',
    'interpret_life_update', 'preview_life_update', 'apply_life_update', 'set_need', 'add_skill_progress',
    'update_profile', 'get_avatar_studio', 'save_avatar_revision'
  ]);
  for (const tool of tools) {
    assert.deepEqual(tool._meta.securitySchemes, [{ type: 'oauth2', scopes: ['openid', 'email', 'profile'] }]);
    assert.equal(tool.annotations.openWorldHint, false);
  }
  assert.equal(tools.find((tool) => tool.name === 'get_my_sim').annotations.readOnlyHint, true);
  assert.equal(tools.find((tool) => tool.name === 'set_need').annotations.readOnlyHint, false);
  assert.equal(tools.find((tool) => tool.name === 'set_need').annotations.idempotentHint, true);
});
