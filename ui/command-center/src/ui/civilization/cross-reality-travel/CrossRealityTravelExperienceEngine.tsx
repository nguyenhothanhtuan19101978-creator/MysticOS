import { SpatialTravelMotion } from "./SpatialTravelMotion";

import { CurrentTransitionProgress } from "./PortalTransitionTimeline";

export function CrossRealityTravelExperienceEngine() {
  const transition = CurrentTransitionProgress();

  return (
    <section
      data-testid="cross-reality-travel-experience-engine"

      className="cross-reality-travel-experience-engine"
    >
      <h2>ðŸŒŒ Cross Reality Travel Experience Engine</h2>

      <SpatialTravelMotion />

      <div>
        Destination:
        {transition.destination}
      </div>

      <div>
        Transition:
        {transition.progress}%
      </div>
    </section>
  );
}
