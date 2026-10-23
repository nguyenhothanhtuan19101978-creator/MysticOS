import type { AgentDomainObservation } from "./AgentDomainObservation";

export interface AgentDomainObservationPublisher<
    TObservation extends AgentDomainObservation,
> {
    publish(
        observation: TObservation,
    ): void;
}