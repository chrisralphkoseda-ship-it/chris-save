import type { McpConfig } from '../src/config.ts';
import type { TokenVerifier, VerifiedMcpIdentity } from '../src/auth.ts';

export const TEST_CONFIG: McpConfig = {
  name: 'chris-save-mcp',
  version: '0.2.0-test',
  buildSha: 'test-sha',
  resource: 'https://mcp.test/mcp',
  webBaseUrl: 'https://web.test',
  authorizationServer: 'https://auth.test/auth/v1',
  jwksUrl: 'https://auth.test/auth/v1/.well-known/jwks.json',
  tokenAudience: 'authenticated',
  scopes: ['openid', 'email', 'profile'],
  allowedHosts: ['mcp.test'],
  allowedOrigins: ['https://web.test', 'https://chatgpt.com'],
  upstreamTimeoutMs: 5_000
};

export const TEST_IDENTITY: VerifiedMcpIdentity = {
  token: 'valid-token',
  clientId: 'client-123',
  scopes: ['openid', 'email', 'profile'],
  expiresAt: 4_000_000_000,
  resource: new URL(TEST_CONFIG.resource),
  subject: '11111111-1111-4111-8111-111111111111',
  claims: {
    sub: '11111111-1111-4111-8111-111111111111',
    client_id: 'client-123',
    role: 'authenticated'
  }
};

export const TEST_VERIFIER: TokenVerifier = {
  async verify(token) {
    if (token !== 'valid-token') throw new Error('bad token');
    return { ...TEST_IDENTITY, token };
  }
};

export function mcpRequest(body: Record<string, unknown>, token = 'valid-token') {
  return new Request(TEST_CONFIG.resource, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${token}`,
      accept: 'application/json, text/event-stream',
      'content-type': 'application/json',
      'mcp-protocol-version': '2025-06-18'
    },
    body: JSON.stringify(body)
  });
}

export function rpc(method: string, params: Record<string, unknown> = {}, id = 1) {
  return { jsonrpc: '2.0', id, method, params };
}
