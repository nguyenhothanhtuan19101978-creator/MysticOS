import { PortalTransitionPulse } from "./PortalTransitionPulse";

import { RealityPortalState } from "./PortalGatewayState";

export function RealityPortalGateway() {
  return (
    <section
      data-testid="reality-portal-gateway"

      className="reality-portal-gateway"
    >
      <h2>ðŸŒ€ Civilization Reality Portal Gateway</h2>

      <PortalTransitionPulse />

      <div>
        Gateway:
        {RealityPortalState.id}
      </div>
    </section>
  );
}
