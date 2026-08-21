import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { McpConfig } from './config.ts';
import { createChrisSaveApi, UpstreamError, type ChrisSaveApi } from './upstream.ts';

const NEEDS = ['bladder', 'hunger', 'energy', 'fun', 'social', 'hygiene'] as const;
const SKILLS = ['Logic', 'Research & Debate', 'Programming', 'Fitness', 'Writing', 'Charisma', 'Cooking', 'Guitar', 'Handiness'] as const;
const LIFE_STAGES = ['Infant', 'Toddler', 'Child', 'Teen', 'Young Adult', 'Adult', 'Elder'] as const;
const EMOTIONS = ['Fine', 'Happy', 'Inspired', 'Focused', 'Confident', 'Energized', 'Playful', 'Flirty', 'Sad', 'Angry', 'Tense', 'Uncomfortable', 'Embarrassed', 'Bored', 'Dazed', 'Scared'] as const;
const TRAITS = ['Genius', 'Ambitious', 'Adventurous'] as const;

const readAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false
} as const;

const writeAnnotations = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false
} as const;

const isoDateTime = z.string().datetime({ offset: true });
const idempotencyKey = z.string().trim().min(8).max(180)
  .describe('A stable key. Reuse exactly the same key when retrying the same intended write.');
const confirmation = z.literal(true)
  .describe('Must be true only after the user explicitly confirms this write.');

function oauthMeta(config: McpConfig, invoking: string, invoked: string) {
  return {
    securitySchemes: [{ type: 'oauth2', scopes: config.scopes }],
    'openai/toolInvocation/invoking': invoking,
    'openai/toolInvocation/invoked': invoked
  };
}

function toolSuccess(summary: string, result: Record<string, unknown>) {
  const structuredContent = { result };
  return {
    content: [{ type: 'text' as const, text: `${summary}\n${JSON.stringify(result, null, 2)}` }],
    structuredContent
  };
}

function toolFailure(error: unknown) {
  const upstream = error instanceof UpstreamError ? error : null;
  const message = error instanceof Error ? error.message : 'The Chris Save operation failed';
  const structuredContent = {
    error: message,
    status: upstream?.status ?? 500,
    ...(upstream?.details && typeof upstream.details === 'object' ? { details: upstream.details } : {})
  };
  return {
    isError: true,
    content: [{ type: 'text' as const, text: message }],
    structuredContent
  };
}

async function run(summary: string, operation: () => Promise<Record<string, unknown>>) {
  try {
    return toolSuccess(summary, await operation());
  } catch (error) {
    return toolFailure(error);
  }
}

function jsonBody(value: unknown) {
  return JSON.stringify(value);
}

