import type { AgentDomainAdapter } from "./AgentDomainAdapter";

export interface AgentDomainRegistryAdapter {

    register(
        adapter: AgentDomainAdapter,
    ): void;

}