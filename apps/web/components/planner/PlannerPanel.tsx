'use client';

import { Archive, CalendarCheck, Check, CurrencyGbp, Plus, Repeat } from '@phosphor-icons/react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { getBrowserAccessToken } from '../../lib/auth';
import { playSuccessHaptic } from '../../lib/haptics';
import { mergeOpenPlannerItem, plannerDraftToPayload, sortPlannerItems, type PlannerDraft, type PlannerItem } from '../../lib/private-alpha';
import { Panel } from '../common/Panel';

const emptyDraft = (): PlannerDraft => ({ kind: 'task', title: '', notes: '', dueDate: '', dueTime: '', allDay: false, recurrence: 'none', amount: '', currency: 'GBP' });

export function PlannerPanel({ designPreview = false }: { designPreview?: boolean }) {
  const [items, setItems] = useState<PlannerItem[]>([]);
  const [serverTime, setServerTime] = useState(() => new Date().toISOString());
  const [draft, setDraft] = useState<PlannerDraft>(emptyDraft);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(designPreview ? 'The private planner is disabled in the read-only demo.' : 'Loading planner…');
  const timeZone = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC', []);

  async function load() {
    if (designPreview) return;
    try {
      const token = await getBrowserAccessToken();
      if (!token) throw new Error('Sign in to use your private planner.');
      const response = await fetch('/api/planner', { cache: 'no-store', headers: { authorization: `Bearer ${token}` } });
      const body = await response.json();
      if (!response.ok) throw new Error(body?.error ?? 'Planner unavailable.');
      setServerTime(body.serverTime);
      setItems(sortPlannerItems(Array.isArray(body.items) ? body.items : [], body.serverTime));
      setStatus('');
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Planner unavailable.'); }
  }

  useEffect(() => { void load(); }, [designPreview]);

  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setStatus('');
    try {
      const token = await getBrowserAccessToken();
      if (!token) throw new Error('Your sign-in has expired.');
      const payload = plannerDraftToPayload(draft, timeZone);
      const response = await fetch('/api/planner', { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify({ ...payload, idempotencyKey: `web-planner-create-${crypto.randomUUID()}` }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body?.error ?? 'Planner item could not be created.');
      setItems((current) => sortPlannerItems([...current, body.item], serverTime));
      setDraft(emptyDraft()); setOpen(false); setStatus('Planner item created.');
      playSuccessHaptic();
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Planner item could not be created.'); }
    finally { setBusy(false); }
  }

  async function act(item: PlannerItem, action: 'complete' | 'archive') {
    setBusy(true); setStatus('');
    try {
      const token = await getBrowserAccessToken();
      if (!token) throw new Error('Your sign-in has expired.');
      const bodyPayload = action === 'complete' ? { action, idempotencyKey: `web-planner-${item.id}-${crypto.randomUUID()}` } : { action };
      const response = await fetch(`/api/planner/${item.id}`, { method: 'PATCH', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify(bodyPayload) });
      const body = await response.json();
      if (!response.ok) throw new Error(body?.error ?? 'Planner item could not be updated.');
      setItems((current) => mergeOpenPlannerItem(current, body.item, new Date().toISOString()));
      setStatus(action === 'complete' ? 'Completion recorded.' : 'Item archived.');
      playSuccessHaptic();
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Planner item could not be updated.'); }
    finally { setBusy(false); }
  }

  return <Panel title="PRIVATE PLANNER" className="detail-panel planner-panel">
    <div className="planner-heading"><div><h2>Tasks, routines, and bills</h2><p>Private account records; nothing here is read from Gmail or Google Calendar.</p></div><button type="button" disabled={designPreview} onClick={() => setOpen((value) => !value)}><Plus size={17} weight="bold"/>{open ? 'Close' : 'Add item'}</button></div>
    {open ? <form className="planner-form" onSubmit={submit}>
      <div className="planner-form-row"><label>Kind<select value={draft.kind} onChange={(event) => setDraft({ ...draft, kind: event.target.value as PlannerDraft['kind'], recurrence: event.target.value === 'routine' && draft.recurrence === 'none' ? 'weekly' : draft.recurrence })}><option value="task">Task</option><option value="routine">Routine</option><option value="bill">Bill</option></select></label><label className="planner-title">Title<input required maxLength={120} value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })}/></label></div>
      <div className="planner-form-row"><label>Due date<input type="date" value={draft.dueDate} onChange={(event) => setDraft({ ...draft, dueDate: event.target.value })}/></label><label>Time<input type="time" disabled={draft.allDay} value={draft.dueTime} onChange={(event) => setDraft({ ...draft, dueTime: event.target.value })}/></label><label>Repeat<select value={draft.recurrence} onChange={(event) => setDraft({ ...draft, recurrence: event.target.value as PlannerDraft['recurrence'] })}><option value="none">Never</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></select></label></div>
      <label className="planner-check"><input type="checkbox" checked={draft.allDay} onChange={(event) => setDraft({ ...draft, allDay: event.target.checked })}/>All day</label>
      {draft.kind === 'bill' ? <div className="planner-form-row"><label>Amount<input inputMode="decimal" value={draft.amount} onChange={(event) => setDraft({ ...draft, amount: event.target.value })} placeholder="0.00"/></label><label>Currency<input maxLength={3} value={draft.currency} onChange={(event) => setDraft({ ...draft, currency: event.target.value.toUpperCase() })}/></label></div> : null}
      <label>Notes<textarea maxLength={1000} value={draft.notes} onChange={(event) => setDraft({ ...draft, notes: event.target.value })}/></label>
      <button className="command-primary" disabled={busy} type="submit">{busy ? 'Saving…' : 'Create planner item'}</button>
    </form> : null}
    {status ? <p className="planner-status" role="status">{status}</p> : null}
    <div className="planner-items">{items.map((item) => <article key={item.id}>
      <span className={`planner-kind planner-kind--${item.kind}`}>{item.kind === 'bill' ? <CurrencyGbp size={18}/> : item.kind === 'routine' ? <Repeat size={18}/> : <CalendarCheck size={18}/>}</span>
      <div><strong>{item.title}</strong><span>{item.due_at ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', ...(item.all_day ? {} : { timeStyle: 'short' }), timeZone }).format(new Date(item.due_at)) : 'No due date'}{item.recurrence !== 'none' ? ` · ${item.recurrence}` : ''}</span>{item.notes ? <small>{item.notes}</small> : null}</div>
      <div className="planner-item-actions"><button type="button" disabled={busy} aria-label={`Complete ${item.title}`} onClick={() => act(item, 'complete')}><Check size={17} weight="bold"/></button><button type="button" disabled={busy} aria-label={`Archive ${item.title}`} onClick={() => act(item, 'archive')}><Archive size={17}/></button></div>
    </article>)}</div>
    {!status && !items.length ? <p className="empty-state">Your private planner is clear.</p> : null}
  </Panel>;
}
