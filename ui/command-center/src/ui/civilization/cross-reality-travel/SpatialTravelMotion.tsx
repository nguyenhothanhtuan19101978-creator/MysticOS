import { CurrentCrossRealityTravel } from "./CrossRealityTravelState";

export function SpatialTravelMotion() {
  return (
    <div
      data-testid="spatial-travel-motion"

      className="spatial-travel-motion"
    >
      ðŸŒŒ Spatial Travel Motion
      <div>
        Status:
        {CurrentCrossRealityTravel.status}
      </div>
      <div>
        Progress:
        {CurrentCrossRealityTravel.transitionProgress}%
      </div>
      <div>
        Energy:
        {CurrentCrossRealityTravel.travelEnergy}%
      </div>
    </div>
  );
}
