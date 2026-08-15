# tools/dev/mck-operation-architect-054-adversarial-reasoning.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-054 ==="
Write-Host "Dual Architect Adversarial Reasoning & Dissent Engine"
Write-Host ""

$root = "src/core/agents/operations/architect/adversarial"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/8] Create Architect Role Contract"

@"
export type MysticOSArchitectAdversarialRole =
    | "ADVOCATE"
    | "CHALLENGER";

export interface MysticOSArchitectAdversarialIdentity {

    architectId:string;

    pairId:string;

    role:MysticOSArchitectAdversarialRole;

    objective:string;

    authorityLevel:"NON_AUTHORITATIVE";

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectAdversarialIdentity.ts" `
    -Encoding utf8

Write-Host "[2/8] Create Argument Contract"

@"
export interface MysticOSArchitectArgument {

    argumentId:string;

    pairId:string;

    architectId:string;

    role:
        "ADVOCATE"
        | "CHALLENGER";

    proposition:string;

    supportingEvidenceIds:string[];

    assumptions:string[];

    risks:string[];

    confidence:number;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectArgument.ts" `
    -Encoding utf8

Write-Host "[3/8] Create Dissent Contract"

@"
export type MysticOSArchitectDissentSeverity =
    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL";

export interface MysticOSArchitectDissent {

    dissentId:string;

    pairId:string;

    propositionId:string;

    advocateArgumentId:string;

    challengerArgumentId:string;

    severity:MysticOSArchitectDissentSeverity;

    conflict:string;

    counterexample:string;

    evidenceIds:string[];

    unresolved:boolean;

    requiresArbitration:boolean;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectDissent.ts" `
    -Encoding utf8

Write-Host "[4/8] Create Adversarial Engine"

@"
import type {
    MysticOSArchitectArgument
} from "./MysticOSArchitectArgument";

import type {
    MysticOSArchitectDissent,
    MysticOSArchitectDissentSeverity
} from "./MysticOSArchitectDissent";

export class MysticOSArchitectAdversarialReasoningEngine {

