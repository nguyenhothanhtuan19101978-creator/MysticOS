import { DesignRecommendationEngine } from "./DesignRecommendationEngine";

import { DesignPriorityAnalyzer } from "./DesignPriorityAnalyzer";

import { AdvisorConfidenceEvaluator } from "./AdvisorConfidenceEvaluator";

export class AutonomousDesignAdvisor {
  recommendation = new DesignRecommendationEngine();

  priority = new DesignPriorityAnalyzer();

  confidence = new AdvisorConfidenceEvaluator();

  advise(surface: string, problem: string) {
    const result = this.recommendation.generate(surface, problem);

    return {
      ...result,

      priority: this.priority.analyze(result.confidence),

      evaluation: this.confidence.evaluate(result.confidence),

      status: "REVIEW_REQUIRED",
    };
  }
}
