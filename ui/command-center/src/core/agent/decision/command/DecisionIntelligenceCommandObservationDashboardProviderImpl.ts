import type {
    DecisionIntelligenceCommandObservationDashboard
} from "./DecisionIntelligenceCommandObservationDashboard";

import type {
    DecisionIntelligenceCommandObservationDashboardProvider
} from "./DecisionIntelligenceCommandObservationDashboardProvider";

import type {
    DecisionIntelligenceCommandObservationDashboardService
} from "./DecisionIntelligenceCommandObservationDashboardService";


export class DecisionIntelligenceCommandObservationDashboardProviderImpl
    implements DecisionIntelligenceCommandObservationDashboardProvider {


    private readonly service:
        DecisionIntelligenceCommandObservationDashboardService;


    constructor(
        service: DecisionIntelligenceCommandObservationDashboardService
    ) {

        this.service = service;

    }


    provideDashboard():
        DecisionIntelligenceCommandObservationDashboard {

        return this.service.observeDashboard();

    }


}
