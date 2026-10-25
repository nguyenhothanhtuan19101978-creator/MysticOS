import { CurrentCollectiveIntelligence } from "./CollectiveIntelligenceState";

export function AwarenessFieldPulse() {
  return (
    <div
      data-testid="awareness-field-pulse"

      className="awareness-field-pulse"
    >
      ðŸŒ Collective Awareness Field
      <div>
        Status:
        {CurrentCollectiveIntelligence.status}
      </div>
      <div>
        Nodes:
        {CurrentCollectiveIntelligence.connectedNodes}
      </div>
      <div>
        Awareness:
        {CurrentCollectiveIntelligence.awarenessLevel}%
      </div>
    </div>
  );
}
