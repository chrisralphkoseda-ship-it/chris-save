export type AuthIdentity = { userId: string; sourceSurface: 'WEB' | 'CHATGPT_MCP' | 'ANDROID_NATIVE' };

export type CommandProjection = {
  accepted: boolean;
  events: Array<{
    kind: string;
    sourceSurface: string;
    occurredAt: string;
    rulesetVersion: string;
    payload: Record<string, unknown>;
    supersedesEventId?: string | null;
  }>;
  nextState: Record<string, unknown>;
  rejectedReasons: string[];
};

export type HandlerDependencies = {
  authenticate(request: Request): Promise<AuthIdentity | null>;
  parseCommand(input: unknown): unknown;
  loadOwnedSim(userId: string): Promise<{ simId: string; state: Record<string, unknown> } | null>;
  project(state: Record<string, unknown>, command: unknown): CommandProjection;
  commit(input: {
    userId: string;
    simId: string;
    command: any;
    projection: CommandProjection;
    commandHash: string;
  }): Promise<{ eventIds: string[]; stateVersion: number; state: Record<string, unknown> }>;
  hashCommand(command: unknown): Promise<string>;
};

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});

export function createSimCommandHandler(deps: HandlerDependencies) {
  return async function handle(request: Request): Promise<Response> {
    if (request.method !== 'POST') return json({ accepted: false, error: 'Method not allowed' }, 405);
    const identity = await deps.authenticate(request);
    if (!identity) return json({ accepted: false, error: 'Unauthorized' }, 401);

    let input: unknown;
    try {
      input = await request.json();
    } catch {
      return json({ accepted: false, error: 'Invalid JSON body' }, 400);
    }
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return json({ accepted: false, error: 'Invalid command body' }, 400);
    }

    // Identity and provenance are server facts. A caller can neither impersonate
    // another owner nor label a browser command as MCP/Android traffic.
    const safeInput = { ...(input as Record<string, unknown>), sourceSurface: identity.sourceSurface };
    delete (safeInput as any).userId;
    delete (safeInput as any).user_id;

    let command: any;
    try {
      command = deps.parseCommand(safeInput);
    } catch (error) {
      return json({
        accepted: false,
        error: 'Invalid command',
        rejectedReasons: [error instanceof Error ? error.message : 'Command validation failed']
      }, 400);
    }

    const owned = await deps.loadOwnedSim(identity.userId);
    if (!owned) return json({ accepted: false, error: 'No Sim is configured for this account' }, 404);
    const currentVersion = Number(owned.state.stateVersion ?? 0);
    if (command.observedStateVersion !== undefined && command.observedStateVersion !== currentVersion) {
      return json({
        accepted: false,
        commandId: command.idempotencyKey,
        eventIds: [],
        stateVersion: currentVersion,
        state: owned.state,
        delta: null,
        explanation: 'The command was based on a stale or future Sim state. Refresh and retry against the current version.',
        rejectedReasons: [`State version conflict: observed ${command.observedStateVersion}, current ${currentVersion}`]
      }, 409);
    }

    const projection = deps.project(owned.state, command);
    if (!projection.accepted) {
      return json({
        accepted: false,
        commandId: command.idempotencyKey,
        eventIds: [],
        stateVersion: currentVersion,
        state: owned.state,
        delta: null,
        explanation: 'The canonical rules engine rejected this command.',
        rejectedReasons: projection.rejectedReasons
      }, 422);
    }

    const commandHash = await deps.hashCommand(command);
    try {
      const committed = await deps.commit({
        userId: identity.userId,
        simId: owned.simId,
        command,
        projection,
        commandHash
      });
      return json({
        accepted: true,
        commandId: command.idempotencyKey,
        eventIds: committed.eventIds,
        stateVersion: committed.stateVersion,
        state: committed.state,
        delta: projection.events.map((event) => ({ kind: event.kind, payload: event.payload })),
        explanation: `Applied ${command.type} through the canonical Sim rules engine.`,
        rejectedReasons: []
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Command commit failed';
      if (/state version conflict|idempotency key/i.test(message)) {
        return json({ accepted: false, error: message, rejectedReasons: [message] }, 409);
      }
      return json({ accepted: false, error: message }, 500);
    }
  };
}
