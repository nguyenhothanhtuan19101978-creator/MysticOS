import type {
    DecisionIntelligenceCommandObservationDashboard
} from "./DecisionIntelligenceCommandObservationDashboard";

import type {
    DecisionIntelligenceCommandObservationDashboardRuntime
} from "./DecisionIntelligenceCommandObservationDashboardRuntime";

import type {
    DecisionIntelligenceCommandObservationDashboardRuntimeProvider
} from "./DecisionIntelligenceCommandObservationDashboardRuntimeProvider";


export class DecisionIntelligenceCommandObservationDashboardRuntimeProviderImpl
    implements DecisionIntelligenceCommandObservationDashboardRuntimeProvider {


    private readonly runtime:
        DecisionIntelligenceCommandObservationDashboardRuntime;


    constructor(
        runtime:
            DecisionIntelligenceCommandObservationDashboardRuntime
    ) {

        this.runtime = runtime;

    }


    provideDashboard():
        DecisionIntelligenceCommandObservationDashboard {

        return this.runtime.observeDashboard();

    }


}
