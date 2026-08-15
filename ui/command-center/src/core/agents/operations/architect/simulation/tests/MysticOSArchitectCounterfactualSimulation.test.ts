import {
    MysticOSArchitectCounterfactualSimulationEngine
} from "../MysticOSArchitectCounterfactualSimulationEngine";

import {
    MysticOSArchitectScenarioBoundary
} from "../MysticOSArchitectScenarioBoundary";

import {
    MysticOSArchitectScenarioDeliberationAdapter
} from "../MysticOSArchitectScenarioDeliberationAdapter";

import {
    MysticOSArchitectScenarioRegistry
} from "../MysticOSArchitectScenarioRegistry";

export function MysticOSArchitectCounterfactualSimulationTest(){

    const engine =
        new MysticOSArchitectCounterfactualSimulationEngine();

    const boundary =
        new MysticOSArchitectScenarioBoundary();

    const adapter =
        new MysticOSArchitectScenarioDeliberationAdapter();

    const registry =
        new MysticOSArchitectScenarioRegistry();

    const scenarios = [

        {

            scenarioId:
                "scenario-conservative",

            pairId:
                "pair-001",

            capabilityId:
                "reasoning",

            proposalId:
                "proposal-001",

            type:
                "CONSERVATIVE" as const,

            strategy:
                "Increase verification before capability mutation.",

            assumptions:
                [
                    "Existing architecture remains stable."
                ],

            predictedBenefits:
                80,

            predictedRisk:
                15,

            reversibility:
                95,

            confidence:
                90,

            createdAt:
                Date.now(),

            sealed:true

        },

        {

            scenarioId:
                "scenario-aggressive",

            pairId:
                "pair-001",

            capabilityId:
                "reasoning",

            proposalId:
                "proposal-001",

            type:
                "AGGRESSIVE" as const,

            strategy:
                "Execute capability change immediately.",

            assumptions:
                [
                    "Historical regression risk will not repeat."
                ],

            predictedBenefits:
                95,

            predictedRisk:
                80,

            reversibility:
                20,

            confidence:
                70,

            createdAt:
                Date.now(),

            sealed:true

        }

    ];

    for (
        const scenario
        of scenarios
    ){

        const validation =
            boundary.validate(
                scenario
            );

        if (
            !validation.allowed
        ){

            throw new Error(
                "Valid counterfactual scenario was rejected."
            );

        }

        registry.registerScenario(
            scenario
        );

    }

    const conservative =
        engine.simulate(
            scenarios[0]
        );

    const aggressive =
        engine.simulate(
            scenarios[1]
        );

    registry.registerResult(
        conservative
    );

    registry.registerResult(
        aggressive
    );

    if (
        conservative.recommendation !==
        "PREFERRED"
    ){

        throw new Error(
            "Low-risk high-reversibility strategy must be preferred."
        );

    }

    if (
        aggressive.riskAdjustedValue >=
        conservative.riskAdjustedValue
    ){

        throw new Error(
            "High-risk aggressive strategy must not outrank the conservative scenario."
        );

    }

    const ordered =
        engine.compare(
            [
                conservative,
                aggressive
            ]
        );

    if (
        ordered[0].scenarioId !==
        "scenario-conservative"
    ){

        throw new Error(
            "Scenario ranking failed."
        );

    }

    if (
        !boundary.canEnterDeliberation(
            conservative
        )
    ){

        throw new Error(
            "Preferred scenario must enter dual deliberation."
        );

    }

    const context =
        adapter.create(
            "pair-001",
            "proposal-001",
            ordered
        );

    if (
        context.preferredScenarioId !==
        "scenario-conservative"
    ){

        throw new Error(
            "Deliberation context must identify preferred scenario."
        );

    }

    if (
        context.simulationIds.length !==
        2
    ){

        throw new Error(
            "Deliberation context must retain all simulation evidence."
        );

    }

    const proposalScenarios =
        registry.getForProposal(
            "proposal-001"
        );

    if (
        proposalScenarios.length !==
        2
    ){

        throw new Error(
            "Scenario registry must isolate proposal scenarios."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-045 PASS";

}
