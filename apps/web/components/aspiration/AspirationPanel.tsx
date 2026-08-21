import { Panel } from '../common/Panel';
import type { DashboardViewModel } from '../../lib/view-model';
import { CheckCircle, GraduationCap, LockSimple } from '@phosphor-icons/react';
export function AspirationPanel({ aspiration }: { aspiration: DashboardViewModel['aspiration'] }) {
  return <Panel title="ASPIRATION" className="aspiration-panel">{aspiration ? <><div className="aspiration-summary"><div className="aspiration-badge" aria-hidden="true"><GraduationCap size={38} weight="duotone" /></div><div><h3>{aspiration.name}</h3><p>Achieve top grades and become an expert in your field.</p></div></div><div className="progress-copy"><span>Progress</span><strong>{Math.round(aspiration.progressPercentage)}%</strong></div><div className="wide-track"><span style={{width:`${aspiration.progressPercentage}%`}} /></div><div className="milestone-dots" aria-label={`${aspiration.completed} milestones complete`}>{Array.from({length:4},(_,index)=>index<aspiration.completed?<CheckCircle className="milestone-dot--complete" key={index} weight="fill" />:<LockSimple key={index} />)}</div></> : <p className="empty-state">No aspiration recorded.</p>}</Panel>;
}
