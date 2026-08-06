import type { AgentDecisionEvidence } from "./AgentDecisionEvidence";

export class AgentDecisionEvidenceRegistry {
    private readonly records =
        new Map<string, AgentDecisionEvidence>();

    register(
        evidence: AgentDecisionEvidence,
    ): void {
        this.records.set(
            evidence.evidenceId,
            evidence,
        );
    }

    get(
        evidenceId: string,
    ): AgentDecisionEvidence | undefined {
        return this.records.get(evidenceId);
    }

    list(): readonly AgentDecisionEvidence[] {
        return Array.from(
            this.records.values(),
        );
    }
}