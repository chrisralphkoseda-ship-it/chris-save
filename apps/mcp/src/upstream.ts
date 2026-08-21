import type { McpConfig } from './config.ts';

const MAX_RESPONSE_BYTES = 1_000_000;

export class UpstreamError extends Error {
  readonly status: number;
  readonly details: unknown;

  constructor(message: string, status: number, details: unknown = null) {
    super(message);
    this.name = 'UpstreamError';
    this.status = status;
    this.details = details;
  }
}

export type ChrisSaveApi = {
  request(path: string, init?: RequestInit): Promise<Record<string, unknown>>;
};

export function createChrisSaveApi(
  config: McpConfig,
  accessToken: string,
  fetcher: typeof fetch = fetch
): ChrisSaveApi {
  const trustedOrigin = new URL(config.webBaseUrl).origin;

  return {
    async request(path: string, init: RequestInit = {}) {
      if (!path.startsWith('/') || path.startsWith('//')) throw new Error('Upstream paths must be root-relative');
      const target = new URL(path, `${config.webBaseUrl}/`);
      if (target.origin !== trustedOrigin) throw new Error('Refusing to send credentials to an untrusted origin');

      const headers = new Headers(init.headers);
      headers.set('authorization', `Bearer ${accessToken}`);
      headers.set('accept', 'application/json');
      if (init.body !== undefined) headers.set('content-type', 'application/json');

      let response: Response;
      try {
        response = await fetcher(target, {
          ...init,
          headers,
          cache: 'no-store',
          credentials: 'omit',
          redirect: 'error',
          signal: AbortSignal.timeout(config.upstreamTimeoutMs)
        });
      } catch (error) {
        throw new UpstreamError(
          error instanceof Error && error.name === 'TimeoutError'
            ? 'Chris Save did not respond before the request timed out'
            : 'Chris Save could not be reached',
          502
        );
      }

      const declaredLength = Number(response.headers.get('content-length') ?? 0);
      if (declaredLength > MAX_RESPONSE_BYTES) throw new UpstreamError('Chris Save returned an oversized response', 502);
      const text = await response.text();
      if (Buffer.byteLength(text, 'utf8') > MAX_RESPONSE_BYTES) {
        throw new UpstreamError('Chris Save returned an oversized response', 502);
      }
      let payload: unknown = null;
      try {
        payload = text ? JSON.parse(text) : {};
      } catch {
        throw new UpstreamError('Chris Save returned an invalid response', 502);
      }
      if (!response.ok) {
        const record = payload && typeof payload === 'object' ? payload as Record<string, unknown> : {};
        const message = typeof record.error === 'string'
          ? record.error
          : typeof record.explanation === 'string'
            ? record.explanation
            : `Chris Save rejected the request (${response.status})`;
        throw new UpstreamError(message, response.status, payload);
      }
      if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
        throw new UpstreamError('Chris Save returned an unexpected response shape', 502);
      }
      return payload as Record<string, unknown>;
    }
  };
}
