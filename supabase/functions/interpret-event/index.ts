import { interpretExplicitSignals, type InterpretationResult, type SimCommandDraft } from '../_shared/interpretation.ts';
import { createInterpretEventHandler } from './handler-core.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
const OPENAI_MODEL = Deno.env.get('OPENAI_INTERPRETER_MODEL') ?? 'gpt-5';
const eventTypes = ['SLEEP_INTERVAL','WAKE','MEAL','DRINK','HUNGER_REPORT','ENERGY_REPORT','HYGIENE_ACTIVITY','BATHROOM_REPORT','EXERCISE','LEISURE_ACTIVITY','SOCIAL_INTERACTION','WORK_ACTIVITY','STUDY_ACTIVITY','LOCATION_CHANGE','TRAVEL','MOOD_SELF_REPORT','GOAL_CREATED','GOAL_UPDATED','PLAN_CREATED','PLAN_UPDATED','PURCHASE','CAREER_EVENT','EDUCATION_EVENT','RELATIONSHIP_EVENT','PREFERENCE_SIGNAL','BIOGRAPHICAL_FACT','CORRECTION','FREE_TEXT_LOG'];

function tokenSource(authorization: string): 'CHATGPT_MCP' | 'WEB' {
  const payload = authorization.slice('Bearer '.length).trim().split('.')[1];
  if (!payload) return 'WEB';
  try {
    const normalized = payload.replaceAll('-', '+').replaceAll('_', '/').padEnd(Math.ceil(payload.length / 4) * 4, '=');
    const claims = JSON.parse(atob(normalized));
    return typeof claims?.client_id === 'string' && claims.client_id ? 'CHATGPT_MCP' : 'WEB';
  } catch { return 'WEB'; }
}

async function authenticate(request: Request) {
  const authorization = request.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ')) return null;
  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: SUPABASE_ANON_KEY, authorization } });
  if (!response.ok) return null;
  const user = await response.json();
  return typeof user?.id === 'string' ? { sourceSurface: tokenSource(authorization) } : null;
}

async function modelEvidence(text: string): Promise<Array<{ eventType: string; summary: string }>> {
  if (!OPENAI_API_KEY) return [];
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { authorization: `Bearer ${OPENAI_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      store: false,
      max_output_tokens: 700,
      input: [
        { role: 'system', content: 'Classify concrete life events in the user text. Do not infer numeric Needs, skill XP, moodlet weights, relationship deltas, money, health facts, or other gameplay quantities. Return only evidence classifications grounded in the text.' },
        { role: 'user', content: text }
      ],
      text: {
        format: {
          type: 'json_schema',
          name: 'sim_life_evidence',
          strict: true,
          schema: {
            type: 'object',
            additionalProperties: false,
            properties: {
              events: {
                type: 'array',
                maxItems: 8,
                items: {
                  type: 'object',
                  additionalProperties: false,
                  properties: {
                    eventType: { type: 'string', enum: eventTypes },
                    summary: { type: 'string', minLength: 1 }
                  },
                  required: ['eventType', 'summary']
                }
              }
            },
            required: ['events']
          }
        }
      }
    })
  });
  if (!response.ok) return [];
  const payload = await response.json();
  const outputText = payload?.output_text ?? payload?.output?.flatMap((item: any) => item?.content ?? []).find((item: any) => item?.type === 'output_text')?.text;
  if (typeof outputText !== 'string') return [];
  try {
    const parsed = JSON.parse(outputText);
    return Array.isArray(parsed?.events) ? parsed.events : [];
  } catch { return []; }
}

async function interpret(text: string, sourceSurface: string): Promise<InterpretationResult> {
  const base = interpretExplicitSignals(text, sourceSurface as any);
  const classified = await modelEvidence(text);
  const seen = new Set(base.retainedEvidence.map((item) => item.kind));
  const proposedCommands: SimCommandDraft[] = [...base.proposedCommands];
  const retainedEvidence = [...base.retainedEvidence];
  for (const event of classified) {
    if (!eventTypes.includes(event.eventType) || seen.has(event.eventType)) continue;
    seen.add(event.eventType);
    retainedEvidence.push({ kind: event.eventType, rawText: text, sourceSurface: sourceSurface as any, summary: event.summary });
    proposedCommands.push({ type: 'record_event', payload: { eventType: event.eventType, text: event.summary, evidence: { rawText: text, interpretation: 'model_evidence_only' } } });
  }
  return {
    proposedCommands,
    retainedEvidence,
    explanation: classified.length > 0
      ? `${base.explanation} Ambiguous event categories were classified by the language model as evidence only.`
      : base.explanation
  };
}

async function getCurrentVersion(authorization: string) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/sim_current_state?select=state_version&limit=1`, { headers: { apikey: SUPABASE_ANON_KEY, authorization } });
  if (response.status === 401 || response.status === 403) throw new Error('Unauthorized');
  if (!response.ok) throw new Error(`Unable to resolve current state version (${response.status})`);
  const rows = await response.json();
  if (!Array.isArray(rows) || rows.length !== 1) throw new Error('No Sim is configured for this account');
  return Number(rows[0].state_version);
}

async function submit(authorization: string, command: Record<string, unknown>) {
  const response = await fetch(`${SUPABASE_URL}/functions/v1/sim-command`, {
    method: 'POST',
    headers: { apikey: SUPABASE_ANON_KEY, authorization, 'content-type': 'application/json' },
    body: JSON.stringify(command)
  });
  const text = await response.text();
  try { return JSON.parse(text); } catch { return { accepted: false, explanation: text || `sim-command failed (${response.status})` }; }
}

const handler = createInterpretEventHandler({
  authenticate,
  interpret,
  getCurrentVersion,
  submit,
  randomId: () => `interpret-${crypto.randomUUID()}`,
  now: () => new Date().toISOString()
});

Deno.serve(handler);
