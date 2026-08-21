'use client';
import { useState } from 'react';
import type { DashboardNeed } from '../../lib/view-model';
import { buildNeedCommand, submitCommand } from '../../lib/commands';
import { CommandResultToast } from './CommandResultToast';
import { PencilSimple, X } from '@phosphor-icons/react';
import { DESIGN_PREVIEW_WRITE_MESSAGE } from '../../lib/design-preview';
import { PreviewCommandSheet } from './PreviewCommandSheet';
import { playSuccessHaptic } from '../../lib/haptics';

export function NeedEditor({ needs, stateVersion, designPreview = false }: { needs:DashboardNeed[]; stateVersion:number; designPreview?: boolean }) {
  const [open,setOpen]=useState(false); const [values,setValues]=useState(()=>Object.fromEntries(needs.map(n=>[n.key,n.value]))); const [message,setMessage]=useState(''); const [error,setError]=useState(false); const [busy,setBusy]=useState<string|null>(null);
  async function save(key:string){if(designPreview){setMessage(DESIGN_PREVIEW_WRITE_MESSAGE);setError(true);return}setBusy(key);try{const result=await submitCommand(buildNeedCommand({need:key,value:Number(values[key]),observedStateVersion:stateVersion,idempotencyKey:`web-${key}-${crypto.randomUUID()}`}));setMessage(`${key.charAt(0).toUpperCase()+key.slice(1)} updated · state v${result.stateVersion}`);setError(false);playSuccessHaptic();}catch(e){setMessage(e instanceof Error?e.message:'Update rejected');setError(true);}finally{setBusy(null)}}
  if (designPreview) {
    return (
      <PreviewCommandSheet
        triggerClassName="need-edit-trigger"
        openLabel="Edit Needs"
        closeLabel="Close Needs"
        icon={<PencilSimple size={16} weight="bold" aria-hidden="true" />}
      >
        <section className="command-sheet command-sheet--wide" aria-labelledby="need-editor-title">
          <header><h2 id="need-editor-title">Edit Needs</h2></header>
          <p className="preview-write-notice">{DESIGN_PREVIEW_WRITE_MESSAGE}</p>
          <div className="need-editor-list">{needs.map(n=><label key={n.key}><span>{n.label}</span><input type="range" min="0" max="100" aria-label={`${n.label} value`} defaultValue={n.value}/><button type="button" disabled>Save</button></label>)}</div>
        </section>
      </PreviewCommandSheet>
    );
  }
  return <><button className="need-edit-trigger" type="button" onClick={()=>setOpen(true)}><PencilSimple size={16} weight="bold" aria-hidden="true" />Edit Needs</button>{open?<div className="command-sheet-backdrop" onClick={()=>setOpen(false)}><section className="command-sheet command-sheet--wide" role="dialog" aria-modal="true" aria-labelledby="need-editor-title" onClick={e=>e.stopPropagation()}><header><h2 id="need-editor-title">Edit Needs</h2><button type="button" onClick={()=>setOpen(false)} aria-label="Close need editor"><X size={22} weight="bold" aria-hidden="true" /></button></header>{designPreview?<p className="preview-write-notice">{DESIGN_PREVIEW_WRITE_MESSAGE}</p>:null}<div className="need-editor-list">{needs.map(n=><label key={n.key}><span>{n.label}</span><input type="range" min="0" max="100" aria-label={`${n.label} value`} value={values[n.key]??0} onChange={e=>setValues(v=>({...v,[n.key]:Number(e.target.value)}))}/><output>{Math.round(values[n.key]??0)}%</output><button type="button" disabled={designPreview||busy!==null} onClick={()=>save(n.key)}>{busy===n.key?'Saving…':'Save'}</button></label>)}</div>{message?<CommandResultToast message={message} kind={error?'error':'ok'}/>:null}</section></div>:null}</>;
}
