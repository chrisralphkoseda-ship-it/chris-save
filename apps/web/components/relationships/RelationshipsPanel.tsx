import { Panel } from '../common/Panel';

export function RelationshipsPanel({ relationships }: { relationships: any[] }) {
  return (
    <Panel title="RELATIONSHIPS" className="detail-panel">
      {relationships.length === 0 ? <p className="empty-state">No relationships recorded yet.</p> : (
        <div className="relationship-list">
          {relationships.map((relationship) => (
            <article className="relationship-row" key={relationship.id}>
              <div>
                <strong>{relationship.targetName}</strong>
                <span>{Array.isArray(relationship.bits) && relationship.bits.length ? relationship.bits.join(' · ') : 'No relationship bits recorded'}</span>
              </div>
              <div className="relationship-meters">
                <label>Friendship <meter min="-100" max="100" value={Number(relationship.friendship ?? 0)} /></label>
                <label>Romance <meter min="-100" max="100" value={Number(relationship.romance ?? 0)} /></label>
              </div>
            </article>
          ))}
        </div>
      )}
    </Panel>
  );
}
