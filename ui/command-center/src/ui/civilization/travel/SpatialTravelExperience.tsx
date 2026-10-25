import { TemporalTransitionEffect } from "./TemporalTransitionEffect";

import { initialSpatialTravelState } from "./TravelSequenceState";

export function SpatialTravelExperience() {
  return (
    <section
      data-testid="spatial-travel-experience"

      className="spatial-travel-experience"
    >
      <TemporalTransitionEffect progress={initialSpatialTravelState.progress} />

      <div>ðŸš€ Spatial Travel Ready</div>
    </section>
  );
}
