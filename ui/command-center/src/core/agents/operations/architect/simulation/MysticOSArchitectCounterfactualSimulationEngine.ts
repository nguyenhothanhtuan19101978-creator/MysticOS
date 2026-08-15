import type {
    MysticOSArchitectCounterfactualScenario
} from "./MysticOSArchitectCounterfactualScenario";

import type {
    MysticOSArchitectSimulationResult
} from "./MysticOSArchitectSimulationResult";

export class MysticOSArchitectCounterfactualSimulationEngine {

    simulate(
        scenario:MysticOSArchitectCounterfactualScenario
    ):MysticOSArchitectSimulationResult {

        if (
            !scenario.sealed
        ){

            throw new Error(
                "Unsealed scenario cannot be simulated."
            );

        }

        const expectedValue =
            (
                scenario.predictedBenefits +
                scenario.reversibility
            ) / 2;

        const riskAdjustedValue =
            expectedValue *
            scenario.confidence /
            100 -
            scenario.predictedRisk;

        const recommendation =
            riskAdjustedValue >= 40
                ? "PREFERRED"
                : riskAdjustedValue >= 10
                    ? "VIABLE"
                    : "REJECTED";

        return {

            simulationId:
                scenario.scenarioId +
                "-simulation-" +
                Date.now(),

            scenarioId:
                scenario.scenarioId,

            expectedValue,

            riskAdjustedValue,

            recommendation,

            explanation:
                "Counterfactual result combines predicted benefit, reversibility, confidence, and risk.",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

    compare(
        results:MysticOSArchitectSimulationResult[]
    ){

        return [
            ...results
        ].sort(
            (
                a,
                b
            ) =>
                b.riskAdjustedValue -
                a.riskAdjustedValue
        );

    }

}
