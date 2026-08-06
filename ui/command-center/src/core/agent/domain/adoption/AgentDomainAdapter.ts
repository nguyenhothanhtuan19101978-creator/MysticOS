import type { AgentDomainMetadata } from "../AgentDomainMetadata";

export interface AgentDomainAdapter {
    metadata(): AgentDomainMetadata;
}