import type {
    FounderObservation,
    FounderAwarenessContext
} from "./FounderAwarenessContract";


export class FounderObservationIntelligenceEngine {


    analyze(
        observations: FounderObservation[]
    ): FounderAwarenessContext {


        return {

            observations: [
                ...observations
            ],

            generatedAt:
                Date.now(),

            authority:
                "FOUNDER"
        };
    }


    hasCriticalRisk(
        context: FounderAwarenessContext
    ): boolean {


        return context.observations.some(
            observation =>
                observation.severity ===
                "CRITICAL"
        );
    }
}