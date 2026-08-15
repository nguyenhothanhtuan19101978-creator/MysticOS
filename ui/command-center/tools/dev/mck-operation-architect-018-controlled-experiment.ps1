# tools/dev/mck-operation-architect-018-controlled-experiment.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-018 ==="
Write-Host "Architect Strategy Experimentation & Controlled Learning Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/experimentation"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/5] Create Experiment Contract"

@"
export type MysticOSArchitectExperimentStatus =
    | "PROPOSED"
    | "AUTHORIZED"
    | "RUNNING"
    | "COMPLETED"
    | "REJECTED"
    | "FAILED";

export interface MysticOSArchitectExperiment {

    experimentId:string;

    cycleId:string;

    objective:string;

    hypothesis:string;

    baselineAlignment:number;

    expectedImprovement:number;

    capabilities:string[];

    risk:
        "LOW"
        | "MEDIUM"
        | "HIGH";

    status:
        MysticOSArchitectExperimentStatus;

    governanceRequired:boolean;

    createdAt:number;

}
"@ | Out-File `
    "$root/MysticOSArchitectExperiment.ts" `
    -Encoding utf8

Write-Host "[2/5] Create Experiment Result"

@"
import type {
    MysticOSArchitectExperiment
} from "./MysticOSArchitectExperiment";

export interface MysticOSArchitectExperimentResult {

    experimentId:string;

    baselineAlignment:number;

    observedAlignment:number;

    improvement:number;

    hypothesisSupported:boolean;

    learningEligible:boolean;

    strategyCandidate:boolean;

    reason:string;

    completedAt:number;

}

export function evaluateExperiment(
    experiment:
        MysticOSArchitectExperiment,

    observedAlignment:number
):MysticOSArchitectExperimentResult {

    const improvement =
        observedAlignment -
        experiment.baselineAlignment;

    const hypothesisSupported =
        improvement >=
        experiment.expectedImprovement;

    const learningEligible =
        observedAlignment >= 70;

    const strategyCandidate =
        learningEligible &&
        hypothesisSupported;

    return {

        experimentId:
            experiment.experimentId,

        baselineAlignment:
            experiment.baselineAlignment,

        observedAlignment,

        improvement,

        hypothesisSupported,

        learningEligible,

        strategyCandidate,

        reason:
            strategyCandidate
                ? "Experiment produced sufficient evidence to become a strategy candidate."
                : learningEligible
                    ? "Experiment produced useful evidence but did not meet the improvement hypothesis."
                    : "Experiment did not produce sufficient reality alignment.",

        completedAt:
            Date.now()

    };

}
"@ | Out-File `
    "$root/MysticOSArchitectExperimentResult.ts" `
    -Encoding utf8

Write-Host "[3/5] Create Experiment Governance Gate"

@"
import type {
    MysticOSArchitectExperiment
} from "./MysticOSArchitectExperiment";

export interface MysticOSArchitectExperimentGovernanceDecision {

    experimentId:string;

    allowed:boolean;

    reason:string;

}

export class MysticOSArchitectExperimentGovernanceGate {

    evaluate(
        experiment:
            MysticOSArchitectExperiment
    ):MysticOSArchitectExperimentGovernanceDecision {

        if (
            experiment.risk ===
            "HIGH"
        ){

            return {

                experimentId:
                    experiment.experimentId,

                allowed:false,

                reason:
                    "High-risk experimentation requires external governance authorization."

            };

        }

        if (
            !experiment.governanceRequired
        ){

            return {

                experimentId:
                    experiment.experimentId,

                allowed:true,

                reason:
                    "Experiment is within autonomous experimentation boundary."

            };

        }

        return {

            experimentId:
                experiment.experimentId,

            allowed:false,

            reason:
                "Experiment requires explicit governance authorization."

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectExperimentGovernanceGate.ts" `
    -Encoding utf8

Write-Host "[4/5] Create Experiment Engine"

@"
import {
    MysticOSArchitectExperimentGovernanceGate
} from "./MysticOSArchitectExperimentGovernanceGate";

import type {
    MysticOSArchitectExperiment
} from "./MysticOSArchitectExperiment";

export class MysticOSArchitectExperimentEngine {

    private readonly governance:
        MysticOSArchitectExperimentGovernanceGate;

    constructor(){

        this.governance =
            new MysticOSArchitectExperimentGovernanceGate();

    }

    authorize(
        experiment:
            MysticOSArchitectExperiment
    ){

        const decision =
            this.governance.evaluate(
                experiment
            );

        if (
            !decision.allowed
        ){

            return {

                ...experiment,

                status:
                    "REJECTED" as const,

                governanceDecision:
                    decision

            };

        }

        return {

            ...experiment,

            status:
                "AUTHORIZED" as const,

            governanceDecision:
                decision

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectExperimentEngine.ts" `
    -Encoding utf8

Write-Host "[5/5] Create Experiment Test"

@"
import {
    MysticOSArchitectExperimentEngine
} from "../MysticOSArchitectExperimentEngine";

import {
    evaluateExperiment
} from "../MysticOSArchitectExperimentResult";

export function MysticOSArchitectExperimentTest(){

    const engine =
        new MysticOSArchitectExperimentEngine();

    const experiment = {

        experimentId:
            "experiment-001",

        cycleId:
            "cycle-001",

        objective:
            "Improve worksheet analysis reliability.",

        hypothesis:
            "Additional capability sequencing improves alignment.",

        baselineAlignment:
            60,

        expectedImprovement:
            10,

        capabilities:[
            "WORKSHEET_ANALYSIS",
            "CAPABILITY_GAP_DETECTION"
        ],

        risk:
            "LOW" as const,

        status:
            "PROPOSED" as const,

        governanceRequired:false,

        createdAt:
            Date.now()

    };

    const authorized =
        engine.authorize(
            experiment
        );

    if (
        authorized.status !==
        "AUTHORIZED"
    ){

        throw new Error(
            "Low-risk autonomous experiment should be authorized"
        );

    }

    const result =
        evaluateExperiment(
            experiment,
            80
        );

    if (
        !result.hypothesisSupported
    ){

        throw new Error(
            "Improvement above hypothesis must support experiment"
        );

    }

    if (
        !result.strategyCandidate
    ){

        throw new Error(
            "Strong experiment result should create strategy candidate"
        );

    }

    const failed =
        evaluateExperiment(
            experiment,
            50
        );

    if (
        failed.learningEligible
    ){

        throw new Error(
            "Low-alignment experiment must not become learning evidence"
        );

    }

    if (
        failed.strategyCandidate
    ){

        throw new Error(
            "Failed experiment must never become strategy candidate"
        );

    }

    const highRisk = {

        ...experiment,

        experimentId:
            "experiment-high-risk",

        risk:
            "HIGH" as const

    };

    const rejected =
        engine.authorize(
            highRisk
        );

    if (
        rejected.status !==
        "REJECTED"
    ){

        throw new Error(
            "High-risk autonomous experiment must be rejected"
        );

    }

    return
        "MysticOS Architect Controlled Experiment PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectExperiment.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-018 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-018 Complete"
Write-Host ""