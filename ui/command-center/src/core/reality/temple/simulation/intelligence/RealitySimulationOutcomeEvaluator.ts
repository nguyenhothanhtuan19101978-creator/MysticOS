import type {
    RealitySimulationOutcome,
    RealitySimulationScenario
} from "./RealitySimulationIntelligenceContract";


export class RealitySimulationOutcomeEvaluator {

    evaluate(
        scenario: RealitySimulationScenario
    ): RealitySimulationOutcome {

        return {
            scenarioId: scenario.id,
            score: 0.5,
            risks: [],
            benefits: []
        };
    }

}
