import type {
    DecisionIntelligenceCommandObservationDashboardCommandIntegration
} from "./DecisionIntelligenceCommandObservationDashboardCommandIntegration";

import {
    DecisionIntelligenceCommandObservationDashboardCommandIntegrationImpl
} from "./DecisionIntelligenceCommandObservationDashboardCommandIntegrationImpl";

import type {
    DecisionIntelligenceCommandObservationDashboardProvider
} from "./DecisionIntelligenceCommandObservationDashboardProvider";


export class DecisionIntelligenceCommandObservationDashboardCommandIntegrationFactory {


    static create(
        provider:
            DecisionIntelligenceCommandObservationDashboardProvider
    ):
        DecisionIntelligenceCommandObservationDashboardCommandIntegration {


        return new DecisionIntelligenceCommandObservationDashboardCommandIntegrationImpl(
            provider
        );


    }


}
