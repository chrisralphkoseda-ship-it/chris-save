import { getBrowserAccessToken } from './auth';
import { DESIGN_PREVIEW_WRITE_MESSAGE, isDesignPreviewEnabled } from './design-preview';

export const WEB_CONTROL_COMMANDS = [
  'add_skill_progress',
  'add_moodlet',
  'remove_moodlet',
  'update_relationship',
  'update_career',
  'update_aspiration',
  'update_profile',
  'correct_state',
  'undo_event'
] as const;
export type WebControlCommand = typeof WEB_CONTROL_COMMANDS[number];

function assertWritesEnabled() {
  if (isDesignPreviewEnabled()) throw new Error(DESIGN_PREVIEW_WRITE_MESSAGE);
}

export function buildNeedCommand({
  need,
  value,
  observedStateVersion,
  idempotencyKey
}: {
  need: string;
  value: number;
  observedStateVersion: number;
  idempotencyKey: string;
}) {
  return {
    type: 'set_need',
    idempotencyKey,
    observedStateVersion,
    sourceSurface: 'WEB',
    payload: { need, value, confidence: 1 }
  };
}

export function buildWebControlCommand(type: WebControlCommand, payload: Record<string, unknown>, observedStateVersion: number) {
  return {
    type,
    idempotencyKey: `web-${type}-${crypto.randomUUID()}`,
    observedStateVersion,
    sourceSurface: 'WEB',
    occurredAt: new Date().toISOString(),
    payload
  };
}

export async function submitCommand(command: Record<string, unknown>, fetcher: typeof fetch = fetch) {
  assertWritesEnabled();
  const token = await getBrowserAccessToken();
  const response = await fetcher('/api/commands', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(command)
  });
  const body = await response.json();
  if (!response.ok) {
    throw Object.assign(new Error(body?.explanation ?? body?.error ?? 'Command rejected'), { status: response.status, body });
  }
  return body;
}

type QuickLogRequest = {
  text: string;
  idempotencyKey?: string;
  occurredAt?: string;
  observedStateVersion?: number;
  mode: 'preview' | 'apply';
  confirmed?: boolean;
};

async function submitQuickLogRequest(request: QuickLogRequest, fetcher: typeof fetch = fetch) {
  assertWritesEnabled();
  const token = fetcher === fetch ? await getBrowserAccessToken() : null;
  const response = await fetcher('/api/interpret-event', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify({
      text: request.text,
      idempotencyKey: request.idempotencyKey ?? `web-log-${crypto.randomUUID()}`,
      occurredAt: request.occurredAt ?? new Date().toISOString(),
      mode: request.mode,
      ...(request.confirmed ? { confirmed: true } : {}),
      ...(Number.isInteger(request.observedStateVersion) ? { observedStateVersion: request.observedStateVersion } : {})
    })
  });
  const body = await response.json();
  if (!response.ok) throw Object.assign(new Error(body?.explanation ?? body?.error ?? 'Log rejected'), { status: response.status, body });
  return body;
}

export function previewQuickLog(text: string, observedStateVersion: number, fetcher: typeof fetch = fetch) {
  return submitQuickLogRequest({ text, observedStateVersion, mode: 'preview' }, fetcher);
}

export function applyQuickLog(preview: { text: string; idempotencyKey: string; occurredAt: string; stateVersion: number }, fetcher: typeof fetch = fetch) {
  return submitQuickLogRequest({
    text: preview.text,
    idempotencyKey: preview.idempotencyKey,
    occurredAt: preview.occurredAt,
    observedStateVersion: preview.stateVersion,
    mode: 'apply',
    confirmed: true
  }, fetcher);
}
