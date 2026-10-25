import { CurrentEnvironmentAwareness } from "./EnvironmentAwarenessState";

export function SpatialReactionPulse() {
  return (
    <div
      data-testid="spatial-reaction-pulse"

      className="spatial-reaction-pulse"
    >
      âœ¨ Spatial Reaction Pulse
      <div>
        Status:
        {CurrentEnvironmentAwareness.status}
      </div>
      <div>
        Energy:
        {CurrentEnvironmentAwareness.atmosphereEnergy}%
      </div>
      <div>
        Sensitivity:
        {CurrentEnvironmentAwareness.spatialSensitivity}%
      </div>
    </div>
  );
}
