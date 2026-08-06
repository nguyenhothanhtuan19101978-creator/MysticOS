import type {
    DecisionIntelligenceCommandObservationDashboard
} from "./DecisionIntelligenceCommandObservationDashboard";

import type {
    DecisionIntelligenceCommandObservationDashboardRuntime
} from "./DecisionIntelligenceCommandObservationDashboardRuntime";


export interface DecisionIntelligenceCommandObservationDashboardRuntimeProvider {


    provideDashboard():
        DecisionIntelligenceCommandObservationDashboard;


}
