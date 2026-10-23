import type { AgentDecisionEvidence } from "./AgentDecisionEvidence";
import type { AgentDecisionGovernance } from "./AgentDecisionGovernance";
import type { AgentDecisionProposal } from "./AgentDecisionProposal";

export interface AgentDecisionContract {
    proposeDecision(): AgentDecisionProposal;

    generateEvidence(
        proposal: AgentDecisionProposal,
    ): AgentDecisionEvidence;

    evaluateGovernance(
        proposal: AgentDecisionProposal,
    ): AgentDecisionGovernance;

    getDecisionState(): AgentDecisionGovernance;
}