import { CurrentNavigatorState } from "./AutonomousNavigatorState";

export function NavigatorDecisionPulse() {
  return (
    <div
      data-testid="navigator-decision-pulse"

      className="navigator-decision-pulse"
    >
      ðŸ§­ Autonomous Navigator
      <div>
        Status:
        {CurrentNavigatorState.status}
      </div>
      <div>
        Destination:
        {CurrentNavigatorState.targetRealm}
      </div>
      <div>
        Confidence:
        {CurrentNavigatorState.routeConfidence}%
      </div>
    </div>
  );
}
