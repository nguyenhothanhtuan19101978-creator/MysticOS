import type { DecisionGovernanceObservation } from "./DecisionGovernanceObservation";

export interface DecisionGovernanceObservationSnapshot {
    readonly observation: DecisionGovernanceObservation;
    readonly capturedAt: string;
}