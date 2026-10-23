interface MysticEyesRealityEvidence {
  visual: boolean;
  spatial: boolean;
  consoleErrors: number;
  interaction: boolean;
}

interface MysticEyesRealityDiagnosis {
  visualScore: number;
  structureScore: number;
  runtimeScore: number;
  interactionScore: number;
  overallScore: number;
  status: "REALITY_HEALTHY" | "REALITY_REVIEW";
}

export class MysticEyesRealityDiagnosisEngine {
  diagnose(evidence: MysticEyesRealityEvidence): MysticEyesRealityDiagnosis {
    const visual = evidence.visual ? 100 : 50;
    const structure = evidence.spatial ? 100 : 50;
    const runtime = evidence.consoleErrors === 0 ? 100 : 60;
    const interaction = evidence.interaction ? 100 : 50;

    const overall = Math.round(
      (visual + structure + runtime + interaction) / 4,
    );

    return {
      visualScore: visual,
      structureScore: structure,
      runtimeScore: runtime,
      interactionScore: interaction,
      overallScore: overall,
      status: overall >= 80 ? "REALITY_HEALTHY" : "REALITY_REVIEW",
    };
  }
}