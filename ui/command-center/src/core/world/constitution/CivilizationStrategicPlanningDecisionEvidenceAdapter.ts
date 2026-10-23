import type {
  StrategicPlanningEvidence
} from "./CivilizationStrategicPlanningEvidenceAdapter";

import type {
  DecisionEvidenceRecord
} from "../../../core/agent/decision/evidence/DecisionEvidenceRecord";

export class CivilizationStrategicPlanningDecisionEvidenceAdapter {

  toDecisionEvidence(
    evidence: StrategicPlanningEvidence
  ): DecisionEvidenceRecord {
    return {
      id: evidence.evidenceId,
      source: "runtime",
      timestamp: evidence.createdAt,
      payload: {
        source: evidence.source,
        summary: evidence.summary,
        confidence: evidence.confidence
      }
    };
  }
}
