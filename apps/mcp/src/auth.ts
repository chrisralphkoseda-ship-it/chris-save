import {
  createRemoteJWKSet,
  jwtVerify,
  type JWTPayload,
  type JWTVerifyGetKey
} from 'jose';
import type { AuthInfo } from '@modelcontextprotocol/sdk/server/auth/types.js';
import type { McpConfig } from './config.ts';

export class McpAuthenticationError extends Error {
  constructor(message = 'The access token is invalid or expired') {
    super(message);
    this.name = 'McpAuthenticationError';
  }
}

export type VerifiedMcpIdentity = AuthInfo & {
  subject: string;
  claims: JWTPayload;
};

export type TokenVerifier = {
  verify(token: string): Promise<VerifiedMcpIdentity>;
};

export function readBearerToken(request: Request) {
  const authorization = request.headers.get('authorization');
  if (!authorization) return null;
  const match = authorization.match(/^Bearer\s+([^\s]+)$/i);
  return match?.[1] ?? null;
}

function tokenScopes(payload: JWTPayload, configuredScopes: string[]) {
  const raw = payload.scope ?? payload.scopes;
  if (typeof raw === 'string') return raw.split(/\s+/).filter(Boolean);
  if (Array.isArray(raw) && raw.every((value) => typeof value === 'string')) return raw;
  // Supabase returns the granted scope alongside the access token but does not
  // currently duplicate it inside the access-token JWT. The authorization
  // server remains the source of truth for these standard OIDC scopes.
  return [...configuredScopes];
}

export function createJwtTokenVerifier(config: McpConfig, keySet?: JWTVerifyGetKey): TokenVerifier {
  const keys = keySet ?? createRemoteJWKSet(new URL(config.jwksUrl), {
    cooldownDuration: 30_000,
    timeoutDuration: 5_000
  });

  return {
    async verify(token: string) {
      try {
        const { payload } = await jwtVerify(token, keys, {
          issuer: config.authorizationServer,
          audience: config.tokenAudience,
          algorithms: ['ES256', 'RS256', 'EdDSA'],
          clockTolerance: 5
        });
        const subject = typeof payload.sub === 'string' ? payload.sub : '';
        const clientId = typeof payload.client_id === 'string' ? payload.client_id : '';
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(subject)) {
          throw new McpAuthenticationError();
        }
        if (!clientId || clientId.length > 200 || payload.role !== 'authenticated') {
          throw new McpAuthenticationError();
        }
        return {
          token,
          clientId,
          scopes: tokenScopes(payload, config.scopes),
          expiresAt: payload.exp,
          resource: new URL(config.resource),
          subject,
          claims: payload,
          extra: { subject, issuer: payload.iss }
        };
      } catch (error) {
        if (error instanceof McpAuthenticationError) throw error;
        throw new McpAuthenticationError();
      }
    }
  };
}
