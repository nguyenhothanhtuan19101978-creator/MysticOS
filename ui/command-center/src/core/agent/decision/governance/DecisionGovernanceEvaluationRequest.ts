import type { AgentDecisionProposal } from "../AgentDecisionProposal";

export interface DecisionGovernanceEvaluationRequest {
    readonly proposal: AgentDecisionProposal;
    readonly policyId: string;
    readonly requestedAt: string;
}