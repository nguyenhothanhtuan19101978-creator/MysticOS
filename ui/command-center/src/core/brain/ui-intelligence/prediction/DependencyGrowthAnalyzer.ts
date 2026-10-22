export class DependencyGrowthAnalyzer {
  analyze(dependencies: string[]) {
    return {
      count: dependencies.length,

      trend: dependencies.length > 5 ? "INCREASING" : "STABLE",
    };
  }
}
