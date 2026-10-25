import { RealityPortalState } from "./PortalGatewayState";

export function PortalTransitionPulse() {
  return (
    <div
      data-testid="portal-transition-pulse"

      className="portal-transition-pulse"
    >
      ðŸŒŒ Portal Energy
      <div>
        Status:
        {RealityPortalState.status}
      </div>
      <div>
        Destination:
        {RealityPortalState.destination}
      </div>
      <div>
        Energy:
        {RealityPortalState.energy}%
      </div>
    </div>
  );
}
