import type { AgentDomainRuntimeObservation }
    from "./AgentDomainRuntimeObservation";

export interface AgentDomainRuntimeObservationContract {

    publish(
        observation: AgentDomainRuntimeObservation,
    ): void;

}