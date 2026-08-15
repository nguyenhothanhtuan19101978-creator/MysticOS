import type {
    MysticOSArchitectCounterfactualScenario
} from "./MysticOSArchitectCounterfactualScenario";

import type {
    MysticOSArchitectSimulationResult
} from "./MysticOSArchitectSimulationResult";

export class MysticOSArchitectScenarioBoundary {

    validate(
        scenario:MysticOSArchitectCounterfactualScenario
    ){

        if (
            !scenario.sealed
        ){

            return {
                allowed:false,
                reason:
                    "Scenario must be sealed."
            };

        }

        if (
            scenario.pairId.length === 0 ||
            scenario.capabilityId.length === 0
        ){

            return {
                allowed:false,
                reason:
                    "Scenario identity is incomplete."
            };

        }

        if (
            scenario.predictedRisk < 0 ||
            scenario.predictedRisk > 100
        ){

            return {
                allowed:false,
                reason:
                    "Risk must remain within 0-100."
            };

        }

        if (
            scenario.confidence < 0 ||
            scenario.confidence > 100
        ){

            return {
                allowed:false,
                reason:
                    "Confidence must remain within 0-100."
            };

        }

        return {
            allowed:true,
            reason:
                "Scenario is structurally valid."
        };

    }

    canEnterDeliberation(
        result:MysticOSArchitectSimulationResult
    ){

        if (
            !result.sealed
        ){

            return false;

        }

        return (
            result.recommendation !==
            "REJECTED"
        );

    }

}
