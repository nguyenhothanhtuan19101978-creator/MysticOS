import { AutonomousCoreState } from "./AutonomousIntelligenceState";

export function IntelligencePulse() {
  return (
    <div
      data-testid="intelligence-pulse"

      className="intelligence-pulse"
    >
      ðŸ§  Autonomous Intelligence
      <div>
        Status:
        {AutonomousCoreState.status}
      </div>
      <div>
        Level:
        {AutonomousCoreState.intelligenceLevel}%
      </div>
      <div>
        Decision:
        {AutonomousCoreState.currentDecision}
      </div>
    </div>
  );
}
