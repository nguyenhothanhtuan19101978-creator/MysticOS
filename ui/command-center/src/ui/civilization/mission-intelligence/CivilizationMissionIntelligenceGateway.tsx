import { MissionDecisionPulse } from "./MissionDecisionPulse";

import { MissionRecommendationEngine } from "./MissionRecommendationEngine";

export function CivilizationMissionIntelligenceGateway() {
  const decision = MissionRecommendationEngine().analyze();

  return (
    <section
      data-testid="civilization-mission-intelligence-gateway"

      className="civilization-mission-intelligence-gateway"
    >
      <h2>ðŸš€ Civilization Mission Intelligence Gateway</h2>

      <MissionDecisionPulse />

      <div>
        Next Gateway:
        {decision.next}
      </div>
    </section>
  );
}
