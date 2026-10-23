export interface AgentDomainObservation {
    readonly observationId: string;
    readonly summary: string;
    readonly confidence: number;
    readonly observedAt: string;
}