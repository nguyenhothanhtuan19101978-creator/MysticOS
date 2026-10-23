import type {
    DecisionIntelligenceCommandObservationDashboardProvider
} from "./DecisionIntelligenceCommandObservationDashboardProvider";

import {
    DecisionIntelligenceCommandObservationDashboardProviderImpl
} from "./DecisionIntelligenceCommandObservationDashboardProviderImpl";

import type {
    DecisionIntelligenceCommandObservationDashboardService
} from "./DecisionIntelligenceCommandObservationDashboardService";


export class DecisionIntelligenceCommandObservationDashboardProviderFactory {


    static create(
        service:
            DecisionIntelligenceCommandObservationDashboardService
    ):
        DecisionIntelligenceCommandObservationDashboardProvider {

        return new DecisionIntelligenceCommandObservationDashboardProviderImpl(
            service
        );

    }


}
