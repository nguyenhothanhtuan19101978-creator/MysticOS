import type { AgentDecisionEvidence } from "../AgentDecisionEvidence";

export interface DecisionGovernanceEvidenceSnapshot {
    readonly evidence: AgentDecisionEvidence;
    readonly capturedAt: string;
}