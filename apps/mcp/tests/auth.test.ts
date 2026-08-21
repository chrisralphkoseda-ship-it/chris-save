import assert from 'node:assert/strict';
import test from 'node:test';
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose';
import { createJwtTokenVerifier, McpAuthenticationError, readBearerToken } from '../src/auth.ts';
import { TEST_CONFIG } from './fixtures.ts';

async function signedToken(overrides: Record<string, unknown> = {}) {
  const { publicKey, privateKey } = await generateKeyPair('ES256');
  const publicJwk = await exportJWK(publicKey);
  publicJwk.kid = 'test-key';
  const claims = {
    role: 'authenticated',
    client_id: 'oauth-client-id',
    ...overrides
  };
  const token = await new SignJWT(claims)
    .setProtectedHeader({ alg: 'ES256', kid: 'test-key' })
    .setIssuer(TEST_CONFIG.authorizationServer)
    .setAudience(TEST_CONFIG.tokenAudience)
    .setSubject('11111111-1111-4111-8111-111111111111')
    .setIssuedAt()
    .setExpirationTime('5m')
    .sign(privateKey);
  return { token, keySet: createLocalJWKSet({ keys: [publicJwk] }) };
}

test('reads only a syntactically valid bearer token', () => {
  assert.equal(readBearerToken(new Request('https://mcp.test/mcp')), null);
  assert.equal(readBearerToken(new Request('https://mcp.test/mcp', { headers: { authorization: 'Basic abc' } })), null);
  assert.equal(readBearerToken(new Request('https://mcp.test/mcp', { headers: { authorization: 'Bearer abc.def.ghi' } })), 'abc.def.ghi');
});

test('verifies signature, issuer, audience, expiry, subject, role, and OAuth client id', async () => {
  const { token, keySet } = await signedToken({ scope: 'openid email profile' });
  const identity = await createJwtTokenVerifier(TEST_CONFIG, keySet).verify(token);
  assert.equal(identity.subject, '11111111-1111-4111-8111-111111111111');
  assert.equal(identity.clientId, 'oauth-client-id');
  assert.deepEqual(identity.scopes, ['openid', 'email', 'profile']);
  assert.equal(identity.resource?.toString(), TEST_CONFIG.resource);
});

test('rejects a correctly signed token for the wrong audience', async () => {
  const { publicKey, privateKey } = await generateKeyPair('ES256');
  const publicJwk = await exportJWK(publicKey);
  publicJwk.kid = 'wrong-aud-key';
  const token = await new SignJWT({ role: 'authenticated', client_id: 'oauth-client-id' })
    .setProtectedHeader({ alg: 'ES256', kid: 'wrong-aud-key' })
    .setIssuer(TEST_CONFIG.authorizationServer)
    .setAudience('another-resource')
    .setSubject('11111111-1111-4111-8111-111111111111')
    .setIssuedAt()
    .setExpirationTime('5m')
    .sign(privateKey);
  const verifier = createJwtTokenVerifier(TEST_CONFIG, createLocalJWKSet({ keys: [publicJwk] }));
  await assert.rejects(() => verifier.verify(token), McpAuthenticationError);
});

test('rejects ordinary session tokens that have no OAuth client id', async () => {
  const { token, keySet } = await signedToken({ client_id: undefined });
  await assert.rejects(() => createJwtTokenVerifier(TEST_CONFIG, keySet).verify(token), McpAuthenticationError);
});
