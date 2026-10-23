import type { AgentDomainLifecycle } 
    from "./AgentDomainLifecycle";

export interface AgentDomainLifecycleAdapter {

    lifecycle():
        AgentDomainLifecycle;

}