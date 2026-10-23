import type {
    DecisionIntelligenceCommandObservationSurface
} from "./DecisionIntelligenceCommandObservationSurface";

export class DecisionIntelligenceCommandObservationSurfaceFactory {

    static create():
        DecisionIntelligenceCommandObservationSurface {

        return {

            module:
                "DECISION_INTELLIGENCE_COMMAND_OBSERVATION_SURFACE",

            available:
                true,

            commandReady:
                true,

            evidenceId:
                "decision-command-observation",

            observedAt:
                Date.now()

        };

    }

}
