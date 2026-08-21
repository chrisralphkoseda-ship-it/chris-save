import assert from 'node:assert/strict';
import test from 'node:test';
import { handleChrisSaveMcpRequest } from '../src/http.ts';
import { TEST_CONFIG, TEST_VERIFIER, mcpRequest, rpc } from './fixtures.ts';

test('rejects a write without literal confirmation before contacting the app', async () => {
  let calls = 0;
  const fetcher = (async () => {
    calls += 1;
    return Response.json({ accepted: true });
  }) as typeof fetch;
  const response = await handleChrisSaveMcpRequest(mcpRequest(rpc('tools/call', {
    name: 'set_need',
    arguments: {
      need: 'energy', value: 80, observedStateVersion: 4,
      idempotencyKey: 'need-energy-0001', confirmed: false
    }
  })), { config: TEST_CONFIG, verifier: TEST_VERIFIER, fetcher });
  const body = await response.json();
  assert.equal(body.result.isError, true);
  assert.equal(calls, 0);
});

test('sends a confirmed atomic write without caller-controlled owner or source fields', async () => {
  const calls: Array<{ url: string; init: RequestInit; body: any }> = [];
  const fetcher = (async (input: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(input), init: init ?? {}, body: JSON.parse(String(init?.body)) });
    return Response.json({
      accepted: true,
      commandId: 'need-energy-0001',
      eventIds: ['22222222-2222-4222-8222-222222222222'],
      stateVersion: 5
    });
  }) as typeof fetch;
  const response = await handleChrisSaveMcpRequest(mcpRequest(rpc('tools/call', {
    name: 'set_need',
    arguments: {
      need: 'energy', value: 80, observedStateVersion: 4,
      idempotencyKey: 'need-energy-0001', confirmed: true
    }
  })), { config: TEST_CONFIG, verifier: TEST_VERIFIER, fetcher });
  const body = await response.json();
  assert.equal(body.result.isError, undefined);
  assert.equal(body.result.structuredContent.result.stateVersion, 5);
  assert.equal(calls.length, 1);
  assert.equal(calls[0]?.url, 'https://web.test/api/mcp/commands');
  assert.equal(new Headers(calls[0]?.init.headers).get('authorization'), 'Bearer valid-token');
  assert.deepEqual(calls[0]?.body, {
    type: 'set_need',
    idempotencyKey: 'need-energy-0001',
    observedStateVersion: 4,
    payload: { need: 'energy', value: 80, confidence: 1 }
  });
  assert.equal((calls[0]?.body as Record<string, unknown>).userId, undefined);
  assert.equal((calls[0]?.body as Record<string, unknown>).sourceSurface, undefined);
});

test('previews a life update through the MCP-specific provenance route without writing', async () => {
  const calls: Array<{ url: string; body: any }> = [];
  const fetcher = (async (input: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(input), body: JSON.parse(String(init?.body)) });
    return Response.json({
      accepted: false,
      preview: true,
      requiresConfirmation: true,
      idempotencyKey: 'preview-life-0001',
      stateVersion: 8,
      interpretation: { proposedCommands: [], retainedEvidence: [], explanation: 'Evidence only.' }
    });
  }) as typeof fetch;
  const response = await handleChrisSaveMcpRequest(mcpRequest(rpc('tools/call', {
    name: 'interpret_life_update',
    arguments: { text: 'I walked to work.', observedStateVersion: 8, idempotencyKey: 'preview-life-0001' }
  })), { config: TEST_CONFIG, verifier: TEST_VERIFIER, fetcher });
  const body = await response.json();
  assert.equal(body.result.structuredContent.result.preview, true);
  assert.deepEqual(calls, [{
    url: 'https://web.test/api/mcp/interpret-event',
    body: {
      text: 'I walked to work.', observedStateVersion: 8,
      idempotencyKey: 'preview-life-0001', mode: 'preview'
    }
  }]);
});

test('maps a confirmed task into the strict idempotent planner contract', async () => {
  const calls: Array<{ url: string; body: any }> = [];
  const fetcher = (async (input: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(input), body: JSON.parse(String(init?.body)) });
    return Response.json({
      item: { id: '33333333-3333-4333-8333-333333333333', title: 'Pay council tax' },
      receipt: { operation: 'create', sourceSurface: 'CHATGPT_MCP' },
      idempotentReplay: false
    });
  }) as typeof fetch;
  const response = await handleChrisSaveMcpRequest(mcpRequest(rpc('tools/call', {
    name: 'create_task',
    arguments: {
      kind: 'bill', title: 'Pay council tax', notes: null,
      dueAt: '2026-09-01T09:00:00.000Z', allDay: false, recurrence: 'monthly',
      amountMinor: 12500, currency: 'GBP', idempotencyKey: 'planner-create-0001', confirmed: true
    }
  })), { config: TEST_CONFIG, verifier: TEST_VERIFIER, fetcher });
  const body = await response.json();
  assert.equal(body.result.structuredContent.result.receipt.sourceSurface, 'CHATGPT_MCP');
  assert.deepEqual(calls, [{
    url: 'https://web.test/api/planner',
    body: {
      kind: 'bill', title: 'Pay council tax', notes: null,
      due_at: '2026-09-01T09:00:00.000Z', all_day: false, recurrence: 'monthly',
      amount_minor: 12500, currency: 'GBP', idempotencyKey: 'planner-create-0001', requireReceipt: true
    }
  }]);
});

test('requires a receipt-backed planner completion path', async () => {
  const calls: Array<{ url: string; body: any }> = [];
  const fetcher = (async (input: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(input), body: JSON.parse(String(init?.body)) });
    return Response.json({
      item: { id: '33333333-3333-4333-8333-333333333333', status: 'completed' },
      receipt: { operation: 'complete', sourceSurface: 'CHATGPT_MCP' },
      idempotentReplay: false
    });
  }) as typeof fetch;
  const response = await handleChrisSaveMcpRequest(mcpRequest(rpc('tools/call', {
    name: 'complete_task',
    arguments: {
      taskId: '33333333-3333-4333-8333-333333333333',
      idempotencyKey: 'planner-complete-0001',
      confirmed: true
    }
  })), { config: TEST_CONFIG, verifier: TEST_VERIFIER, fetcher });
  const body = await response.json();
  assert.equal(body.result.structuredContent.result.receipt.operation, 'complete');
  assert.deepEqual(calls, [{
    url: 'https://web.test/api/planner/33333333-3333-4333-8333-333333333333',
    body: { action: 'complete', idempotencyKey: 'planner-complete-0001', requireReceipt: true }
  }]);
});

test('returns upstream stale-version details as an MCP tool error', async () => {
  const fetcher = (async () => Response.json({
    accepted: false,
    error: 'State version conflict',
    stateVersion: 10
  }, { status: 409 })) as typeof fetch;
  const response = await handleChrisSaveMcpRequest(mcpRequest(rpc('tools/call', {
    name: 'set_need',
    arguments: {
      need: 'energy', value: 20, observedStateVersion: 9,
      idempotencyKey: 'need-energy-stale', confirmed: true
    }
  })), { config: TEST_CONFIG, verifier: TEST_VERIFIER, fetcher });
  const body = await response.json();
  assert.equal(body.result.isError, true);
  assert.equal(body.result.structuredContent.status, 409);
  assert.equal(body.result.structuredContent.details.stateVersion, 10);
});
