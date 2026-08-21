import { Panel } from '../common/Panel';

export function MilestonesPanel({ milestones }: { milestones: string[] }) {
  return (
    <Panel title="MILESTONES" className="detail-panel">
      {milestones.length === 0 ? <p className="empty-state">No canonical milestones recorded yet.</p> : (
        <ol className="milestone-list">{milestones.map((milestone, index) => <li key={`${milestone}-${index}`}>{milestone}</li>)}</ol>
      )}
    </Panel>
  );
}
