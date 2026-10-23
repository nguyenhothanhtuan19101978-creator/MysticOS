import { RealityGapAnalyzer } from "../analyzer/RealityGapAnalyzer";

export class RealityGapAnalysisRuntime {
  private analyzer = new RealityGapAnalyzer();

  analyze(report: unknown) {
    return this.analyzer.analyze(report);
  }
}