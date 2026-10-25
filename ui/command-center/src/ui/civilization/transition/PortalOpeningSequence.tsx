import { CurrentSpatialTransition } from "./SpatialTransitionState";

export function PortalOpeningSequence() {
  return (
    <div
      data-testid="portal-opening-sequence"

      className="portal-opening-sequence"
    >
      ðŸŒ€ Portal Opening
      <div>
        Phase:
        {CurrentSpatialTransition.phase}
      </div>
      <div>
        Energy:
        {CurrentSpatialTransition.energy}%
      </div>
    </div>
  );
}
