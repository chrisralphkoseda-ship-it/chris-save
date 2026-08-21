import { z } from 'zod';

export class PrivateAlphaValidationError extends Error {
  readonly status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = 'PrivateAlphaValidationError';
    this.status = status;
  }
}

const preferenceSchema = z.object({
  theme_mode: z.enum(['system', 'light', 'dark']),
  font_choice: z.enum(['nunito', 'arial', 'system']),
  accent_choice: z.enum(['emerald', 'cobalt', 'violet', 'amber']),
  haptics_enabled: z.boolean(),
  reduce_motion: z.boolean()
}).strict();

export type PreferenceRecord = z.infer<typeof preferenceSchema>;

export const DEFAULT_PREFERENCES: PreferenceRecord = {
  theme_mode: 'system',
  font_choice: 'nunito',
  accent_choice: 'emerald',
  haptics_enabled: false,
  reduce_motion: false
};

function validationMessage(error: z.ZodError, fallback: string) {
  return error.issues[0]?.message ?? fallback;
}

export function parsePreferencesPayload(value: unknown): PreferenceRecord {
  const parsed = preferenceSchema.safeParse(value);
  if (!parsed.success) throw new PrivateAlphaValidationError(validationMessage(parsed.error, 'Invalid preferences'));
  return parsed.data;
}

export function preferencesToRequest(preferences: PreferenceRecord) {
  return parsePreferencesPayload(preferences);
}

const ACCENT_COLORS: Record<PreferenceRecord['accent_choice'], string> = {
  emerald: '#2fae60',
  cobalt: '#326dd1',
  violet: '#8067d8',
  amber: '#c88b18'
};

export function preferenceDomModel(preferences: PreferenceRecord, devicePrefersDark: boolean) {
  const clean = parsePreferencesPayload(preferences);
  const theme = clean.theme_mode === 'system' ? (devicePrefersDark ? 'dark' : 'light') : clean.theme_mode;
  return {
    theme,
    themeMode: clean.theme_mode,
    font: clean.font_choice,
    accent: clean.accent_choice,
    reduceMotion: String(clean.reduce_motion),
    themeColor: ACCENT_COLORS[clean.accent_choice]
  } as const;
}

const plannerKind = z.enum(['task', 'routine', 'bill']);
const plannerRecurrence = z.enum(['none', 'daily', 'weekly', 'monthly']);
const nullableNotes = z.string().max(1000).transform((value) => value.trim() || null).nullable();
const nullableDueAt = z.string().datetime({ offset: true }).nullable();
const nullableAmount = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).nullable();
const nullableCurrency = z.string().regex(/^[A-Z]{3}$/).nullable();

const plannerCreateSchema = z.object({
  kind: plannerKind,
  title: z.string().trim().min(1).max(120),
  notes: nullableNotes,
  due_at: nullableDueAt,
  all_day: z.boolean(),
  recurrence: plannerRecurrence,
  amount_minor: nullableAmount,
  currency: nullableCurrency
}).strict().superRefine((value, context) => {
  if (value.recurrence !== 'none' && !value.due_at) {
    context.addIssue({ code: 'custom', path: ['due_at'], message: 'Repeating items require a due date.' });
  }
  if (value.kind === 'routine' && (!value.due_at || value.recurrence === 'none')) {
    context.addIssue({ code: 'custom', path: ['recurrence'], message: 'Routines require a due date and recurrence.' });
  }
  if (value.kind === 'bill' && !value.due_at) {
    context.addIssue({ code: 'custom', path: ['due_at'], message: 'Bills require a due date.' });
  }
  if ((value.amount_minor === null) !== (value.currency === null)) {
    context.addIssue({ code: 'custom', path: ['amount_minor'], message: 'Amount and currency must be supplied together.' });
  }
});

const plannerChangesSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  notes: nullableNotes.optional(),
  due_at: nullableDueAt.optional(),
  all_day: z.boolean().optional(),
  recurrence: plannerRecurrence.optional(),
  amount_minor: nullableAmount.optional(),
  currency: nullableCurrency.optional()
}).strict().superRefine((value, context) => {
  if (!Object.keys(value).length) {
    context.addIssue({ code: 'custom', message: 'At least one planner change is required.' });
  }
  if (value.recurrence && value.recurrence !== 'none' && value.due_at === null) {
    context.addIssue({ code: 'custom', path: ['due_at'], message: 'Repeating items require a due date.' });
  }
  if (Object.hasOwn(value, 'amount_minor') && Object.hasOwn(value, 'currency') &&
      ((value.amount_minor === null) !== (value.currency === null))) {
    context.addIssue({ code: 'custom', path: ['amount_minor'], message: 'Amount and currency must be supplied together.' });
  }
});

const plannerPatchSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('complete'), idempotencyKey: z.string().trim().min(8).max(200) }).strict(),
  z.object({ action: z.literal('archive') }).strict(),
  z.object({ action: z.literal('update'), changes: plannerChangesSchema }).strict()
]);

