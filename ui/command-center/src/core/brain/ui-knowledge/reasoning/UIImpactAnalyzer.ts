export class UIImpactAnalyzer {
  analyze(node: string, dependencies: string[]) {
    return {
      type: "IMPACT",

      node,

      affected: dependencies,

      confidence: 0.8,
    };
  }
}
