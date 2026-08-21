const DEFAULT_PROJECT_REF = 'qibnsftdypposnjfqtpu';

function absoluteUrl(value: string | undefined, fallback: string) {
  const candidate = (value ?? fallback).trim();
  const parsed = new URL(candidate);
  if (parsed.protocol !== 'https:' && parsed.hostname !== 'localhost' && parsed.hostname !== '127.0.0.1') {
    throw new Error(`Expected an HTTPS URL, received ${parsed.origin}`);
  }
  parsed.hash = '';
  return parsed.toString().replace(/\/$/, '');
}

function commaSeparated(value: string | undefined) {
  return (value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export type McpConfig = {
  name: string;
  version: string;
  buildSha: string;
  resource: string;
  webBaseUrl: string;
  authorizationServer: string;
  jwksUrl: string;
  tokenAudience: string;
  scopes: string[];
  allowedHosts: string[];
  allowedOrigins: string[];
  upstreamTimeoutMs: number;
};

export function loadConfig(environment: NodeJS.ProcessEnv = process.env): McpConfig {
  const resource = absoluteUrl(environment.MCP_RESOURCE_URL, 'https://chris-save-mcp.vercel.app/mcp');
  const webBaseUrl = absoluteUrl(environment.CHRIS_SAVE_WEB_URL, 'https://chris-save.vercel.app');
  const authorizationServer = absoluteUrl(
    environment.SUPABASE_AUTH_ISSUER,
    `https://${DEFAULT_PROJECT_REF}.supabase.co/auth/v1`
  );
  const canonicalHost = new URL(resource).host;
  const vercelHost = environment.VERCEL_URL?.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const allowedHosts = new Set([
    canonicalHost,
    ...(vercelHost ? [vercelHost] : []),
    ...commaSeparated(environment.MCP_ALLOWED_HOSTS),
    ...(environment.NODE_ENV === 'production' ? [] : ['localhost', '127.0.0.1'])
  ]);
  const allowedOrigins = new Set([
    new URL(webBaseUrl).origin,
    'https://chatgpt.com',
    ...commaSeparated(environment.MCP_ALLOWED_ORIGINS)
  ]);
  const timeout = Number(environment.MCP_UPSTREAM_TIMEOUT_MS ?? 15_000);

  return {
    name: 'chris-save-mcp',
    version: '0.2.0',
    buildSha: environment.VERCEL_GIT_COMMIT_SHA ?? environment.GIT_SHA ?? 'development',
    resource,
    webBaseUrl,
    authorizationServer,
    jwksUrl: absoluteUrl(environment.SUPABASE_AUTH_JWKS_URL, `${authorizationServer}/.well-known/jwks.json`),
    // Supabase OAuth access tokens use `authenticated` by default. A custom
    // access-token hook can replace this with the MCP resource audience, at
    // which point MCP_TOKEN_AUDIENCE must be changed to match.
    tokenAudience: environment.MCP_TOKEN_AUDIENCE?.trim() || 'authenticated',
    scopes: ['openid', 'email', 'profile'],
    allowedHosts: [...allowedHosts],
    allowedOrigins: [...allowedOrigins],
    upstreamTimeoutMs: Number.isFinite(timeout) && timeout >= 1_000 && timeout <= 60_000 ? timeout : 15_000
  };
}
