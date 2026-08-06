import type { AgentExecutionEvidence } from "./AgentExecutionEvidence";
import type { AgentExecutionEvidenceValidator } from "./AgentExecutionEvidenceValidator";

export class DefaultAgentExecutionEvidenceValidator
  implements AgentExecutionEvidenceValidator {

  validate(
    evidence: AgentExecutionEvidence
  ): boolean {

    return Boolean(
      evidence &&
      evidence.executionId &&
      evidence.agentId
    );
  }
}