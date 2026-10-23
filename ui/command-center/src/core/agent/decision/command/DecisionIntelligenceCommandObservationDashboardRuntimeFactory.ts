import type {
    DecisionIntelligenceCommandObservationDashboardRuntime
} from "./DecisionIntelligenceCommandObservationDashboardRuntime";

import {
    DecisionIntelligenceCommandObservationDashboardRuntimeImpl
} from "./DecisionIntelligenceCommandObservationDashboardRuntimeImpl";

import type {
    DecisionIntelligenceCommandObservationDashboardCommandIntegration
} from "./DecisionIntelligenceCommandObservationDashboardCommandIntegration";


export class DecisionIntelligenceCommandObservationDashboardRuntimeFactory {


    static create(
        integration:
            DecisionIntelligenceCommandObservationDashboardCommandIntegration
    ):
        DecisionIntelligenceCommandObservationDashboardRuntime {


        return new DecisionIntelligenceCommandObservationDashboardRuntimeImpl(
            integration
        );


    }

}
