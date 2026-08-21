import assert from 'node:assert/strict';
import test from 'node:test';
import { createSimCommandHandler } from '../../../supabase/functions/sim-command/handler-core.ts';
import { createInterpretEventHandler } from '../../../supabase/functions/interpret-event/handler-core.ts';

const baseState = { stateVersion: 4, profile: { name: 'Fixture' } };

test('canonical command handler replaces caller ownership and source provenance', async () => {
  let parsed: any;
  let committed: any;
  const handler = createSimCommandHandler({
    authenticate: async () => ({ userId: 'owner', sourceSurface: 'WEB' }),
    parseCommand: (input) => (parsed = input),
    loadOwnedSim: async () => ({ simId: 'owned-sim', state: baseState }),
    project: (_state, command: any) => ({
      accepted: true,
      events: [{ kind: 'need_set', sourceSurface: command.sourceSurface, occurredAt: '2026-08-20T00:00:00Z', rulesetVersion: 'test', payload: {} }],
      nextState: { ...baseState, stateVersion: 5 },
      rejectedReasons: []
    }),
    commit: async (input) => {
      committed = input;
      return { eventIds: ['event-1'], stateVersion: 5, state: { ...baseState, stateVersion: 5 } };
    },
    hashCommand: async () => 'hash'
  });
  const response = await handler(new Request('https://example.test', {
    method: 'POST',
    body: JSON.stringify({ type: 'set_need', idempotencyKey: 'command-123', observedStateVersion: 4, userId: 'victim', sourceSurface: 'CHATGPT_MCP', payload: {} })
  }));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(parsed.userId, undefined);
  assert.equal(parsed.sourceSurface, 'WEB');
  assert.equal(committed.userId, 'owner');
  assert.equal(committed.simId, 'owned-sim');
});

test('canonical command handler rejects stale state before projection or commit', async () => {
  let projected = false;
  const handler = createSimCommandHandler({
    authenticate: async () => ({ userId: 'owner', sourceSurface: 'WEB' }),
    parseCommand: (input) => input,
    loadOwnedSim: async () => ({ simId: 'owned-sim', state: baseState }),
    project: () => { projected = true; throw new Error('should not project'); },
    commit: async () => { throw new Error('should not commit'); },
    hashCommand: async () => 'hash'
  });
  const response = await handler(new Request('https://example.test', {
    method: 'POST', body: JSON.stringify({ idempotencyKey: 'command-123', observedStateVersion: 3 })
  }));
  assert.equal(response.status, 409);
  assert.equal(projected, false);
  assert.equal((await response.json()).stateVersion, 4);
});

test('life interpretation previews without writes and ignores caller source labels', async () => {
  let interpretedSource = '';
  let submissions = 0;
  const handler = createInterpretEventHandler({
    authenticate: async () => ({ sourceSurface: 'WEB' }),
    getCurrentVersion: async () => 4,
    interpret: async (_text, source) => {
      interpretedSource = source;
      return { proposedCommands: [{ type: 'record_event', payload: { eventType: 'STUDY_ACTIVITY' } }], retainedEvidence: [{ kind: 'STUDY_ACTIVITY' }], explanation: 'Grounded evidence.' };
    },
    submit: async () => { submissions += 1; return {}; },
    randomId: () => 'preview-key-123',
    now: () => '2026-08-20T00:00:00.000Z'
  });
  const response = await handler(new Request('https://example.test', {
    method: 'POST',
    headers: { authorization: 'Bearer token' },
    body: JSON.stringify({ text: 'Studied for an hour', sourceSurface: 'CHATGPT_MCP', mode: 'preview' })
  }));
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.preview, true);
  assert.equal(body.requiresConfirmation, true);
  assert.equal(interpretedSource, 'WEB');
  assert.equal(submissions, 0);
});

test('life interpretation requires confirmation, then returns an event receipt', async () => {
  let submissions = 0;
  const handler = createInterpretEventHandler({
    authenticate: async () => ({ sourceSurface: 'CHATGPT_MCP' }),
    getCurrentVersion: async () => 8,
    interpret: async () => ({ proposedCommands: [{ type: 'record_event', payload: { eventType: 'MEAL' } }], retainedEvidence: [], explanation: 'Meal evidence.' }),
    submit: async (_authorization, command) => {
      submissions += 1;
      assert.equal(command.sourceSurface, 'CHATGPT_MCP');
      return { accepted: true, eventIds: ['event-meal'], stateVersion: 9, state: { stateVersion: 9 } };
    },
    randomId: () => 'apply-key-123',
    now: () => '2026-08-20T00:00:00.000Z'
  });
  const unconfirmed = await handler(new Request('https://example.test', {
    method: 'POST', headers: { authorization: 'Bearer token' }, body: JSON.stringify({ text: 'Ate lunch', mode: 'apply' })
  }));
  assert.equal(unconfirmed.status, 400);
  assert.equal(submissions, 0);

  const confirmed = await handler(new Request('https://example.test', {
    method: 'POST', headers: { authorization: 'Bearer token' }, body: JSON.stringify({ text: 'Ate lunch', mode: 'apply', confirmed: true, idempotencyKey: 'apply-key-123', observedStateVersion: 8 })
  }));
  const body = await confirmed.json();
  assert.equal(confirmed.status, 200);
  assert.deepEqual(body.eventIds, ['event-meal']);
  assert.equal(body.stateVersion, 9);
  assert.equal(submissions, 1);
});
