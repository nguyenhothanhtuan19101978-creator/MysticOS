# tools/dev/mck-operation-architect-045-counterfactual-simulation.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-045 ==="
Write-Host "Counterfactual Architecture Simulation Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/simulation"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/8] Create Scenario Contract"

@"
export type MysticOSArchitectScenarioType =
    | "BASELINE"
    | "ALTERNATIVE"
    | "CONSERVATIVE"
    | "AGGRESSIVE";

export interface MysticOSArchitectCounterfactualScenario {

    scenarioId:string;

    pairId:string;

    capabilityId:string;

    proposalId:string;

    type:MysticOSArchitectScenarioType;

    strategy:string;

    assumptions:string[];

    predictedBenefits:number;

    predictedRisk:number;

    reversibility:number;

    confidence:number;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectCounterfactualScenario.ts" `
    -Encoding utf8

Write-Host "[2/8] Create Simulation Result"

@"
export interface MysticOSArchitectSimulationResult {

    simulationId:string;

    scenarioId:string;

    expectedValue:number;

    riskAdjustedValue:number;

    recommendation:
        "PREFERRED"
        | "VIABLE"
        | "REJECTED";

    explanation:string;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectSimulationResult.ts" `
    -Encoding utf8

Write-Host "[3/8] Create Simulation Engine"

@"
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
"@ | Out-File `
    "$root/MysticOSArchitectCounterfactualSimulationEngine.ts" `
    -Encoding utf8

Write-Host "[4/8] Create Scenario Boundary"

@"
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
"@ | Out-File `
    "$root/MysticOSArchitectScenarioBoundary.ts" `
    -Encoding utf8

Write-Host "[5/8] Create Deliberation Adapter"

@"
import type {
    MysticOSArchitectSimulationResult
} from "./MysticOSArchitectSimulationResult";

export interface MysticOSArchitectScenarioDeliberationContext {

    pairId:string;

    proposalId:string;

    preferredScenarioId:string | null;

    viableScenarioIds:string[];

    rejectedScenarioIds:string[];

    simulationIds:string[];

    sealed:boolean;

}

export class MysticOSArchitectScenarioDeliberationAdapter {

    create(
        pairId:string,
        proposalId:string,
        results:MysticOSArchitectSimulationResult[]
    ):MysticOSArchitectScenarioDeliberationContext {

        const ordered =
            [
                ...results
            ].sort(
                (
                    a,
                    b
                ) =>
                    b.riskAdjustedValue -
                    a.riskAdjustedValue
            );

        return {

            pairId,

            proposalId,

            preferredScenarioId:
                ordered.find(
                    result =>
                        result.recommendation ===
                        "PREFERRED"
                )?.scenarioId ??
                null,

            viableScenarioIds:
                ordered
                    .filter(
                        result =>
                            result.recommendation ===
                            "VIABLE"
                    )
                    .map(
                        result =>
                            result.scenarioId
                    ),

            rejectedScenarioIds:
                ordered
                    .filter(
                        result =>
                            result.recommendation ===
                            "REJECTED"
                    )
                    .map(
                        result =>
                            result.scenarioId
                    ),

            simulationIds:
                ordered.map(
                    result =>
                        result.simulationId
                ),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectScenarioDeliberationAdapter.ts" `
    -Encoding utf8

Write-Host "[6/8] Create Scenario Registry"

@"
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
"@ | Out-File `
    "$root/MysticOSArchitectScenarioRegistry.ts" `
    -Encoding utf8

Write-Host "[7/8] Create Tests"

@"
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
"@ | Out-File `
    "$root/tests/MysticOSArchitectCounterfactualSimulation.test.ts" `
    -Encoding utf8

Write-Host "[8/8] Build Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-045 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-045 Complete."
Write-Host ""