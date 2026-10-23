export interface AgentExecutionEvidence {
    readonly evidenceId: string;
    readonly executionPlanId: string;
    readonly observations: readonly string[];
    readonly generatedAt: string;
}