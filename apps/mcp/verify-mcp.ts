import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { handleChrisSaveMcpRequest } from './src/http.ts';
import type { TokenVerifier } from './src/auth.ts';
import type { McpConfig } from './src/config.ts';

const config: McpConfig = {
  name: 'chris-save-mcp', version: '0.2.0-verify', buildSha: 'verify',
  resource: 'https://mcp.verify/mcp', webBaseUrl: 'https://web.verify',
  authorizationServer: 'https://auth.verify/auth/v1',
  jwksUrl: 'https://auth.verify/auth/v1/.well-known/jwks.json',
  tokenAudience: 'authenticated', scopes: ['openid', 'email', 'profile'],
  allowedHosts: ['mcp.verify'], allowedOrigins: ['https://web.verify'], upstreamTimeoutMs: 5_000
};
const verifier: TokenVerifier = {
  async verify(token) {
    assert.equal(token, 'verification-token');
    return {
      token, clientId: 'verification-client', scopes: config.scopes,
      resource: new URL(config.resource), subject: '11111111-1111-4111-8111-111111111111',
      claims: { sub: '11111111-1111-4111-8111-111111111111', role: 'authenticated', client_id: 'verification-client' }
    };
  }
};

const sourceFiles = await Promise.all([
  readFile(new URL('./src/auth.ts', import.meta.url), 'utf8'),
  readFile(new URL('./src/http.ts', import.meta.url), 'utf8'),
  readFile(new URL('./src/server.ts', import.meta.url), 'utf8')
]);
assert.doesNotMatch(sourceFiles.join('\n'), /SIM_LIVE_MCP_ACCESS_TOKEN/);

const metadata = await handleChrisSaveMcpRequest(
  new Request('https://mcp.verify/.well-known/oauth-protected-resource'),
  { config, verifier }
);
assert.equal(metadata.status, 200);
assert.deepEqual((await metadata.json()).authorization_servers, [config.authorizationServer]);

const unauthenticated = await handleChrisSaveMcpRequest(new Request(config.resource, {
  method: 'POST', headers: { accept: 'application/json, text/event-stream', 'content-type': 'application/json' },
  body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} })
}), { config, verifier });
assert.equal(unauthenticated.status, 401);
assert.match(unauthenticated.headers.get('www-authenticate') ?? '', /resource_metadata=/);
assert.match(unauthenticated.headers.get('cache-control') ?? '', /no-store/);

const tools = await handleChrisSaveMcpRequest(new Request(config.resource, {
  method: 'POST',
  headers: {
    authorization: 'Bearer verification-token', accept: 'application/json, text/event-stream',
    'content-type': 'application/json', 'mcp-protocol-version': '2025-06-18'
  },
  body: JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} })
}), { config, verifier });
assert.equal(tools.status, 200);
const listed = (await tools.json()).result.tools;
assert.ok(listed.length >= 10);
assert.ok(listed.every((tool: any) => tool._meta?.securitySchemes?.[0]?.type === 'oauth2'));
assert.ok(listed.every((tool: any) => typeof tool.annotations?.readOnlyHint === 'boolean'));
assert.ok(listed.every((tool: any) => tool.annotations?.openWorldHint === false));

const liveUrl = process.env.MCP_VERIFY_URL?.trim();
if (liveUrl) {
  const base = new URL(liveUrl);
  const health = await fetch(new URL('/health', base), { cache: 'no-store' });
  assert.equal(health.status, 200);
  const liveUnauthenticated = await fetch(base, {
    method: 'POST', headers: { accept: 'application/json, text/event-stream', 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 3, method: 'initialize', params: {
      protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'verifier', version: '1' }
    } })
  });
  assert.equal(liveUnauthenticated.status, 401);
  assert.match(liveUnauthenticated.headers.get('cache-control') ?? '', /no-store/);
}

console.log(`MCP verification passed (${listed.length} OAuth-protected tools).`);
