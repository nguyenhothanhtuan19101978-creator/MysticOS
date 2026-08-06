import type { AgentDomainDiscovery } from "./AgentDomainDiscovery";

export interface AgentDomainDiscoveryFactory {
    create(): AgentDomainDiscovery;
}