export type PlannerCreatePayload = z.infer<typeof plannerCreateSchema>;
export type PlannerPatchPayload = z.infer<typeof plannerPatchSchema>;

export function parsePlannerCreatePayload(value: unknown): PlannerCreatePayload {
  const parsed = plannerCreateSchema.safeParse(value);
  if (!parsed.success) throw new PrivateAlphaValidationError(validationMessage(parsed.error, 'Invalid planner item'));
  return parsed.data;
}

export function parsePlannerPatchPayload(value: unknown): PlannerPatchPayload {
  const parsed = plannerPatchSchema.safeParse(value);
  if (!parsed.success) throw new PrivateAlphaValidationError(validationMessage(parsed.error, 'Invalid planner update'));
  return parsed.data;
}

export type PlannerDraft = {
  kind: 'task' | 'routine' | 'bill';
  title: string;
  notes: string;
  dueDate: string;
  dueTime: string;
  allDay: boolean;
  recurrence: 'none' | 'daily' | 'weekly' | 'monthly';
  amount: string;
  currency: string;
};

export type PlannerItem = {
  id: string;
  kind: PlannerDraft['kind'];
  title: string;
  notes: string | null;
  due_at: string | null;
  all_day: boolean;
  recurrence: PlannerDraft['recurrence'];
  status: 'open' | 'completed' | 'archived';
  amount_minor: number | null;
  currency: string | null;
  completion_count: number;
  last_completed_at: string | null;
  created_at: string;
  updated_at: string;
};

function timeZoneOffsetMilliseconds(instant: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
  }).formatToParts(instant);
  const values = Object.fromEntries(parts.filter((part) => part.type !== 'literal').map((part) => [part.type, Number(part.value)]));
  return Date.UTC(values.year!, values.month! - 1, values.day!, values.hour!, values.minute!, values.second!) - instant.getTime();
}

function zonedDateTimeToIso(date: string, time: string, timeZone: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
    throw new PrivateAlphaValidationError('Choose a valid due date and time.');
  }
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  const localAsUtc = Date.UTC(year!, month! - 1, day!, hour!, minute!);
  let candidate = new Date(localAsUtc);
  try {
    candidate = new Date(localAsUtc - timeZoneOffsetMilliseconds(candidate, timeZone));
    candidate = new Date(localAsUtc - timeZoneOffsetMilliseconds(candidate, timeZone));
  } catch {
    throw new PrivateAlphaValidationError('Your device reported an invalid time zone.');
  }
  if (Number.isNaN(candidate.getTime())) throw new PrivateAlphaValidationError('Choose a valid due date and time.');
  return candidate.toISOString();
}

function amountToMinorUnits(amount: string) {
  const clean = amount.trim();
  if (!clean) return null;
  if (!/^\d+(?:\.\d{1,2})?$/.test(clean)) throw new PrivateAlphaValidationError('Enter a non-negative amount with no more than two decimal places.');
  const [whole, fraction = ''] = clean.split('.');
  const minor = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (!Number.isSafeInteger(minor)) throw new PrivateAlphaValidationError('The amount is too large.');
  return minor;
}

export function plannerDraftToPayload(draft: PlannerDraft, timeZone: string): PlannerCreatePayload {
  const dueAt = draft.dueDate
    ? zonedDateTimeToIso(draft.dueDate, draft.allDay ? '00:00' : draft.dueTime || '09:00', timeZone)
    : null;
  const amountMinor = draft.kind === 'bill' ? amountToMinorUnits(draft.amount) : null;
  const currency = amountMinor === null ? null : draft.currency.trim().toUpperCase();

  return parsePlannerCreatePayload({
    kind: draft.kind,
    title: draft.title,
    notes: draft.notes,
    due_at: dueAt,
    all_day: draft.allDay,
    recurrence: draft.recurrence,
    amount_minor: amountMinor,
    currency
  });
}

export function sortPlannerItems(items: PlannerItem[], serverTime: string) {
  const now = Date.parse(serverTime);
  return [...items].sort((left, right) => {
    const leftDue = left.due_at ? Date.parse(left.due_at) : Number.POSITIVE_INFINITY;
    const rightDue = right.due_at ? Date.parse(right.due_at) : Number.POSITIVE_INFINITY;
    const leftOverdue = leftDue < now ? 0 : 1;
    const rightOverdue = rightDue < now ? 0 : 1;
    return leftOverdue - rightOverdue || leftDue - rightDue || Date.parse(left.created_at) - Date.parse(right.created_at) || left.id.localeCompare(right.id);
  });
}

export function mergeOpenPlannerItem(items: PlannerItem[], incoming: PlannerItem, serverTime: string) {
  const withoutIncoming = items.filter((item) => item.id !== incoming.id);
  if (incoming.status === 'archived' || (incoming.status === 'completed' && incoming.recurrence === 'none')) {
    return sortPlannerItems(withoutIncoming, serverTime);
  }
  return sortPlannerItems([...withoutIncoming, incoming], serverTime);
}
