import type {
    RealitySimulationScenario
} from "./RealitySimulationIntelligenceContract";


export class RealitySimulationScenarioAnalyzer {

    analyze(
        scenario: RealitySimulationScenario
    ): {
        complexity: number;
        factors: string[];
    } {

        const factors = Object.keys(
            scenario.parameters
        );

        return {
            complexity: factors.length,
            factors
        };
    }

}
