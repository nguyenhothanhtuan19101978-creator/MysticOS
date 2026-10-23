export class RealityGovernanceIntelligenceBoundary {
  static validate(insight: unknown) {
    return {
      approved: false,
      requiresAuthority: true,
      reason: "governance intelligence requires constitutional authority",
      insight,
    };
  }
}