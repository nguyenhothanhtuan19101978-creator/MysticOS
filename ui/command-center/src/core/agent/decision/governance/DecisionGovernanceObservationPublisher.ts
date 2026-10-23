import type { DecisionGovernanceObservation } from "./DecisionGovernanceObservation";

export interface DecisionGovernanceObservationPublisher {
    publish(
        observation: DecisionGovernanceObservation,
    ): void;
}