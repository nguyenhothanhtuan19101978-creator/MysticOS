/**
 * MysticOS Decision Intelligence Command Observation Dashboard Adapter
 *
 * MCK-083.x
 *
 * Adapts Decision Intelligence Command Observation
 * into dashboard-readable state.
 *
 * MUST NOT:
 * - execute commands
 * - mutate decision state
 * - bypass governance
 */

import type {
    DecisionIntelligenceCommandObservationState
} from "./DecisionIntelligenceCommandObservationAdapter";


export interface DecisionIntelligenceCommandObservationDashboardState {

    module:
        "DECISION_INTELLIGENCE_COMMAND_DASHBOARD";

    health:
        "HEALTHY"
        | "DEGRADED";

    status:
        "AVAILABLE"
        | "UNAVAILABLE";

    evidenceId:
        string;

    lastObserved:
        number;

}



export class DecisionIntelligenceCommandObservationDashboardAdapter {


    adapt(
        state:
            DecisionIntelligenceCommandObservationState

    ):
        DecisionIntelligenceCommandObservationDashboardState {


        return {

            module:
                "DECISION_INTELLIGENCE_COMMAND_DASHBOARD",

            health:
                state.status === "AVAILABLE"
                    ? "HEALTHY"
                    : "DEGRADED",

            status:
                state.status,

            evidenceId:
                state.evidenceId,

            lastObserved:
                state.observedAt

        };

    }

}