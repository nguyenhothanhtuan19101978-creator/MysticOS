import { CurrentRealmAdaptiveState } from "./RealmAdaptiveState";

export function AdaptiveExperiencePulse() {
  return (
    <div
      data-testid="adaptive-experience-pulse"

      className="adaptive-experience-pulse"
    >
      ðŸŒ± Realm Adaptive Intelligence
      <div>
        Status:
        {CurrentRealmAdaptiveState.status}
      </div>
      <div>
        Intelligence:
        {CurrentRealmAdaptiveState.intelligenceLevel}%
      </div>
      <div>
        Adaptation:
        {CurrentRealmAdaptiveState.adaptationRate}%
      </div>
    </div>
  );
}
