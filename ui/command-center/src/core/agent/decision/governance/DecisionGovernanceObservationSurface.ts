import type { DecisionGovernanceObservation } from "./DecisionGovernanceObservation";

export interface DecisionGovernanceObservationSurface {
    latest():
        DecisionGovernanceObservation | undefined;

    history():
        readonly DecisionGovernanceObservation[];
}