export interface AgentDomainRuntimeCoordinationPolicy {

    evaluate(
        operation: string,
    ): boolean;

}