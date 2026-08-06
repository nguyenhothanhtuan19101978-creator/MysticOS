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

    private readonly surface:
        DecisionIntelligenceCommandObservationSurface;

    constructor(
        surface:
            DecisionIntelligenceCommandObservationSurface
    ) {

        this.surface =
            surface;

    }

    observeDashboard():
        DecisionIntelligenceCommandObservationDashboard {

        return {

            module:
                "DECISION_INTELLIGENCE_COMMAND_OBSERVATION_DASHBOARD",

            evidenceId:
                this.surface.evidenceId,

            observedAt:
                this.surface.observedAt,

            status:
                this.surface.available
                    ? "AVAILABLE"
                    : "UNAVAILABLE"

        };

    }

}