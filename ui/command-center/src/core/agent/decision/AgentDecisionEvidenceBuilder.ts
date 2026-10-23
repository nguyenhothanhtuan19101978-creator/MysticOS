import type { AgentDecisionEvidence } from "./AgentDecisionEvidence";

export class AgentDecisionEvidenceBuilder {
    private evidence: AgentDecisionEvidence | undefined;

    withEvidence(
        evidence: AgentDecisionEvidence,
    ): AgentDecisionEvidenceBuilder {
        this.evidence = evidence;
        return this;
    }

    build(): AgentDecisionEvidence {
        if (!this.evidence) {
            throw new Error(
                "Decision evidence is required",
            );
        }

        return this.evidence;
    }
}