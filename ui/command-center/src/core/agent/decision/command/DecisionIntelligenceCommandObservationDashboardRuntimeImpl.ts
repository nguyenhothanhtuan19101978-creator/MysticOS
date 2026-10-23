import type {
    DecisionIntelligenceCommandObservationDashboard
} from "./DecisionIntelligenceCommandObservationDashboard";

import type {
    DecisionIntelligenceCommandObservationDashboardRuntime
} from "./DecisionIntelligenceCommandObservationDashboardRuntime";

import type {
    DecisionIntelligenceCommandObservationDashboardCommandIntegration
} from "./DecisionIntelligenceCommandObservationDashboardCommandIntegration";


export class DecisionIntelligenceCommandObservationDashboardRuntimeImpl
    implements DecisionIntelligenceCommandObservationDashboardRuntime {


    private readonly integration:
        DecisionIntelligenceCommandObservationDashboardCommandIntegration;


    constructor(
        integration:
            DecisionIntelligenceCommandObservationDashboardCommandIntegration
    ) {

        this.integration = integration;

    }


    observeDashboard():
        DecisionIntelligenceCommandObservationDashboard {

        return this.integration.getDashboard();

    }


}
