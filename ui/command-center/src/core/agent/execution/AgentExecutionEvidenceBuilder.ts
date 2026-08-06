import type { AgentExecutionEvidence } from "./AgentExecutionEvidence";

export class AgentExecutionEvidenceBuilder {

    private evidence:
        AgentExecutionEvidence | undefined;

    withEvidence(
        evidence: AgentExecutionEvidence,
    ): AgentExecutionEvidenceBuilder {

        this.evidence = evidence;

        return this;

    }

    build(): AgentExecutionEvidence {

        if (!this.evidence) {
            throw new Error(
                "Execution evidence is required",
            );
        }

        return this.evidence;

    }

}