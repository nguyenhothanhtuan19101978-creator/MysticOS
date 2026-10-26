import {
    RealitySimulationScenarioAnalyzer
} from "./RealitySimulationScenarioAnalyzer";

import {
    RealitySimulationOutcomeEvaluator
} from "./RealitySimulationOutcomeEvaluator";

import {
    RealitySimulationConfidenceModel
} from "./RealitySimulationConfidenceModel";


export class RealitySimulationIntelligenceService {

    private analyzer =
        new RealitySimulationScenarioAnalyzer();

    private evaluator =
        new RealitySimulationOutcomeEvaluator();

    private confidence =
        new RealitySimulationConfidenceModel();


analyzeScenario(scenario: Parameters<RealitySimulationScenarioAnalyzer["analyze"]>[0]) {

        const analysis =
            this.analyzer.analyze(scenario);

        const outcome =
            this.evaluator.evaluate(scenario);

        return {
            outcome,
            confidence:
                this.confidence.calculate(
                    analysis.complexity
                )
        };

    }

}
