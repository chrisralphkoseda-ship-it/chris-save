'use client';
import { useState } from 'react';
import { submitQuickLog } from '../../lib/commands';
import { CommandResultToast } from './CommandResultToast';
import { Plus, X } from '@phosphor-icons/react';
import { DESIGN_PREVIEW_WRITE_MESSAGE } from '../../lib/design-preview';
import { PreviewCommandSheet } from './PreviewCommandSheet';

export function QuickLog({ designPreview = false }: { designPreview?: boolean }) {
  const [open,setOpen]=useState(false); const [text,setText]=useState(''); const [message,setMessage]=useState(''); const [error,setError]=useState(false); const [busy,setBusy]=useState(false);
  async function submit(){ if(!text.trim()) return; if(designPreview){setMessage(DESIGN_PREVIEW_WRITE_MESSAGE);setError(true);return} setBusy(true); try{const result=await submitQuickLog(text); setMessage(result.explanation ?? 'Recorded.'); setError(false); setText('');}catch(e){setMessage(e instanceof Error?e.message:'Unable to log event');setError(true);}finally{setBusy(false)}}
  if (designPreview) {
    return (
      <PreviewCommandSheet
        triggerClassName="quick-log-trigger"
        openLabel="Quick Log"
        closeLabel="Close Log"
        icon={<Plus size={18} weight="bold" aria-hidden="true" />}
      >
        <section className="command-sheet" aria-labelledby="quick-log-title">
          <header><h2 id="quick-log-title">Log life event</h2></header>
          <p className="preview-write-notice">{DESIGN_PREVIEW_WRITE_MESSAGE}</p>
          <textarea placeholder="Studied mathematics for two hours…" aria-label="Life event" />
          <button type="button" className="command-primary" disabled>Record event</button>
        </section>
      </PreviewCommandSheet>
    );
  }
  return <><button className="quick-log-trigger" type="button" onClick={()=>setOpen(true)}><Plus size={18} weight="bold" aria-hidden="true" />Quick Log</button>{open?<div className="command-sheet-backdrop" onClick={()=>setOpen(false)}><section className="command-sheet" role="dialog" aria-modal="true" aria-labelledby="quick-log-title" onClick={e=>e.stopPropagation()}><header><h2 id="quick-log-title">Log life event</h2><button type="button" onClick={()=>setOpen(false)} aria-label="Close quick log"><X size={22} weight="bold" aria-hidden="true" /></button></header>{designPreview?<p className="preview-write-notice">{DESIGN_PREVIEW_WRITE_MESSAGE}</p>:null}<textarea autoFocus value={text} onChange={e=>setText(e.target.value)} placeholder="Studied mathematics for two hours…" aria-label="Life event"/><button type="button" className="command-primary" disabled={designPreview||busy||!text.trim()} onClick={submit}>{busy?'Recording…':'Record event'}</button>{message?<CommandResultToast message={message} kind={error?'error':'ok'}/>:null}</section></div>:null}</>;
}
