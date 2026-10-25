import type { RealitySpatialCivilizationEvidenceState } from "../contracts/RealitySpatialCivilizationEvidenceState";

export class RealitySpatialCivilizationEvidenceRuntime {
  evaluate(
    intelligence: number,

    decision: number,

    memory: number,
  ): RealitySpatialCivilizationEvidenceState {
    const evidence = (intelligence + decision + memory) / 3;

    let state = "COLLECTING";

    if (evidence >= 0.8) {
      state = "VERIFIED_EVIDENCE";
    } else if (evidence >= 0.5) {
      state = "PARTIAL_EVIDENCE";
    }

    return {
      evidenceId: "reality-spatial-civilization-intelligence-evidence",

      civilizationSource: "spatial-civilization-autonomous-decision",

      intelligenceEvidence: intelligence,

      decisionEvidence: evidence,

      evidenceState: state,
    };
  }
}
