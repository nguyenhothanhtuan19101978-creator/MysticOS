import type { AgentDecisionEvidence } from "../AgentDecisionEvidence";
import type { DecisionGovernanceEvaluationResult } from "./DecisionGovernanceEvaluationResult";

export interface DecisionGovernanceEvidenceMapper {
    map(
        evaluation: DecisionGovernanceEvaluationResult,
    ): AgentDecisionEvidence;
}