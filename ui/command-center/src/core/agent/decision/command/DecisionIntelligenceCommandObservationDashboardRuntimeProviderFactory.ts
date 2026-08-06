import type {
    DecisionIntelligenceCommandObservationDashboardRuntimeProvider
} from "./DecisionIntelligenceCommandObservationDashboardRuntimeProvider";

import {
    DecisionIntelligenceCommandObservationDashboardRuntimeProviderImpl
} from "./DecisionIntelligenceCommandObservationDashboardRuntimeProviderImpl";

import type {
    DecisionIntelligenceCommandObservationDashboardRuntime
} from "./DecisionIntelligenceCommandObservationDashboardRuntime";


export class DecisionIntelligenceCommandObservationDashboardRuntimeProviderFactory {


    static create(
        runtime:
            DecisionIntelligenceCommandObservationDashboardRuntime
    ):
        DecisionIntelligenceCommandObservationDashboardRuntimeProvider {


        return new DecisionIntelligenceCommandObservationDashboardRuntimeProviderImpl(
            runtime
        );


    }

}
