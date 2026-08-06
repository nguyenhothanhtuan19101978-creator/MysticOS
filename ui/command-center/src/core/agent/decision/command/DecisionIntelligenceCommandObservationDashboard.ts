import type {
    DecisionIntelligenceCommandObservationSurface
} from "./DecisionIntelligenceCommandObservationSurface";


export interface DecisionIntelligenceCommandObservationDashboard {

    readonly module:
        "DECISION_INTELLIGENCE_COMMAND_OBSERVATION_DASHBOARD";


    readonly evidenceId:
        string;


    readonly observedAt:
        number;


    readonly status:
        "AVAILABLE"
        | "UNAVAILABLE";

}
