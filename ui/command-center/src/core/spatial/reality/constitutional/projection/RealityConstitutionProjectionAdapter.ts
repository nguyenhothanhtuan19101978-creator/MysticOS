import type { RealityConstitutionInsight } from "../RealityConstitutionInsight";

export class RealityConstitutionProjectionAdapter {
  static project(insight: RealityConstitutionInsight) {
    return {
      status: insight.status,
      alignment: insight.alignmentScore,
      integrity: insight.integrityScore,
      timestamp: insight.timestamp,
    };
  }
}
