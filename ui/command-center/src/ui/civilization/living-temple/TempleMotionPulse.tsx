import { CurrentLivingTempleState } from "./LivingTempleState";

export function TempleMotionPulse() {
  return (
    <div
      data-testid="temple-motion-pulse"

      className="temple-motion-pulse"
    >
      ðŸ› Living Temple Motion
      <div>
        Status:
        {CurrentLivingTempleState.status}
      </div>
      <div>
        Light:
        {CurrentLivingTempleState.lightResponse}%
      </div>
      <div>
        Motion:
        {CurrentLivingTempleState.motionResponse}%
      </div>
    </div>
  );
}
