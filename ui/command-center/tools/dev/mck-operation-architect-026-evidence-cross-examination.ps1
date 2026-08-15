# tools/dev/mck-operation-architect-026-evidence-cross-examination.ps1

Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-026 ==="
Write-Host "Evidence Cross-Examination Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/evidence"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/7] Create Evidence Contract"

@"
export type MysticOSEvidenceStatus =
    | "SUPPORTED"
    | "WEAK"
    | "CONTRADICTORY"
    | "STALE"
    | "INSUFFICIENT";

export interface MysticOSArchitectEvidence {

    evidenceId:string;

    sourceId:string;

    claim:string;

    observedValue:string;

    observedAt:number;

    confidence:number;

    status:MysticOSEvidenceStatus;

}

export interface MysticOSEvidenceExamination {

    examinationId:string;

    pairId:string;

    evidenceId:string;

    architectId:string;

    relevance:number;

    freshness:number;

    consistency:number;

    support:number;

    contradiction:number;

    reliability:number;

    conclusion:string;

    createdAt:number;

    sealed:boolean;

}
"@ | Out-File `
    "$root/MysticOSArchitectEvidence.ts" `
    -Encoding utf8

Write-Host "[2/7] Create Evidence Factory"

@"
import type {
    MysticOSArchitectEvidence
} from "./MysticOSArchitectEvidence";

export class MysticOSArchitectEvidenceFactory {

    create(
        evidenceId:string,
        sourceId:string,
        claim:string,
        observedValue:string,
        observedAt:number,
        confidence:number
    ):MysticOSArchitectEvidence {

        return {

            evidenceId,

            sourceId,

            claim,

            observedValue,

            observedAt,

            confidence:
                Math.max(
                    0,
                    Math.min(
                        100,
                        confidence
                    )
                ),

            status:
                "INSUFFICIENT"

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectEvidenceFactory.ts" `
    -Encoding utf8

Write-Host "[3/7] Create Examination Engine"

@"
import type {
    MysticOSArchitectEvidence,
    MysticOSEvidenceExamination
} from "./MysticOSArchitectEvidence";

export class MysticOSArchitectEvidenceCrossExamination {

