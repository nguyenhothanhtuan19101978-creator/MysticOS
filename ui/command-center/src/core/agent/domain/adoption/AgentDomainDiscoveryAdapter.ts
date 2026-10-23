import type { AgentDomainAdapter } from "./AgentDomainAdapter";

export interface AgentDomainDiscoveryAdapter {

    discover():
        readonly AgentDomainAdapter[];

}