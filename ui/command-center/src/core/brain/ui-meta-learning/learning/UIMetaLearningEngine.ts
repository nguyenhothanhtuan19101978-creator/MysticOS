import { LearningPatternExtractor } from "./LearningPatternExtractor";

import { StrategyImprovementEngine } from "./StrategyImprovementEngine";

export class UIMetaLearningEngine {
  extractor = new LearningPatternExtractor();

  improver = new StrategyImprovementEngine();

  learn(events: string[]) {
    const pattern = this.extractor.extract(events);

    return {
      pattern,

      improvement: this.improver.improve(pattern),
    };
  }
}
