Write-Host ""
Write-Host "=== MCK-OPERATION-AGENT-037 ==="
Write-Host "Operational Agent Capability Gap & Improvement Recommendation Layer"
Write-Host ""

$root = "src/core/agents/operations/improvement"

New-Item `
    -ItemType Directory `
    -Force `
    -Path "$root/tests" | Out-Null

Write-Host "[1/6] Create Capability Gap Contract"

@"
export interface OperationalCapabilityGap {

    gapId:string;

    capability:string;

    severity:
        | "CRITICAL"
        | "HIGH"
        | "MEDIUM"
        | "LOW";

    description:string;

}
"@ | Out-File `
    "$root/OperationalCapabilityGap.ts" `
    -Encoding utf8

Write-Host "[2/6] Create Improvement Evidence Contract"

@"
export interface OperationalImprovementEvidence {

    evidenceId:string;

    source:string;

    observation:string;

    confidence:number;

}
"@ | Out-File `
    "$root/OperationalImprovementEvidence.ts" `
    -Encoding utf8

Write-Host "[3/6] Create Improvement Recommendation Contract"

@"
export interface OperationalImprovementRecommendation {

    recommendationId:string;

    targetCapability:string;

    rationale:string;

    priority:
        | "CRITICAL"
        | "HIGH"
        | "MEDIUM"
        | "LOW";

    expectedImpact:number;

    governanceRequired:boolean;

}
"@ | Out-File `
    "$root/OperationalImprovementRecommendation.ts" `
    -Encoding utf8

Write-Host "[4/6] Create Improvement Context Contract"

@"
import type {
    OperationalCapabilityGap
} from "./OperationalCapabilityGap";

import type {
    OperationalImprovementEvidence
} from "./OperationalImprovementEvidence";

export interface OperationalImprovementContext {

    agentId:string;

    capabilities:string[];

    gaps:OperationalCapabilityGap[];

    evidence:OperationalImprovementEvidence[];

}
"@ | Out-File `
    "$root/OperationalImprovementContext.ts" `
    -Encoding utf8

Write-Host "[5/6] Create Capability Gap Engine"

@"
import type {
    OperationalCapabilityGap
} from "./OperationalCapabilityGap";

export class OperationalCapabilityGapEngine {

    detect(
        capabilities:string[]
    ):OperationalCapabilityGap[] {

        const gaps:OperationalCapabilityGap[] = [];

        if (
            !capabilities.includes(
                "CROSS_WORKSHEET_CORRELATION"
            )
        ) {

            gaps.push({

                gapId:
                    "gap-cross-worksheet-correlation",

                capability:
                    "CROSS_WORKSHEET_CORRELATION",

                severity:
                    "HIGH",

                description:
                    "Agent cannot yet correlate operational data across worksheets."

            });

        }

        if (
            !capabilities.includes(
                "ANOMALY_DETECTION"
            )
        ) {

            gaps.push({

                gapId:
                    "gap-anomaly-detection",

                capability:
                    "ANOMALY_DETECTION",

                severity:
                    "MEDIUM",

                description:
                    "Agent lacks operational anomaly detection capability."

            });

        }

        return gaps;

    }

}
"@ | Out-File `
    "$root/OperationalCapabilityGapEngine.ts" `
    -Encoding utf8

Write-Host "[6/6] Create Capability Gap Test"

@"
import {
    OperationalCapabilityGapEngine
} from "../OperationalCapabilityGapEngine";

export function OperationalCapabilityGapTest(){

    const engine =
        new OperationalCapabilityGapEngine();

    const gaps =
        engine.detect([
            "WORKSHEET_INTELLIGENCE_INGESTION",
            "WORKSHEET_SEMANTIC_INTERPRETATION"
        ]);

    const correlationGap =
        gaps.find(
            gap =>
                gap.capability ===
                "CROSS_WORKSHEET_CORRELATION"
        );

    if (
        !correlationGap
    ) {

        throw new Error(
            "Cross worksheet correlation gap not detected"
        );

    }

    if (
        correlationGap.severity !==
        "HIGH"
    ) {

        throw new Error(
            "Correlation gap severity invalid"
        );

    }

    const anomalyGap =
        gaps.find(
            gap =>
                gap.capability ===
                "ANOMALY_DETECTION"
        );

    if (
        !anomalyGap
    ) {

        throw new Error(
            "Anomaly detection gap not detected"
        );

    }

    if (
        anomalyGap.severity !==
        "MEDIUM"
    ) {

        throw new Error(
            "Anomaly detection gap severity invalid"
        );

    }

    const complete =
        engine.detect([
            "WORKSHEET_INTELLIGENCE_INGESTION",
            "WORKSHEET_SEMANTIC_INTERPRETATION",
            "CROSS_WORKSHEET_CORRELATION",
            "ANOMALY_DETECTION"
        ]);

    if (
        complete.length !== 0
    ) {

        throw new Error(
            "Complete capability inventory produced unexpected gaps"
        );

    }

    return
        "Operational Capability Gap Intelligence PASS";

}
"@ | Out-File `
    "$root/tests/OperationalCapabilityGap.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-AGENT-037 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-AGENT-037 Complete"
Write-Host ""