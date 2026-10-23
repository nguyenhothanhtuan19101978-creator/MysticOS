export interface AgentDomainRuntimeBehaviorEvidenceContract {

    readonly evidenceId: string;

    readonly runtimeId: string;

    readonly approved: boolean;

    readonly orchestrated: boolean;

    readonly observed: boolean;

    readonly timestamp: string;

}