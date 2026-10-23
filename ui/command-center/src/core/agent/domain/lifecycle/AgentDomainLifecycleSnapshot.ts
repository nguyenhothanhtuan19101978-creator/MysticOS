import type { AgentDomainLifecycleState }
    from "./AgentDomainLifecycleState";

export interface AgentDomainLifecycleSnapshot {

    readonly domainId: string;

    readonly state:
        AgentDomainLifecycleState;

    readonly timestamp: string;

}