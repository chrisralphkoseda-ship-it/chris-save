import { handleChrisSaveMcpRequest } from '../src/http.ts';

async function readNodeBody(request: any) {
  if (request.body !== undefined && request.body !== null) {
    if (typeof request.body === 'string' || request.body instanceof Uint8Array) return request.body;
    return JSON.stringify(request.body);
  }
  const chunks: Uint8Array[] = [];
  for await (const chunk of request) chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  return chunks.length ? Buffer.concat(chunks) : undefined;
}

export default async function handler(request: any, response: any) {
  const proto = request.headers['x-forwarded-proto'] ?? 'https';
  const host = request.headers['x-forwarded-host'] ?? request.headers.host;
  const headers = new Headers();
  for (const [name, value] of Object.entries(request.headers as Record<string, string | string[] | undefined>)) {
    if (Array.isArray(value)) value.forEach((item) => headers.append(name, item));
    else if (value !== undefined) headers.set(name, value);
  }
  const method = String(request.method ?? 'GET').toUpperCase();
  const body = method === 'GET' || method === 'HEAD' ? undefined : await readNodeBody(request);
  const webRequest = new Request(`${proto}://${host}${request.url}`, { method, headers, body });
  const webResponse = await handleChrisSaveMcpRequest(webRequest);

  response.statusCode = webResponse.status;
  for (const [name, value] of webResponse.headers) response.setHeader(name, value);
  response.end(Buffer.from(await webResponse.arrayBuffer()));
}
