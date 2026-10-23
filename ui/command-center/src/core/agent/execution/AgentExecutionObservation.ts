export interface AgentExecutionObservation {
    readonly observationId: string;
    readonly executionPlanId: string;
    readonly status: string;
    readonly confidence: number;
    readonly summary: string;
    readonly observedAt: string;
}