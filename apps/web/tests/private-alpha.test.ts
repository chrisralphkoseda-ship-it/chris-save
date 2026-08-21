import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_PREFERENCES,
  PrivateAlphaValidationError,
  mergeOpenPlannerItem,
  parsePlannerCreatePayload,
  parsePlannerPatchPayload,
  parsePreferencesPayload,
  plannerDraftToPayload,
  preferenceDomModel,
  sortPlannerItems,
  type PlannerItem
} from '../lib/private-alpha.ts';
import { AvatarStudioSaveSchema, DEFAULT_AVATAR, createDefaultOutfits } from '../lib/avatar.ts';

test('preference payloads are strict and produce deterministic DOM state', () => {
  assert.deepEqual(parsePreferencesPayload(DEFAULT_PREFERENCES), DEFAULT_PREFERENCES);
  assert.throws(() => parsePreferencesPayload({ ...DEFAULT_PREFERENCES, user_id: 'victim' }), PrivateAlphaValidationError);
  assert.deepEqual(preferenceDomModel(DEFAULT_PREFERENCES, true), {
    theme: 'dark',
    themeMode: 'system',
    font: 'nunito',
    accent: 'emerald',
    reduceMotion: 'false',
    themeColor: '#2fae60'
  });
});

test('planner creation rejects ownership injection and incomplete recurrence', () => {
  const valid = {
    kind: 'task', title: 'Prepare lesson', notes: null, due_at: null,
    all_day: false, recurrence: 'none', amount_minor: null, currency: null
  } as const;
  assert.equal(parsePlannerCreatePayload(valid).title, 'Prepare lesson');
  assert.throws(() => parsePlannerCreatePayload({ ...valid, user_id: 'victim' }), /Unrecognized key/);
  assert.throws(() => parsePlannerCreatePayload({ ...valid, kind: 'routine', recurrence: 'weekly' }), /due date|Routines require/i);
  assert.throws(() => parsePlannerCreatePayload({ ...valid, amount_minor: 500, currency: null }), /together/i);
});

test('planner drafts convert local Bangkok time and money without floating point drift', () => {
  const payload = plannerDraftToPayload({
    kind: 'bill', title: 'Internet', notes: '', dueDate: '2026-08-22', dueTime: '09:30',
    allDay: false, recurrence: 'monthly', amount: '19.95', currency: 'gbp'
  }, 'Asia/Bangkok');
  assert.equal(payload.due_at, '2026-08-22T02:30:00.000Z');
  assert.equal(payload.amount_minor, 1995);
  assert.equal(payload.currency, 'GBP');
});

test('planner patches expose only complete, archive, and allowlisted update actions', () => {
  assert.deepEqual(parsePlannerPatchPayload({ action: 'archive' }), { action: 'archive' });
  assert.equal(parsePlannerPatchPayload({ action: 'complete', idempotencyKey: 'planner-key-123' }).action, 'complete');
  assert.throws(() => parsePlannerPatchPayload({ action: 'complete', idempotencyKey: 'short' }), />=8|at least 8/i);
  assert.throws(() => parsePlannerPatchPayload({ action: 'update', changes: { source_surface: 'SYSTEM' } }), /Unrecognized key/i);
});

test('planner sorting and merge remove terminal one-off items', () => {
  const item = (overrides: Partial<PlannerItem>): PlannerItem => ({
    id: crypto.randomUUID(), kind: 'task', title: 'Item', notes: null, due_at: null, all_day: false,
    recurrence: 'none', status: 'open', amount_minor: null, currency: null, completion_count: 0,
    last_completed_at: null, created_at: '2026-08-20T00:00:00.000Z', updated_at: '2026-08-20T00:00:00.000Z',
    ...overrides
  });
  const later = item({ id: 'later', due_at: '2026-08-23T00:00:00.000Z' });
  const overdue = item({ id: 'overdue', due_at: '2026-08-19T00:00:00.000Z' });
  assert.deepEqual(sortPlannerItems([later, overdue], '2026-08-21T00:00:00.000Z').map((entry) => entry.id), ['overdue', 'later']);
  assert.deepEqual(mergeOpenPlannerItem([later], { ...later, status: 'completed' }, '2026-08-21T00:00:00.000Z'), []);
});

test('avatar revisions reject caller-controlled provenance and mismatched active clothing', () => {
  const outfits = createDefaultOutfits();
  const valid = {
    expectedRevision: 1,
    observedStateVersion: 2,
    idempotencyKey: 'avatar-key-123',
    config: DEFAULT_AVATAR,
    profile: {
      title: '', givenName: 'Test', middleName: '', familyName: 'User', nickname: '', displayName: 'Test User',
      pronouns: '', description: '', lifeStage: 'Young Adult', currentWorld: 'Willow Creek', homeLabel: '',
      careerTitle: '', careerOrganisation: '', goals: []
    },
    savedOutfits: outfits,
    activeOutfitKey: outfits[0]!.key,
    changeSummary: 'Test save'
  } as const;
  assert.equal(AvatarStudioSaveSchema.safeParse(valid).success, true);
  assert.equal(AvatarStudioSaveSchema.safeParse({ ...valid, sourceSurface: 'SYSTEM' }).success, false);
  assert.equal(AvatarStudioSaveSchema.safeParse({ ...valid, activeOutfitKey: outfits[1]!.key }).success, false);
});
