import { PortalEnergyRing } from "./PortalEnergyRing";

import { initialPortalState } from "./PortalTransitionState";

export function SpatialPortalEngine() {
  return (
    <section
      data-testid="spatial-portal-engine"

      className="spatial-portal-engine"
    >
      <PortalEnergyRing energy={initialPortalState.energy} />

      <div>ðŸŒŒ Spatial Portal Ready</div>
    </section>
  );
}
