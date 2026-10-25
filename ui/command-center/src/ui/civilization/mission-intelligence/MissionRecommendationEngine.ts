import { CurrentMissionIntelligence } from "./MissionIntelligenceState";

export function MissionRecommendationEngine() {
  return {
    analyze() {
      return {
        current: CurrentMissionIntelligence.currentMission,

        next: CurrentMissionIntelligence.recommendedMission,

        confidence: CurrentMissionIntelligence.confidence,
      };
    },
  };
}
