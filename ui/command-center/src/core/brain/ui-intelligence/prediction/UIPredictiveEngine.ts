import { UIRiskAnalyzer } from "./UIRiskAnalyzer";

import { DependencyGrowthAnalyzer } from "./DependencyGrowthAnalyzer";

import { FailurePredictionModel } from "./FailurePredictionModel";

export class UIPredictiveEngine {
  risk = new UIRiskAnalyzer();

  dependency = new DependencyGrowthAnalyzer();

  failure = new FailurePredictionModel();

  predict(surface: string) {
    return {
      risk: this.risk.analyze(surface),

      dependency: this.dependency.analyze([
        "RealityLayer",
        "Presence",
        "Spatial",
      ]),

      failure: this.failure.predict(["issue1", "issue2", "issue3"]),
    };
  }
}
