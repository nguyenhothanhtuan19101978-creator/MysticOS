import { CurrentRealityPortal } from "./RealityPortalState";

export function PortalActivationPulse() {
  return (
    <div
      data-testid="portal-activation-pulse"

      className="portal-activation-pulse"
    >
      ðŸŒ€ Reality Portal Activation
      <div>
        Status:
        {CurrentRealityPortal.status}
      </div>
      <div>
        Energy:
        {CurrentRealityPortal.portalEnergy}%
      </div>
      <div>
        Transition:
        {CurrentRealityPortal.transitionLevel}%
      </div>
    </div>
  );
}
