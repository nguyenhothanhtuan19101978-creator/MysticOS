import type {
    DecisionIntelligenceCommandObservationDashboard
} from "./DecisionIntelligenceCommandObservationDashboard";

import type {
    DecisionIntelligenceCommandObservationDashboardCommandIntegration
} from "./DecisionIntelligenceCommandObservationDashboardCommandIntegration";

import type {
    DecisionIntelligenceCommandObservationDashboardProvider
} from "./DecisionIntelligenceCommandObservationDashboardProvider";


export class DecisionIntelligenceCommandObservationDashboardCommandIntegrationImpl
    implements DecisionIntelligenceCommandObservationDashboardCommandIntegration {


    private readonly provider:
        DecisionIntelligenceCommandObservationDashboardProvider;


    constructor(
        provider:
            DecisionIntelligenceCommandObservationDashboardProvider
    ) {

        this.provider = provider;

    }


    getDashboard():
        DecisionIntelligenceCommandObservationDashboard {

        return this.provider.provideDashboard();

    }


}
