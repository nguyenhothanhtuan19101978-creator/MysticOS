import { UIRootCauseAnalyzer } from "../reasoning/UIRootCauseAnalyzer";

import { UIImpactAnalyzer } from "../reasoning/UIImpactAnalyzer";

import { UIPatternReasoner } from "../reasoning/UIPatternReasoner";

export class UIGraphReasoningEngine {
  rootCause = new UIRootCauseAnalyzer();

  impact = new UIImpactAnalyzer();

  pattern = new UIPatternReasoner();

  reason(issue: string) {
    return {
      cause: this.rootCause.analyze(issue, []),

      pattern: this.pattern.detect([issue]),
    };
  }
}
