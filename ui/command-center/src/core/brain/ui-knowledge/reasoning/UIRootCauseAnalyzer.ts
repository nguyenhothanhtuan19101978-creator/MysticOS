export class UIRootCauseAnalyzer {
  analyze(issue: string, history: string[]) {
    return {
      type: "ROOT_CAUSE",

      message: `Possible root cause for ${issue}`,

      confidence: 0.85,

      history,
    };
  }
}
