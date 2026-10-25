import { CurrentRealityFusion } from "./RealityFusionState";

export function FusionConsciousnessPulse() {
  return (
    <div
      data-testid="fusion-consciousness-pulse"

      className="fusion-consciousness-pulse"
    >
      ðŸŒ€ Reality Fusion Pulse
      <div>
        Status:
        {CurrentRealityFusion.status}
      </div>
      <div>
        Layers:
        {CurrentRealityFusion.realityLayers}
      </div>
      <div>
        Energy:
        {CurrentRealityFusion.fusionEnergy}%
      </div>
    </div>
  );
}
