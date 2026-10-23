import type { AgentExecutionEvidence } from "./AgentExecutionEvidence";

export interface AgentExecutionEvidenceSnapshot {
    readonly evidence: AgentExecutionEvidence;
    readonly capturedAt: string;
}