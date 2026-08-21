export type InterpretationResult = {
  proposedCommands: Array<{ type: string; payload: Record<string, unknown> }>;
  retainedEvidence: Array<Record<string, unknown>>;
  explanation: string;
};

type AuthIdentity = { sourceSurface: 'CHATGPT_MCP' | 'ANDROID_NATIVE' | 'WEB' };

export type InterpretEventDependencies = {
  authenticate(request: Request): Promise<AuthIdentity | null>;
  interpret(text: string, sourceSurface: string): Promise<InterpretationResult>;
  getCurrentVersion(authorization: string): Promise<number>;
  submit(authorization: string, command: Record<string, unknown>): Promise<Record<string, any>>;
  randomId(): string;
  now(): string;
};

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});

export function createInterpretEventHandler(deps: InterpretEventDependencies) {
  return async function handle(request: Request): Promise<Response> {
    if (request.method !== 'POST') return json({ accepted: false, error: 'Method not allowed' }, 405);
    const authorization = request.headers.get('authorization');
    if (!authorization?.startsWith('Bearer ')) return json({ accepted: false, error: 'Unauthorized' }, 401);
    const identity = await deps.authenticate(request);
    if (!identity) return json({ accepted: false, error: 'Unauthorized' }, 401);

    let body: any;
    try { body = await request.json(); } catch { return json({ accepted: false, error: 'Invalid JSON body' }, 400); }
    const text = typeof body?.text === 'string' ? body.text.trim() : '';
    if (!text) return json({ accepted: false, error: 'Text is required' }, 400);
    if (text.length > 4000) return json({ accepted: false, error: 'Life updates are limited to 4,000 characters' }, 413);
    const mode = body?.mode ?? 'preview';
    if (mode !== 'preview' && mode !== 'apply') return json({ accepted: false, error: 'Mode must be preview or apply' }, 400);
    if (mode === 'apply' && body?.confirmed !== true) {
      return json({ accepted: false, error: 'Explicit confirmation is required before applying a life update' }, 400);
    }

    let serverVersion: number;
    try {
      serverVersion = await deps.getCurrentVersion(authorization);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to authenticate the current save';
      return json({ accepted: false, error: message }, /unauthorized/i.test(message) ? 401 : 502);
    }
    if (Number.isInteger(body?.observedStateVersion) && body.observedStateVersion !== serverVersion) {
      return json({
        accepted: false,
        error: 'State version conflict',
        stateVersion: serverVersion,
        rejected: [{ explanation: `Observed state ${body.observedStateVersion}; current state ${serverVersion}.` }]
      }, 409);
    }

    const idempotencyKey = typeof body?.idempotencyKey === 'string' && body.idempotencyKey.trim()
      ? body.idempotencyKey.trim()
      : deps.randomId();
    if (idempotencyKey.length < 8 || idempotencyKey.length > 180) {
      return json({ accepted: false, error: 'A valid idempotency key is required' }, 400);
    }
    const occurredAt = typeof body?.occurredAt === 'string' && body.occurredAt.trim() ? body.occurredAt.trim() : deps.now();
    const interpretation = await deps.interpret(text, identity.sourceSurface);

    if (mode === 'preview') {
      return json({
        accepted: false,
        preview: true,
        requiresConfirmation: true,
        interpretation,
        idempotencyKey,
        occurredAt,
        stateVersion: serverVersion
      });
    }

    let currentVersion = serverVersion;
    const applied: Array<Record<string, unknown>> = [];
    const rejected: Array<Record<string, unknown>> = [];
    let finalState: Record<string, unknown> | null = null;
    for (const [index, draft] of interpretation.proposedCommands.entries()) {
      const command = {
        type: draft.type,
        idempotencyKey: `${idempotencyKey}:${index}:${draft.type}`,
        observedStateVersion: currentVersion,
        sourceSurface: identity.sourceSurface,
        occurredAt,
        payload: draft.payload
      };
      const result = await deps.submit(authorization, command);
      if (result?.accepted === true && Number.isInteger(result?.stateVersion)) {
        currentVersion = result.stateVersion;
        if (result?.state && typeof result.state === 'object') finalState = result.state;
        applied.push({ command, result });
        continue;
      }
      rejected.push({ command, result });
      if (result?.state && typeof result.state === 'object') finalState = result.state;
      if (Number.isInteger(result?.stateVersion)) currentVersion = result.stateVersion;
    }

    return json({
      accepted: rejected.length === 0,
      preview: false,
      interpretation,
      applied,
      rejected,
      eventIds: applied.flatMap((item: any) => Array.isArray(item.result?.eventIds) ? item.result.eventIds : []),
      stateVersion: currentVersion,
      state: finalState
    }, rejected.length === 0 ? 200 : 207);
  };
}
