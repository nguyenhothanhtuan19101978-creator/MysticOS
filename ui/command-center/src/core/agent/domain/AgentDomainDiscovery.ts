import type { AgentDomainMetadata } from "./AgentDomainMetadata";

export interface AgentDomainDiscovery {
    discover():
        readonly AgentDomainMetadata[];
}