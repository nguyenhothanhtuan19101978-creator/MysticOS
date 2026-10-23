import type { AgentDecisionProposal } from "../AgentDecisionProposal";

export interface DecisionGovernanceEvaluationContext {
    readonly proposal: AgentDecisionProposal;
    readonly startedAt: string;
}