import type { DecisionRuntimeEvidence } from "./DecisionRuntimeEvidence";

export class DefaultDecisionRuntimeEvidenceValidator {
  validate(
    evidence: DecisionRuntimeEvidence
  ): boolean {
    return Boolean(
      evidence &&
      typeof evidence === "object"
    );
  }
}