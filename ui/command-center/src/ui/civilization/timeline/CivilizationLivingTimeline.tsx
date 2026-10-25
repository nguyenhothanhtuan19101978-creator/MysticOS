import { CivilizationEraMarker } from "./CivilizationEraMarker";

import { LivingTimelinePulse } from "./LivingTimelinePulse";

export function CivilizationLivingTimeline() {
  return (
    <section
      data-testid="civilization-living-timeline"

      className="civilization-living-timeline"
    >
      <h2>ðŸŒŒ Civilization Living Timeline</h2>

      <LivingTimelinePulse />

      <CivilizationEraMarker
        era="GENESIS"

        title="Founder Origin"
      />

      <CivilizationEraMarker
        era="INTELLIGENCE"

        title="Civilization Awareness"
      />

      <CivilizationEraMarker
        era="EVOLUTION"

        title="Adaptive Growth"
      />
    </section>
  );
}
