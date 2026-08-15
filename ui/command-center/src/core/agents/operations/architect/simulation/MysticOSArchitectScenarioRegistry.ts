import type {
    MysticOSArchitectCounterfactualScenario
} from "./MysticOSArchitectCounterfactualScenario";

import type {
    MysticOSArchitectSimulationResult
} from "./MysticOSArchitectSimulationResult";

export class MysticOSArchitectScenarioRegistry {

    private readonly scenarios =
        new Map<
            string,
            MysticOSArchitectCounterfactualScenario
        >();

    private readonly results =
        new Map<
            string,
            MysticOSArchitectSimulationResult
        >();

    registerScenario(
        scenario:MysticOSArchitectCounterfactualScenario
    ){

        if (
            !scenario.sealed
        ){

            throw new Error(
                "Only sealed scenarios may be registered."
            );

        }

        this.scenarios.set(
            scenario.scenarioId,
            scenario
        );

        return scenario;

    }

    registerResult(
        result:MysticOSArchitectSimulationResult
    ){

        if (
            !result.sealed
        ){

            throw new Error(
                "Only sealed simulation results may be registered."
            );

        }

        this.results.set(
            result.simulationId,
            result
        );

        return result;

    }

    getForProposal(
        proposalId:string
    ){

        return [
            ...this.scenarios.values()
        ].filter(
            scenario =>
                scenario.proposalId ===
                proposalId
        );

    }

    getResultsForScenario(
        scenarioId:string
    ){

        return [
            ...this.results.values()
        ].filter(
            result =>
                result.scenarioId ===
                scenarioId
        );

    }

}