export function createChrisSaveMcpServer({
  config,
  accessToken,
  fetcher = fetch,
  api = createChrisSaveApi(config, accessToken, fetcher)
}: {
  config: McpConfig;
  accessToken: string;
  fetcher?: typeof fetch;
  api?: ChrisSaveApi;
}) {
  const server = new McpServer({ name: config.name, version: config.version }, {
    instructions: [
      'Chris Save exposes one authenticated owner\'s canonical, legacy single-save Sim.',
      'Read current state before proposing a write. Preview natural-language updates before applying them.',
      'Never infer numeric Needs, Skill progress, money, health, location, or relationship values.',
      'Every write requires explicit user confirmation, a current observedStateVersion, and a stable idempotency key.',
      'Do not claim passive ChatGPT monitoring, unsolicited messaging, multi-save switching, or capabilities absent from the listed tools.'
    ].join(' ')
  });

  server.registerTool('get_my_saves', {
    title: 'Get my Chris Save saves',
    description: 'List saves owned by the authenticated Chris Save account. The current schema supports exactly one legacy save and says so explicitly.',
    annotations: readAnnotations,
    _meta: oauthMeta(config, 'Reading your save list…', 'Save list loaded')
  }, async () => run('Owned saves loaded.', () => api.request('/api/mcp/saves')));

  server.registerTool('select_save', {
    title: 'Select an owned save',
    description: 'Validate that a save belongs to the authenticated account and make it the active legacy save. Because the current data model supports one save, this never switches to an unowned or alternate save.',
    inputSchema: {
      saveId: z.string().uuid().describe('Save id returned by get_my_saves.')
    },
    annotations: readAnnotations,
    _meta: oauthMeta(config, 'Validating your save…', 'Save selected')
  }, async ({ saveId }) => run('Owned save selected.', () => api.request('/api/mcp/saves', {
    method: 'POST',
    body: jsonBody({ saveId })
  })));

  server.registerTool('get_my_sim', {
    title: 'Get my live Sim',
    description: 'Read the authenticated owner\'s current canonical Sim state and stateVersion. Use this before any write.',
    annotations: readAnnotations,
    _meta: oauthMeta(config, 'Reading your Sim…', 'Sim loaded')
  }, async () => run('Current Sim loaded.', () => api.request('/api/live-sim')));

  server.registerTool('get_history', {
    title: 'Get Sim history',
    description: 'Read canonical event history for the authenticated owner, newest first. Use nextCursor for pagination.',
    inputSchema: {
      limit: z.number().int().min(1).max(100).default(50),
      cursor: isoDateTime.optional().describe('Exclusive recorded-at cursor returned by an earlier call.')
    },
    annotations: readAnnotations,
    _meta: oauthMeta(config, 'Reading Sim history…', 'History loaded')
  }, async ({ limit, cursor }) => {
    const query = new URLSearchParams({ limit: String(limit) });
    if (cursor) query.set('cursor', cursor);
    return run('Sim history loaded.', () => api.request(`/api/history?${query}`));
  });

  server.registerTool('get_tasks', {
    title: 'Get private tasks',
    description: 'Read the authenticated owner\'s private planner items. Receipt-backed write tools fail closed until their provenance and idempotency migration is available.',
    annotations: readAnnotations,
    _meta: oauthMeta(config, 'Reading private tasks…', 'Tasks loaded')
  }, async () => run('Private planner loaded.', () => api.request('/api/planner')));

  const taskInput = z.object({
    kind: z.enum(['task', 'routine', 'bill']),
    title: z.string().trim().min(1).max(120),
    notes: z.string().max(1000).nullable().default(null),
    dueAt: isoDateTime.nullable().default(null),
    allDay: z.boolean().default(false),
    recurrence: z.enum(['none', 'daily', 'weekly', 'monthly']).default('none'),
    amountMinor: z.number().int().nonnegative().nullable().default(null)
      .describe('Exact amount in minor currency units, such as pence. Never infer it.'),
    currency: z.string().regex(/^[A-Z]{3}$/).nullable().default(null),
    idempotencyKey,
    confirmed: confirmation
  }).strict().superRefine((value, context) => {
    if (value.recurrence !== 'none' && !value.dueAt) {
      context.addIssue({ code: 'custom', path: ['dueAt'], message: 'Repeating items require a due date.' });
    }
    if (value.kind === 'routine' && (!value.dueAt || value.recurrence === 'none')) {
      context.addIssue({ code: 'custom', path: ['recurrence'], message: 'Routines require a due date and recurrence.' });
    }
    if (value.kind === 'bill' && !value.dueAt) {
      context.addIssue({ code: 'custom', path: ['dueAt'], message: 'Bills require a due date.' });
    }
    if ((value.amountMinor === null) !== (value.currency === null)) {
      context.addIssue({ code: 'custom', path: ['amountMinor'], message: 'Amount and currency must be supplied together.' });
    }
  });

  server.registerTool('create_task', {
    title: 'Create a private task',
    description: 'Create an authenticated private task, routine, or bill after the user confirms every field. Money is supplied as exact minor units. Returns an idempotent write receipt with server-derived provenance.',
    inputSchema: taskInput,
    annotations: writeAnnotations,
    _meta: oauthMeta(config, 'Creating confirmed task…', 'Task created')
  }, async ({ confirmed: _confirmed, dueAt, amountMinor, ...input }) => run('Confirmed planner creation processed.', () => api.request('/api/planner', {
    method: 'POST',
    body: jsonBody({
      kind: input.kind,
      title: input.title,
      notes: input.notes,
      due_at: dueAt,
      all_day: input.allDay,
      recurrence: input.recurrence,
      amount_minor: amountMinor,
      currency: input.currency,
      idempotencyKey: input.idempotencyKey,
      requireReceipt: true
    })
  })));

  server.registerTool('complete_task', {
    title: 'Complete a private task',
    description: 'Complete one owned private planner item after explicit user confirmation. Completion is idempotent; repeating items advance according to the owner timezone and return a receipt.',
    inputSchema: {
      taskId: z.string().uuid().describe('Planner item id returned by get_tasks or create_task.'),
      idempotencyKey,
      confirmed: confirmation
    },
    annotations: writeAnnotations,
    _meta: oauthMeta(config, 'Completing confirmed task…', 'Task completion recorded')
  }, async ({ taskId, idempotencyKey: key }) => run('Confirmed task completion processed.', () => api.request(`/api/planner/${encodeURIComponent(taskId)}`, {
    method: 'PATCH',
    body: jsonBody({ action: 'complete', idempotencyKey: key, requireReceipt: true })
  })));

  const lifeUpdatePreviewInput = {
    text: z.string().trim().min(1).max(4000),
    observedStateVersion: z.number().int().nonnegative(),
    idempotencyKey: idempotencyKey.optional(),
    occurredAt: isoDateTime.optional()
  };
  const interpretLifeUpdate = async (input: z.infer<z.ZodObject<typeof lifeUpdatePreviewInput>>) => run(
    'Life update preview ready; no write was made.',
    () => api.request('/api/mcp/interpret-event', { method: 'POST', body: jsonBody({ ...input, mode: 'preview' }) })
  );

  server.registerTool('interpret_life_update', {
    title: 'Interpret a life update',
    description: 'Interpret a user-authored life update without writing. Returns retained evidence, only explicitly grounded canonical proposals, a stable idempotencyKey, occurredAt, and stateVersion for later confirmation.',
    inputSchema: lifeUpdatePreviewInput,
    annotations: readAnnotations,
    _meta: oauthMeta(config, 'Previewing life update…', 'Preview ready')
  }, interpretLifeUpdate);

  server.registerTool('preview_life_update', {
    title: 'Preview a life update (compatibility alias)',
    description: 'Compatibility alias for interpret_life_update. Preview a user-authored life update without writing; prefer interpret_life_update for new calls.',
    inputSchema: lifeUpdatePreviewInput,
    annotations: readAnnotations,
    _meta: oauthMeta(config, 'Previewing life update…', 'Preview ready')
  }, interpretLifeUpdate);

  server.registerTool('apply_life_update', {
    title: 'Apply a confirmed life update',
    description: 'Apply the exact life update after preview and explicit confirmation. Reuse the preview text, idempotencyKey, occurredAt, and stateVersion unchanged. Returns canonical event receipts.',
    inputSchema: {
      text: z.string().trim().min(1).max(4000),
      observedStateVersion: z.number().int().nonnegative(),
      idempotencyKey,
      occurredAt: isoDateTime,
      confirmed: confirmation
    },
    annotations: writeAnnotations,
    _meta: oauthMeta(config, 'Applying confirmed update…', 'Update applied')
  }, async (input) => run('Confirmed life update processed.', () => api.request('/api/mcp/interpret-event', {
    method: 'POST',
    body: jsonBody({ ...input, mode: 'apply' })
  })));

  server.registerTool('set_need', {
    title: 'Set a Sim Need',
    description: 'Set one canonical Need to an explicitly supplied value from 0 to 100. Never estimate the value. Requires confirmation, concurrency control, and an idempotency key.',
    inputSchema: {
      need: z.enum(NEEDS),
      value: z.number().min(0).max(100),
      observedStateVersion: z.number().int().nonnegative(),
      idempotencyKey,
      occurredAt: isoDateTime.optional(),
      confirmed: confirmation
    },
    annotations: writeAnnotations,
    _meta: oauthMeta(config, 'Setting confirmed Need…', 'Need updated')
  }, async ({ need, value, observedStateVersion, idempotencyKey: key, occurredAt }) => run('Confirmed Need update processed.', () => api.request('/api/mcp/commands', {
    method: 'POST',
    body: jsonBody({
      type: 'set_need', idempotencyKey: key, observedStateVersion, occurredAt,
      payload: { need, value, confidence: 1 }
    })
  })));

  server.registerTool('add_skill_progress', {
    title: 'Add explicit Skill progress',
    description: 'Add an explicitly supplied percentage of canonical Skill progress. Never infer progress from an activity. Requires confirmation, concurrency control, and an idempotency key.',
    inputSchema: {
      skill: z.enum(SKILLS),
      progressPercentage: z.number().positive().max(1000),
      observedStateVersion: z.number().int().nonnegative(),
      idempotencyKey,
      occurredAt: isoDateTime.optional(),
      confirmed: confirmation
    },
    annotations: writeAnnotations,
    _meta: oauthMeta(config, 'Adding confirmed Skill progress…', 'Skill progress added')
  }, async ({ skill, progressPercentage, observedStateVersion, idempotencyKey: key, occurredAt }) => run('Confirmed Skill progress processed.', () => api.request('/api/mcp/commands', {
    method: 'POST',
    body: jsonBody({
      type: 'add_skill_progress', idempotencyKey: key, observedStateVersion, occurredAt,
      payload: { skill, progressPercentage }
    })
  })));

  const profileChanges = z.object({
    name: z.string().trim().min(1).max(120).optional(),
    lifeStage: z.enum(LIFE_STAGES).optional(),
    currentWorld: z.string().trim().min(1).max(120).optional(),
    homeLabel: z.string().trim().min(1).max(160).nullable().optional(),
    traits: z.array(z.enum(TRAITS)).max(3).optional(),
    householdFunds: z.number().int().nonnegative().optional(),
    dominantEmotion: z.enum(EMOTIONS).optional()
  }).strict().refine((value) => Object.keys(value).length > 0, 'At least one profile change is required.');

  server.registerTool('update_profile', {
    title: 'Update canonical Sim profile',
    description: 'Apply only explicit canonical profile facts supplied by the user. Household funds and emotion must never be inferred. Requires confirmation, concurrency control, and an idempotency key.',
    inputSchema: z.object({
      changes: profileChanges,
      observedStateVersion: z.number().int().nonnegative(),
      idempotencyKey,
      occurredAt: isoDateTime.optional(),
      confirmed: confirmation
    }).strict(),
    annotations: writeAnnotations,
    _meta: oauthMeta(config, 'Updating confirmed profile…', 'Profile updated')
  }, async ({ changes, observedStateVersion, idempotencyKey: key, occurredAt }) => run('Confirmed profile update processed.', () => api.request('/api/mcp/commands', {
    method: 'POST',
    body: jsonBody({
      type: 'update_profile', idempotencyKey: key, observedStateVersion, occurredAt, payload: changes
    })
  })));

  server.registerTool('get_avatar_studio', {
    title: 'Get editable avatar studio',
    description: 'Read the authenticated owner\'s editable avatar configuration, profile snapshot, saved outfits, active outfit, assets, and revision receipts.',
    annotations: readAnnotations,
    _meta: oauthMeta(config, 'Reading avatar studio…', 'Avatar studio loaded')
  }, async () => run('Avatar studio loaded.', () => api.request('/api/mcp/avatar')));

  server.registerTool('save_avatar_revision', {
    title: 'Save an avatar revision',
    description: 'Save a complete, editable avatar revision after explicit confirmation. First call get_avatar_studio, preserve all required fields, and use its currentRevision and stateVersion for concurrency control.',
    inputSchema: {
      expectedRevision: z.number().int().nonnegative(),
      observedStateVersion: z.number().int().nonnegative(),
      idempotencyKey,
      config: z.record(z.string(), z.unknown()),
      profile: z.record(z.string(), z.unknown()),
      savedOutfits: z.array(z.record(z.string(), z.unknown())).min(1).max(12),
      activeOutfitKey: z.string().min(2).max(48),
      changeSummary: z.string().trim().min(1).max(240),
      confirmed: confirmation
    },
    annotations: writeAnnotations,
    _meta: oauthMeta(config, 'Saving confirmed avatar…', 'Avatar revision saved')
  }, async ({ confirmed: _confirmed, ...payload }) => run('Confirmed avatar revision processed.', () => api.request('/api/mcp/avatar', {
    method: 'PATCH',
    body: jsonBody(payload)
  })));

  return server;
}