    examine(
        pairId:string,
        architectId:string,
        evidence:MysticOSArchitectEvidence,
        relevance:number,
        freshness:number,
        consistency:number,
        support:number,
        contradiction:number,
        conclusion:string
    ):MysticOSEvidenceExamination {

        const bounded =
            (value:number) =>
                Math.max(
                    0,
                    Math.min(
                        100,
                        value
                    )
                );

        const r =
            bounded(relevance);

        const f =
            bounded(freshness);

        const c =
            bounded(consistency);

        const s =
            bounded(support);

        const x =
            bounded(contradiction);

        const reliability =
            Math.round(
                (
                    r +
                    f +
                    c +
                    s +
                    (100 - x)
                ) / 5
            );

        return {

            examinationId:
                evidence.evidenceId +
                "-" +
                architectId +
                "-" +
                Date.now(),

            pairId,

            evidenceId:
                evidence.evidenceId,

            architectId,

            relevance:r,

            freshness:f,

            consistency:c,

            support:s,

            contradiction:x,

            reliability,

            conclusion,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectEvidenceCrossExamination.ts" `
    -Encoding utf8

Write-Host "[4/7] Create Evidence Comparison"

@"
import type {
    MysticOSEvidenceExamination
} from "./MysticOSArchitectEvidence";

export interface MysticOSEvidenceComparison {

    evidenceId:string;

    architectA?:MysticOSEvidenceExamination;

    architectB?:MysticOSEvidenceExamination;

    reliabilityGap:number;

    agreement:boolean;

    contradictionDetected:boolean;

}

export class MysticOSArchitectEvidenceComparison {

    compare(
        evidenceId:string,
        architectA?:MysticOSEvidenceExamination,
        architectB?:MysticOSEvidenceExamination
    ):MysticOSEvidenceComparison {

        if (
            !architectA &&
            !architectB
        ){

            throw new Error(
                "At least one evidence examination is required."
            );

        }

        const reliabilityA =
            architectA?.reliability ?? 0;

        const reliabilityB =
            architectB?.reliability ?? 0;

        const reliabilityGap =
            Math.abs(
                reliabilityA -
                reliabilityB
            );

        const agreement =
            !!architectA &&
            !!architectB &&
            Math.abs(
                architectA.support -
                architectB.support
            ) <= 15 &&
            Math.abs(
                architectA.contradiction -
                architectB.contradiction
            ) <= 15;

        const contradictionDetected =
            !!architectA &&
            !!architectB &&
            (
                architectA.contradiction >= 60 ||
                architectB.contradiction >= 60
            );

        return {

            evidenceId,

            architectA,

            architectB,

            reliabilityGap,

            agreement,

            contradictionDetected

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectEvidenceComparison.ts" `
    -Encoding utf8

Write-Host "[5/7] Create Examination Registry"

@"
import type {
    MysticOSEvidenceExamination
} from "./MysticOSArchitectEvidence";

export class MysticOSArchitectEvidenceRegistry {

    private readonly examinations =
        new Map<
            string,
            MysticOSEvidenceExamination
        >();

    register(
        examination:MysticOSEvidenceExamination
    ){

        if (
            !examination.sealed
        ){

            throw new Error(
                "Only sealed evidence examinations may be registered."
            );

        }

        this.examinations.set(
            examination.examinationId,
            examination
        );

        return examination;

    }

    getByEvidence(
        evidenceId:string
    ){

        return [
            ...this.examinations.values()
        ].filter(
            examination =>
                examination.evidenceId ===
                evidenceId
        );

    }

    getByPair(
        pairId:string
    ){

        return [
            ...this.examinations.values()
        ].filter(
            examination =>
                examination.pairId ===
                pairId
        );

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectEvidenceRegistry.ts" `
    -Encoding utf8

Write-Host "[6/7] Create Evidence Gate"

@"
import type {
    MysticOSEvidenceExamination
} from "./MysticOSArchitectEvidence";

export interface MysticOSEvidenceGateResult {

    evidenceId:string;

    reliability:number;

    sufficient:boolean;

    contradictionDetected:boolean;

    requiresReview:boolean;

}

export class MysticOSArchitectEvidenceGate {

    evaluate(
        evidenceId:string,
        examinations:
            MysticOSEvidenceExamination[]
    ):MysticOSEvidenceGateResult {

        if (
            examinations.length === 0
        ){

            throw new Error(
                "Evidence gate requires at least one examination."
            );

        }

        const reliability =
            Math.round(
                examinations.reduce(
                    (
                        total,
                        examination
                    ) =>
                        total +
                        examination.reliability,
                    0
                ) /
                examinations.length
            );

        const contradictionDetected =
            examinations.some(
                examination =>
                    examination.contradiction >= 60
            );

        const sufficient =
            reliability >= 60 &&
            !(
                contradictionDetected &&
                reliability < 75
            );

        return {

            evidenceId,

            reliability,

            sufficient,

            contradictionDetected,

            requiresReview:
                contradictionDetected ||
                reliability < 60

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectEvidenceGate.ts" `
    -Encoding utf8

Write-Host "[7/7] Create Tests"

@"
import {
    MysticOSArchitectEvidenceFactory
} from "../MysticOSArchitectEvidenceFactory";

import {
    MysticOSArchitectEvidenceCrossExamination
} from "../MysticOSArchitectEvidenceCrossExamination";

import {
    MysticOSArchitectEvidenceComparison
} from "../MysticOSArchitectEvidenceComparison";

import {
    MysticOSArchitectEvidenceRegistry
} from "../MysticOSArchitectEvidenceRegistry";

import {
    MysticOSArchitectEvidenceGate
} from "../MysticOSArchitectEvidenceGate";

export function MysticOSArchitectEvidenceCrossExaminationTest(){

    const factory =
        new MysticOSArchitectEvidenceFactory();

    const examiner =
        new MysticOSArchitectEvidenceCrossExamination();

    const comparison =
        new MysticOSArchitectEvidenceComparison();

    const registry =
        new MysticOSArchitectEvidenceRegistry();

    const gate =
        new MysticOSArchitectEvidenceGate();

    const evidence =
        factory.create(

            "evidence-001",

            "worksheet-001",

            "Route demand increased.",

            "Demand increased by observed operational records.",

            Date.now(),

            85

        );

    const examinationA =
        examiner.examine(

            "pair-001",

            "architect-A",

            evidence,

            90,
            95,
            90,
            88,
            10,

            "Evidence strongly supports the primary hypothesis."

        );

    const examinationB =
        examiner.examine(

            "pair-001",

            "architect-B",

            evidence,

            88,
            95,
            86,
            60,
            35,

            "Evidence supports the claim but does not establish causation."

        );

    registry.register(
        examinationA
    );

    registry.register(
        examinationB
    );

    const result =
        comparison.compare(

            evidence.evidenceId,

            examinationA,

            examinationB

        );

    if (
        result.reliabilityGap < 0
    ){

        throw new Error(
            "Reliability gap cannot be negative."
        );

    }

    if (
        !result.architectA ||
        !result.architectB
    ){

        throw new Error(
            "Both architect examinations must be preserved."
        );

    }

    if (
        result.evidenceId !==
        evidence.evidenceId
    ){

        throw new Error(
            "Evidence comparison must preserve evidence identity."
        );

    }

    const gateResult =
        gate.evaluate(

            evidence.evidenceId,

            [
                examinationA,
                examinationB
            ]

        );

    if (
        gateResult.reliability < 0 ||
        gateResult.reliability > 100
    ){

        throw new Error(
            "Evidence reliability must remain within 0-100."
        );

    }

    if (
        registry.getByEvidence(
            evidence.evidenceId
        ).length !== 2
    ){

        throw new Error(
            "Both independent evidence examinations must be retained."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-026 PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectEvidenceCrossExamination.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-026 TypeScript validation failed."
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-026 Complete."
Write-Host ""