export interface AgentDomainLifecycle {

    initialize(): void;

    start(): void;

    stop(): void;

}