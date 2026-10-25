import { CurrentMissionIntelligence } from "./MissionIntelligenceState";

export function MissionDecisionPulse() {
  return (
    <div
      data-testid="mission-decision-pulse"

      className="mission-decision-pulse"
    >
      ðŸ§  Mission Intelligence
      <div>
        Status:
        {CurrentMissionIntelligence.status}
      </div>
      <div>
        Recommendation:
        {CurrentMissionIntelligence.recommendedMission}
      </div>
      <div>
        Confidence:
        {CurrentMissionIntelligence.confidence}%
      </div>
    </div>
  );
}
