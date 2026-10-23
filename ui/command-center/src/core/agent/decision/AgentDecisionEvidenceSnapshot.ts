import type { AgentDecisionEvidence } from "./AgentDecisionEvidence";

export interface AgentDecisionEvidenceSnapshot {
    readonly evidence: AgentDecisionEvidence;
    readonly capturedAt: string;
}