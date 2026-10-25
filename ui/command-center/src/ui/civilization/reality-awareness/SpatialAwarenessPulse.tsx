import { CurrentRealityAwareness } from "./RealityAwarenessState";

export function SpatialAwarenessPulse() {
  return (
    <div
      data-testid="spatial-awareness-pulse"

      className="spatial-awareness-pulse"
    >
      ðŸŒŒ Spatial Awareness Pulse
      <div>
        Status:
        {CurrentRealityAwareness.status}
      </div>
      <div>
        Nodes:
        {CurrentRealityAwareness.realityNodes}
      </div>
      <div>
        Awareness:
        {CurrentRealityAwareness.spatialAwareness}%
      </div>
    </div>
  );
}
