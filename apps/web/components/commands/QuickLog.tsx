'use client';

import { CheckCircle, Plus, ShieldCheck, X } from '@phosphor-icons/react';
import { useState } from 'react';
import { applyQuickLog, previewQuickLog } from '../../lib/commands';
import { DESIGN_PREVIEW_WRITE_MESSAGE } from '../../lib/design-preview';
import { playSuccessHaptic } from '../../lib/haptics';
import { CommandResultToast } from './CommandResultToast';
import { PreviewCommandSheet } from './PreviewCommandSheet';

type QuickLogPreview = {
  text: string;
  idempotencyKey: string;
  occurredAt: string;
  stateVersion: number;
  interpretation: {
    explanation?: string;
    retainedEvidence?: Array<Record<string, any>>;
    proposedCommands?: Array<{ type: string; payload: Record<string, any> }>;
  };
};

function commandLabel(value: string) {
  return value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function QuickLog({ stateVersion, designPreview = false }: { stateVersion: number; designPreview?: boolean }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<QuickLogPreview | null>(null);

  function close() {
    if (busy) return;
    setOpen(false);
    setPreview(null);
    setMessage('');
    setError(false);
  }

  async function analyse() {
    if (!text.trim()) return;
    if (designPreview) {
      setMessage(DESIGN_PREVIEW_WRITE_MESSAGE);
      setError(true);
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const result = await previewQuickLog(text.trim(), stateVersion);
      setPreview({ ...result, text: text.trim() });
      setMessage(result.interpretation?.explanation ?? 'Review the retained evidence and proposed changes.');
      setError(false);
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : 'The life update could not be interpreted.');
      setError(true);
    } finally { setBusy(false); }
  }

  async function confirm() {
    if (!preview) return;
    setBusy(true);
    setMessage('');
    try {
      const result = await applyQuickLog(preview);
      const eventCount = Array.isArray(result.eventIds) ? result.eventIds.length : 0;
      setMessage(`Recorded ${eventCount} canonical event${eventCount === 1 ? '' : 's'} · state version ${result.stateVersion}.`);
      setError(false);
      setText('');
      setPreview(null);
      playSuccessHaptic();
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : 'The confirmed life update could not be recorded.');
      setError(true);
    } finally { setBusy(false); }
  }

  if (designPreview) {
    return <PreviewCommandSheet triggerClassName="quick-log-trigger" openLabel="Quick Log" closeLabel="Close Log" icon={<Plus size={18} weight="bold" aria-hidden="true"/>}>
      <section className="command-sheet" aria-labelledby="quick-log-title">
        <header><h2 id="quick-log-title">Log life event</h2></header>
        <p className="preview-write-notice">{DESIGN_PREVIEW_WRITE_MESSAGE}</p>
        <textarea placeholder="Studied mathematics for two hours…" aria-label="Life event"/>
        <button type="button" className="command-primary" disabled>Review update</button>
      </section>
    </PreviewCommandSheet>;
  }

  return <>
    <button className="quick-log-trigger" type="button" onClick={() => setOpen(true)}><Plus size={18} weight="bold" aria-hidden="true"/>Quick Log</button>
    {open ? <div className="command-sheet-backdrop" onClick={close}>
      <section className="command-sheet" role="dialog" aria-modal="true" aria-labelledby="quick-log-title" onClick={(event) => event.stopPropagation()}>
        <header><h2 id="quick-log-title">Log life event</h2><button type="button" onClick={close} aria-label="Close quick log"><X size={22} weight="bold" aria-hidden="true"/></button></header>
        <textarea autoFocus={!preview} value={text} disabled={Boolean(preview) || busy} onChange={(event) => setText(event.target.value)} placeholder="Studied mathematics for two hours…" aria-label="Life event" maxLength={4000}/>
        {preview ? <div className="quick-log-preview">
          <p><ShieldCheck size={18} weight="duotone" aria-hidden="true"/><span><strong>Review before recording</strong><small>No proposed change has been applied yet.</small></span></p>
          <section><h3>Retained evidence</h3>{preview.interpretation.retainedEvidence?.length ? <ul>{preview.interpretation.retainedEvidence.map((evidence, index) => <li key={`${evidence.kind}-${index}`}><b>{commandLabel(String(evidence.kind ?? 'Evidence'))}</b><span>{String(evidence.summary ?? evidence.rawText ?? text)}</span></li>)}</ul> : <span>No structured evidence was extracted.</span>}</section>
          <section><h3>Proposed canonical events</h3>{preview.interpretation.proposedCommands?.length ? <ul>{preview.interpretation.proposedCommands.map((command, index) => <li key={`${command.type}-${index}`}><CheckCircle size={16} weight="duotone" aria-hidden="true"/><b>{commandLabel(command.type)}</b><code>{String(command.payload?.eventType ?? command.payload?.need ?? '')}</code></li>)}</ul> : <span>This note will not change canonical state.</span>}</section>
          <div className="quick-log-preview__actions"><button type="button" disabled={busy} onClick={() => { setPreview(null); setMessage(''); }}>Edit text</button><button type="button" className="command-primary" disabled={busy || !preview.interpretation.proposedCommands?.length} onClick={confirm}>{busy ? 'Recording…' : 'Confirm and record'}</button></div>
        </div> : <button type="button" className="command-primary" disabled={busy || !text.trim()} onClick={analyse}>{busy ? 'Reviewing evidence…' : 'Review update'}</button>}
        {message ? <CommandResultToast message={message} kind={error ? 'error' : 'ok'}/> : null}
      </section>
    </div> : null}
  </>;
}
