import type { AgentExecutionEvidence } from "./AgentExecutionEvidence";

export class AgentExecutionEvidenceRegistry {

    private readonly records =
        new Map<string, AgentExecutionEvidence>();

    register(
        evidence: AgentExecutionEvidence,
    ): void {

        this.records.set(
            evidence.evidenceId,
            evidence,
        );

    }

    get(
        evidenceId: string,
    ): AgentExecutionEvidence | undefined {

        return this.records.get(
            evidenceId,
        );

    }

    list():
        readonly AgentExecutionEvidence[] {

        return Array.from(
            this.records.values(),
        );

    }

}