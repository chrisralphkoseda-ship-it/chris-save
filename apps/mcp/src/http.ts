import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { createJwtTokenVerifier, readBearerToken, type TokenVerifier } from './auth.ts';
import { loadConfig, type McpConfig } from './config.ts';
import { createChrisSaveMcpServer } from './server.ts';

export type McpHttpDependencies = {
  config?: McpConfig;
  verifier?: TokenVerifier;
  fetcher?: typeof fetch;
};

function securityHeaders(headers: Headers, request: Request, config: McpConfig) {
  headers.set('cache-control', 'no-store, max-age=0');
  headers.set('pragma', 'no-cache');
  headers.set('x-content-type-options', 'nosniff');
  headers.set('referrer-policy', 'no-referrer');
  headers.set('permissions-policy', 'camera=(), microphone=(), geolocation=()');
  headers.set('content-security-policy', "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
  headers.set('cross-origin-resource-policy', 'same-site');
  headers.set('x-frame-options', 'DENY');
  const origin = request.headers.get('origin');
  if (origin && config.allowedOrigins.includes(origin)) {
    headers.set('access-control-allow-origin', origin);
    headers.set('vary', 'origin');
  }
  return headers;
}

function response(request: Request, config: McpConfig, body: unknown, status = 200, extraHeaders?: HeadersInit) {
  const headers = securityHeaders(new Headers(extraHeaders), request, config);
  headers.set('content-type', 'application/json; charset=utf-8');
  return new Response(JSON.stringify(body), { status, headers });
}

function protectedResourceMetadata(config: McpConfig) {
  return {
    resource: config.resource,
    authorization_servers: [config.authorizationServer],
    scopes_supported: config.scopes,
    bearer_methods_supported: ['header'],
    resource_name: 'Chris Save MCP',
    resource_documentation: `${config.webBaseUrl}/privacy`
  };
}

function challenge(config: McpConfig) {
  const metadata = `${new URL(config.resource).origin}/.well-known/oauth-protected-resource`;
  return `Bearer resource_metadata="${metadata}", scope="${config.scopes.join(' ')}"`;
}

function hostAllowed(request: Request, config: McpConfig) {
  const host = new URL(request.url).host;
  return config.allowedHosts.includes(host) || config.allowedHosts.includes(new URL(request.url).hostname);
}

function originAllowed(request: Request, config: McpConfig) {
  const origin = request.headers.get('origin');
  return !origin || config.allowedOrigins.includes(origin);
}

export async function handleChrisSaveMcpRequest(request: Request, dependencies: McpHttpDependencies = {}) {
  const config = dependencies.config ?? loadConfig();
  const url = new URL(request.url);

  if (!hostAllowed(request, config)) {
    return response(request, config, { error: 'Unrecognized host' }, 421);
  }
  if (!originAllowed(request, config)) {
    return response(request, config, { error: 'Origin is not allowed' }, 403);
  }
  if (request.method === 'OPTIONS') {
    const headers = securityHeaders(new Headers({
      'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
      'access-control-allow-headers': 'authorization, content-type, mcp-protocol-version, mcp-session-id, last-event-id',
      'access-control-max-age': '600'
    }), request, config);
    return new Response(null, { status: 204, headers });
  }

  if (url.pathname === '/health') {
    if (request.method !== 'GET') return response(request, config, { error: 'Method not allowed' }, 405);
    return response(request, config, {
      ok: true,
      service: config.name,
      auth: 'oauth-2.1',
      buildSha: config.buildSha
    });
  }

  if (url.pathname === '/.well-known/oauth-protected-resource' ||
      url.pathname === '/.well-known/oauth-protected-resource/mcp') {
    if (request.method !== 'GET') return response(request, config, { error: 'Method not allowed' }, 405);
    return response(request, config, protectedResourceMetadata(config));
  }

  if (url.pathname === '/') {
    return response(request, config, {
      service: config.name,
      mcp: config.resource,
      health: `${new URL(config.resource).origin}/health`,
      documentation: `${config.webBaseUrl}/privacy`,
      authentication: 'OAuth 2.1 with PKCE via Supabase Auth'
    });
  }

  if (url.pathname !== '/mcp') return response(request, config, { error: 'Not found' }, 404);
  if (!['GET', 'POST', 'DELETE'].includes(request.method)) {
    return response(request, config, { error: 'Method not allowed' }, 405, { allow: 'GET, POST, DELETE, OPTIONS' });
  }

  const token = readBearerToken(request);
  if (!token) {
    return response(request, config, {
      jsonrpc: '2.0', id: null, error: { code: -32001, message: 'OAuth access token required' }
    }, 401, { 'www-authenticate': challenge(config) });
  }

  const verifier = dependencies.verifier ?? createJwtTokenVerifier(config);
  let identity;
  try {
    identity = await verifier.verify(token);
  } catch {
    return response(request, config, {
      jsonrpc: '2.0', id: null, error: { code: -32001, message: 'OAuth access token is invalid or expired' }
    }, 401, { 'www-authenticate': `${challenge(config)}, error="invalid_token"` });
  }

  const server = createChrisSaveMcpServer({ config, accessToken: token, fetcher: dependencies.fetcher });
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true
  });
  try {
    await server.connect(transport);
    const transported = await transport.handleRequest(request, { authInfo: identity });
    const headers = securityHeaders(new Headers(transported.headers), request, config);
    return new Response(transported.body, { status: transported.status, statusText: transported.statusText, headers });
  } catch {
    return response(request, config, {
      jsonrpc: '2.0', id: null, error: { code: -32603, message: 'Internal MCP server error' }
    }, 500);
  } finally {
    await server.close().catch(() => undefined);
  }
}
