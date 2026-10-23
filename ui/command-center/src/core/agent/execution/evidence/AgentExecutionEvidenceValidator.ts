import type { AgentExecutionEvidence } from "./AgentExecutionEvidence";

export interface AgentExecutionEvidenceValidator {
  validate(
    evidence: AgentExecutionEvidence
  ): boolean;
}