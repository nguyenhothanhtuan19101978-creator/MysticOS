export interface AgentDomainRuntimeOrchestrationPolicy {

    evaluate(
        operation: string,
    ): boolean;

}