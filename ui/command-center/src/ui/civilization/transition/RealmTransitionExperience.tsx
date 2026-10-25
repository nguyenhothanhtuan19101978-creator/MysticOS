import { PortalOpeningSequence } from "./PortalOpeningSequence";

import { CurrentSpatialTransition } from "./SpatialTransitionState";

export function RealmTransitionExperience() {
  return (
    <section
      data-testid="realm-transition-experience"

      className="realm-transition-experience"
    >
      <h2>ðŸŒŒ Spatial Transition Experience</h2>

      <PortalOpeningSequence />

      <div>
        From:
        {CurrentSpatialTransition.sourceRealm}
      </div>

      <div>
        To:
        {CurrentSpatialTransition.targetRealm}
      </div>
    </section>
  );
}