    analyze(
        advocate:MysticOSArchitectArgument,
        challenger:MysticOSArchitectArgument,
        propositionId:string
    ):MysticOSArchitectDissent {

        if (
            advocate.pairId !==
            challenger.pairId
        ){

            throw new Error(
                "Architect arguments must belong to the same pair."
            );

        }

        if (
            advocate.role !==
            "ADVOCATE"
        ){

            throw new Error(
                "First argument must belong to ADVOCATE."
            );

        }

        if (
            challenger.role !==
            "CHALLENGER"
        ){

            throw new Error(
                "Second argument must belong to CHALLENGER."
            );

        }

        const assumptionConflict =
            advocate.assumptions.some(
                assumption =>
                    challenger.risks.includes(
                        assumption
                    )
            );

        const evidenceConflict =
            advocate.supportingEvidenceIds.some(
                evidence =>
                    !challenger.supportingEvidenceIds.includes(
                        evidence
                    )
            );

        const conflictDetected =
            assumptionConflict ||
            evidenceConflict ||
            challenger.risks.length >
            0;

        let severity:
            MysticOSArchitectDissentSeverity;

        if (
            !conflictDetected
        ){

            severity =
                "LOW";

        }
        else if (
            challenger.risks.length >=
            3
        ){

            severity =
                "CRITICAL";

        }
        else if (
            challenger.risks.length >=
            2
        ){

            severity =
                "HIGH";

        }
        else {

            severity =
                "MEDIUM";

        }

        const unresolved =
            severity !==
            "LOW";

        return {

            dissentId:
                propositionId +
                "-dissent-" +
                Date.now(),

            pairId:
                advocate.pairId,

            propositionId,

            advocateArgumentId:
                advocate.argumentId,

            challengerArgumentId:
                challenger.argumentId,

            severity,

            conflict:
                conflictDetected
                    ? "Advocate proposition contains assumptions or risks challenged by the opposing architect."
                    : "No material conflict detected.",

            counterexample:
                challenger.risks.length > 0
                    ? challenger.risks.join(
                        " | "
                    )
                    : "No counterexample identified.",

            evidenceIds:
                [
                    ...advocate.supportingEvidenceIds,
                    ...challenger.supportingEvidenceIds
                ],

            unresolved,

            requiresArbitration:
                severity ===
                "HIGH" ||
                severity ===
                "CRITICAL",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectAdversarialReasoningEngine.ts" `
    -Encoding utf8

Write-Host "[5/8] Create Dissent Boundary"

@"
import type {
    MysticOSArchitectDissent
} from "./MysticOSArchitectDissent";

export class MysticOSArchitectDissentBoundary {

    validate(
        dissent:MysticOSArchitectDissent
    ){

        if (
            !dissent.sealed
        ){

            return {

                allowed:false,

                reason:
                    "Unsealed dissent cannot enter governance."

            };

        }

        if (
            dissent.severity ===
            "CRITICAL"
        ){

            return {

                allowed:true,

                reason:
                    "Critical dissent must be escalated to constitutional arbitration."

            };

        }

        return {

            allowed:true,

            reason:
                "Dissent is valid non-authoritative evidence."

        };

    }

    canAutoResolve(
        dissent:MysticOSArchitectDissent
    ){

        return (
            dissent.severity ===
            "LOW" ||
            dissent.severity ===
            "MEDIUM"
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectDissentBoundary.ts" `
    -Encoding utf8

Write-Host "[6/8] Create Dissent Registry"

@"
import type {
    MysticOSArchitectDissent
} from "./MysticOSArchitectDissent";

export class MysticOSArchitectDissentRegistry {

    private readonly dissents =
        new Map<
            string,
            MysticOSArchitectDissent
        >();

    register(
        dissent:MysticOSArchitectDissent
    ){

        if (
            !dissent.sealed
        ){

            throw new Error(
                "Only sealed dissent may be registered."
            );

        }

        this.dissents.set(
            dissent.dissentId,
            dissent
        );

        return dissent;

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.dissents.values()
        ].filter(
            dissent =>
                dissent.pairId ===
                pairId
        );

    }

    getUnresolved(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            dissent =>
                dissent.unresolved
        );

    }

    getArbitrationRequired(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            dissent =>
                dissent.requiresArbitration
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectDissentRegistry.ts" `
    -Encoding utf8

Write-Host "[7/8] Create Pair Adversarial Summary"

@"
import type {
    MysticOSArchitectDissent
} from "./MysticOSArchitectDissent";

export interface MysticOSArchitectAdversarialSummary {

    pairId:string;

    totalDissents:number;

    unresolved:number;

    arbitrationRequired:number;

    critical:number;

    high:number;

    medium:number;

    low:number;

    requiresConstitutionalReview:boolean;

}

export class MysticOSArchitectAdversarialSummaryAdapter {

    summarize(
        pairId:string,
        dissents:MysticOSArchitectDissent[]
    ):MysticOSArchitectAdversarialSummary {

        const relevant =
            dissents.filter(
                dissent =>
                    dissent.pairId ===
                    pairId
            );

        const critical =
            relevant.filter(
                dissent =>
                    dissent.severity ===
                    "CRITICAL"
            ).length;

        const high =
            relevant.filter(
                dissent =>
                    dissent.severity ===
                    "HIGH"
            ).length;

        const medium =
            relevant.filter(
                dissent =>
                    dissent.severity ===
                    "MEDIUM"
            ).length;

        const low =
            relevant.filter(
                dissent =>
                    dissent.severity ===
                    "LOW"
            ).length;

        return {

            pairId,

            totalDissents:
                relevant.length,

            unresolved:
                relevant.filter(
                    dissent =>
                        dissent.unresolved
                ).length,

            arbitrationRequired:
                relevant.filter(
                    dissent =>
                        dissent.requiresArbitration
                ).length,

            critical,

            high,

            medium,

            low,

            requiresConstitutionalReview:
                critical >
                0 ||
                high >
                0

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectAdversarialSummaryAdapter.ts" `
    -Encoding utf8

Write-Host "[8/8] Create Tests"

@"
import {
    MysticOSArchitectAdversarialReasoningEngine
} from "../MysticOSArchitectAdversarialReasoningEngine";

import {
    MysticOSArchitectDissentBoundary
} from "../MysticOSArchitectDissentBoundary";

import {
    MysticOSArchitectDissentRegistry
} from "../MysticOSArchitectDissentRegistry";

import {
    MysticOSArchitectAdversarialSummaryAdapter
} from "../MysticOSArchitectAdversarialSummaryAdapter";

export function MysticOSArchitectAdversarialReasoningTest(){

    const engine =
        new MysticOSArchitectAdversarialReasoningEngine();

    const boundary =
        new MysticOSArchitectDissentBoundary();

    const registry =
        new MysticOSArchitectDissentRegistry();

    const advocate = {

        argumentId:
            "argument-a-001",

        pairId:
            "pair-001",

        architectId:
            "architect-a",

        role:
            "ADVOCATE" as const,

        proposition:
            "Use staged operational rollout.",

        supportingEvidenceIds:
            [
                "evidence-001",
                "evidence-002"
            ],

        assumptions:
            [
                "rollback-capability-exists"
            ],

        risks:[],

        confidence:
            88,

        createdAt:
            Date.now(),

        sealed:true

    };

    const challenger = {

        argumentId:
            "argument-b-001",

        pairId:
            "pair-001",

        architectId:
            "architect-b",

        role:
            "CHALLENGER" as const,

        proposition:
            "The staged rollout may fail if rollback capability is incomplete.",

        supportingEvidenceIds:
            [
                "evidence-003"
            ],

        assumptions:[],

        risks:
            [
                "rollback-capability-exists",
                "insufficient-observability",
                "unknown-runtime-load"
            ],

        confidence:
            91,

        createdAt:
            Date.now(),

        sealed:true

    };

    const dissent =
        engine.analyze(
            advocate,
            challenger,
            "proposal-001"
        );

    registry.register(
        dissent
    );

    if (
        dissent.severity !==
        "CRITICAL"
    ){

        throw new Error(
            "Three material challenger risks should produce CRITICAL dissent."
        );

    }

    if (
        !dissent.requiresArbitration
    ){

        throw new Error(
            "Critical dissent must require arbitration."
        );

    }

    if (
        !dissent.unresolved
    ){

        throw new Error(
            "Critical dissent must remain unresolved."
        );

    }

    if (
        !boundary.validate(
            dissent
        ).allowed
    ){

        throw new Error(
            "Valid dissent must enter governance."
        );

    }

    if (
        boundary.canAutoResolve(
            dissent
        )
    ){

        throw new Error(
            "Critical dissent cannot be auto-resolved."
        );

    }

    const summaryAdapter =
        new MysticOSArchitectAdversarialSummaryAdapter();

    const summary =
        summaryAdapter.summarize(
            "pair-001",
            registry.getForPair(
                "pair-001"
            )
        );

    if (
        summary.totalDissents !==
        1
    ){

        throw new Error(
            "Dissent count is incorrect."
        );

    }

    if (
        summary.critical !==
        1
    ){

        throw new Error(
            "Critical dissent count is incorrect."
        );

    }

    if (
        summary.arbitrationRequired !==
        1
    ){

        throw new Error(
            "Arbitration count is incorrect."
        );

    }

    if (
        !summary.requiresConstitutionalReview
    ){

        throw new Error(
            "Critical dissent must require constitutional review."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-054 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectAdversarialReasoning.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[VALIDATION] TypeScript"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-054"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-054 Complete."
Write-Host ""