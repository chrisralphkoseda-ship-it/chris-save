'use client';
import { useMemo, useState } from 'react';
import { buildWebControlCommand, submitCommand, WEB_CONTROL_COMMANDS, type WebControlCommand } from '../../lib/commands';
import { CommandResultToast } from './CommandResultToast';
import { SlidersHorizontal, X } from '@phosphor-icons/react';
import { DESIGN_PREVIEW_WRITE_MESSAGE } from '../../lib/design-preview';
import { PreviewCommandSheet } from './PreviewCommandSheet';
import { playSuccessHaptic } from '../../lib/haptics';

const examples: Record<WebControlCommand, Record<string, unknown>> = {
  add_skill_progress:{ skill:'Logic', progressPercentage:10 },
  add_moodlet:{ catalogueKey:'catalogue_key', displayName:'Moodlet display name', emotion:'Fine', weight:1, durationMinutes:null },
  remove_moodlet:{ moodletId:'moodlet-id' },
  update_relationship:{ relationshipId:'relationship-id', targetName:'Sim name', friendshipDelta:0, romanceDelta:0, addBits:[], removeBits:[] },
  update_career:{ canonicalTrack:null, canonicalLevel:null, displayTitle:'Display title', displayOrganisation:null, performance:null, idealMood:null },
  update_aspiration:{ aspiration:'Academic', currentMilestoneIndex:0, completedMilestones:[], progressPercentage:0 },
  update_profile:{},
  correct_state:{ reason:'Explicit correction', replacementState:{} },
  undo_event:{ eventId:'00000000-0000-4000-8000-000000000000', reason:'Explicit undo' }
};

export function AdvancedControlPanel({ stateVersion, designPreview = false }: { stateVersion:number; designPreview?: boolean }) {
  const [open,setOpen]=useState(false); const [type,setType]=useState<WebControlCommand>('add_skill_progress');
  const initial=useMemo(()=>JSON.stringify(examples[type],null,2),[type]); const [payload,setPayload]=useState(initial);
  const [message,setMessage]=useState(''); const [error,setError]=useState(false); const [busy,setBusy]=useState(false);
  function choose(next:WebControlCommand){setType(next);setPayload(JSON.stringify(examples[next],null,2));setMessage('')}
  async function send(){if(designPreview){setMessage(DESIGN_PREVIEW_WRITE_MESSAGE);setError(true);return}setBusy(true);try{const parsed=JSON.parse(payload);const result=await submitCommand(buildWebControlCommand(type,parsed,stateVersion));setMessage(`${type.replaceAll('_',' ')} accepted · state v${result.stateVersion}`);setError(false);playSuccessHaptic()}catch(e){setMessage(e instanceof Error?e.message:'Command rejected');setError(true)}finally{setBusy(false)}}
  if (designPreview) {
    return (
      <PreviewCommandSheet
        triggerClassName="advanced-control-trigger"
        openLabel="Advanced Controls"
        closeLabel="Close Controls"
        icon={<SlidersHorizontal size={17} weight="bold" aria-hidden="true" />}
      >
        <section className="command-sheet command-sheet--wide" aria-labelledby="advanced-controls-title">
          <header><div><p className="eyebrow">CANONICAL COMMANDS</p><h2 id="advanced-controls-title">Full Sim control</h2></div></header>
          <p className="preview-write-notice">{DESIGN_PREVIEW_WRITE_MESSAGE}</p>
          <label className="command-field">Operation<select defaultValue={type}>{WEB_CONTROL_COMMANDS.map(item=><option key={item} value={item}>{item.replaceAll('_',' ')}</option>)}</select></label>
          <label className="command-field">Example payload JSON<textarea className="command-json" defaultValue={initial} spellCheck={false}/></label>
          <p className="command-hint">Templates are examples, not current Sim state. No canonical state version is active in preview. Validation and Sims semantics are enforced by the canonical server rules, not this editor.</p>
          <button type="button" className="command-primary" disabled>Apply canonical command</button>
        </section>
      </PreviewCommandSheet>
    );
  }
  return <><button className="advanced-control-trigger" type="button" onClick={()=>setOpen(true)}><SlidersHorizontal size={17} weight="bold" aria-hidden="true" />Advanced Controls</button>{open?<div className="command-sheet-backdrop" onClick={()=>setOpen(false)}><section className="command-sheet command-sheet--wide" role="dialog" aria-modal="true" aria-labelledby="advanced-controls-title" onClick={e=>e.stopPropagation()}><header><div><p className="eyebrow">CANONICAL COMMANDS</p><h2 id="advanced-controls-title">Full Sim control</h2></div><button type="button" onClick={()=>setOpen(false)} aria-label="Close advanced controls"><X size={22} weight="bold" aria-hidden="true" /></button></header>{designPreview?<p className="preview-write-notice">{DESIGN_PREVIEW_WRITE_MESSAGE}</p>:null}<label className="command-field">Operation<select value={type} onChange={e=>choose(e.target.value as WebControlCommand)}>{WEB_CONTROL_COMMANDS.map(item=><option key={item} value={item}>{item.replaceAll('_',' ')}</option>)}</select></label><label className="command-field">Example payload JSON<textarea className="command-json" value={payload} onChange={e=>setPayload(e.target.value)} spellCheck={false}/></label><p className="command-hint">Templates are examples, not current Sim state. {designPreview ? 'No canonical state version is active in preview.' : `State v${stateVersion}.`} Validation and Sims semantics are enforced by the canonical server rules, not this editor.</p><button type="button" className="command-primary" disabled={designPreview||busy} onClick={send}>{busy?'Applying…':'Apply canonical command'}</button>{message?<CommandResultToast message={message} kind={error?'error':'ok'}/>:null}</section></div>:null}</>;
}
