export class RealityKnowledgeSynthesisBoundary {
  static validate(insight: unknown) {
    return {
      approved: false,
      requiresGovernance: true,
      reason: "knowledge synthesis requires validation",
      insight,
    };
  }
}