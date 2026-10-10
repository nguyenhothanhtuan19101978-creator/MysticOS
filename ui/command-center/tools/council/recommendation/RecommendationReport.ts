import type { Recommendation } from "./RecommendationEngine";

export class RecommendationReport {
  generate(recommendations: Recommendation[]) {
    return {
      councilMode: "ADVISORY_ONLY",
      recommendationCount: recommendations.length,
      recommendations,
    };
  }
}
