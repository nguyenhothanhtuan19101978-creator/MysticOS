/**
 * MysticOS Decision Intelligence Command Observation Adapter
 *
 * MCK-083.x
 *
 * Adapts Decision Intelligence Command
 * observation surface into consumer-readable state.
 *
 * MUST NOT:
 * - execute commands
 * - mutate decision state
 * - alter governance outcome
 */

import type {
    DecisionIntelligenceCommandObservationSurface
} from "./DecisionIntelligenceCommandObservationSurface";


export interface DecisionIntelligenceCommandObservationState {

    module:
        "DECISION_INTELLIGENCE_COMMAND_OBSERVATION";

    status:
        "AVAILABLE"
        | "UNAVAILABLE";

    evidenceId:
        string;

    observedAt:
        number;

}



export class DecisionIntelligenceCommandObservationAdapter {


    adapt(
        surface:
            DecisionIntelligenceCommandObservationSurface

    ):
        DecisionIntelligenceCommandObservationState {


        return {

            module:
                "DECISION_INTELLIGENCE_COMMAND_OBSERVATION",


            status:
                surface.available
                    ? "AVAILABLE"
                    : "UNAVAILABLE",


            evidenceId:
                surface.evidenceId,


            observedAt:
                surface.observedAt

        };

    }

}