interface ConstitutionInsight {
  status: string;
  alignmentScore: number;
  integrityScore: number;
  timestamp: number;
}

export class RealityConstitutionProjectionAdapter {
  static project(insight: ConstitutionInsight) {
    return {
      status: insight.status,
      alignment: insight.alignmentScore,
      integrity: insight.integrityScore,
      timestamp: insight.timestamp,
    };
  }
}