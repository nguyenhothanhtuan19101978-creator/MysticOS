import type { AgentDomainRegistry } from "./AgentDomainRegistry";

export interface AgentDomainRegistryFactory {
    create(): AgentDomainRegistry;
}