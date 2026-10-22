export class DesignPriorityAnalyzer {
  analyze(risk: number) {
    return {
      priority: risk > 0.7 ? "HIGH" : "MEDIUM",
    };
  }
}
