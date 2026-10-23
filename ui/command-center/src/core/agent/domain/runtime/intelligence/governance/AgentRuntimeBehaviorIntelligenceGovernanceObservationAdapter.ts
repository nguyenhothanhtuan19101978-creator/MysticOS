import type {
    AgentRuntimeBehaviorIntelligenceEvidence
} from "../evidence/AgentRuntimeBehaviorIntelligenceEvidence";


export interface AgentRuntimeBehaviorIntelligenceGovernanceObservation {
    readonly evidenceId: string;
    readonly status: string;
    readonly observedAt: string;
}


export class AgentRuntimeBehaviorIntelligenceGovernanceObservationAdapter {

    static observe(
        evidence: AgentRuntimeBehaviorIntelligenceEvidence
    ): AgentRuntimeBehaviorIntelligenceGovernanceObservation {

        return {
            evidenceId: evidence.evidenceId,
            status: "OBSERVED",
            observedAt: evidence.createdAt
        };
    }
}