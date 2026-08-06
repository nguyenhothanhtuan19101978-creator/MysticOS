import type {
    DecisionIntelligenceCommandObservationDashboard
} from "./DecisionIntelligenceCommandObservationDashboard";

import type {
    DecisionIntelligenceCommandObservationDashboardIntegration
} from "./DecisionIntelligenceCommandObservationDashboardIntegration";

import type {
    DecisionIntelligenceCommandObservationSurface
} from "./DecisionIntelligenceCommandObservationSurface";


export class DecisionIntelligenceCommandObservationDashboardService
    implements DecisionIntelligenceCommandObservationDashboardIntegration {


    constructor(
        private readonly surface:
            DecisionIntelligenceCommandObservationSurface
    ) {}


    observeDashboard():
        DecisionIntelligenceCommandObservationDashboard {

        const observation =
            this.surface.observe();


        return {

            module:
                "DECISION_INTELLIGENCE_COMMAND_OBSERVATION_DASHBOARD",


            evidenceId:
                observation.evidenceId,


            observedAt:
                observation.observedAt,


            status:
                "AVAILABLE"

        };

    }

}
