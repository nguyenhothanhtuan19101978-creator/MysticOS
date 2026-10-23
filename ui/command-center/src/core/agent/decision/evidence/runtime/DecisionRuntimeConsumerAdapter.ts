import type { DecisionEvidenceRecord } from "../DecisionEvidenceRecord";
import type { DecisionRuntimeEvidence } from "./DecisionRuntimeEvidence";

export interface DecisionRuntimeConsumerAdapter {
  consume(
    evidence: DecisionRuntimeEvidence
  ): DecisionEvidenceRecord;
}