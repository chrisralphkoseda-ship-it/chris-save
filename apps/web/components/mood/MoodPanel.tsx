import { Panel } from '../common/Panel';
import type { DashboardViewModel } from '../../lib/view-model';
import { Brain, Smiley } from '@phosphor-icons/react';
export function MoodPanel({ mood }: { mood: DashboardViewModel['mood'] }) {
  const top = mood.moodlets[0];
  return <Panel title="MOOD" className="mood-panel"><div className="mood-hero"><span className="mood-face" aria-hidden="true"><Smiley size={34} weight="fill" /></span><div><h3>{mood.emotion}</h3><p>Chris is concentrating on his goals.</p></div></div>{top ? <div className="moodlet-card"><Brain size={24} weight="duotone" aria-hidden="true" /><div><small>Moodlet</small><strong>{top.name}</strong><span>+{top.weight} {top.emotion}</span></div></div> : <p className="empty-state">No active moodlets.</p>}</Panel>;
}
