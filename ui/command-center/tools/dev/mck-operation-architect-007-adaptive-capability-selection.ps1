Write-Host ""
Write-Host "=== MCK-OPERATION-ARCHITECT-007 ==="
Write-Host "Adaptive Capability Selection Layer"
Write-Host ""

$root = "src/core/agents/operations/architect/selection"

New-Item -ItemType Directory -Force -Path "$root/tests" | Out-Null

Write-Host "[1/5] Create Capability Selection Contract"

@"
import type {
    MysticOSArchitectCapabilityId
} from "../capabilities/MysticOSArchitectCapabilityId";

export interface MysticOSArchitectCapabilitySelection {

    cycleId:string;

    selectedCapabilities:
        MysticOSArchitectCapabilityId[];

    reasoningBasis:string[];

    confidence:number;

}
"@ | Out-File `
    "$root/MysticOSArchitectCapabilitySelection.ts" `
    -Encoding utf8

Write-Host "[2/5] Create Selection Context"

@"
import type {
    MysticOSArchitectReasoningInsight
} from "../reasoning/MysticOSArchitectReasoningInsight";

export interface MysticOSArchitectCapabilitySelectionContext {

    cycleId:string;

    insight:
        MysticOSArchitectReasoningInsight;

    governanceDecision?:
        | "ALLOW"
        | "REVIEW"
        | "BLOCK";

}
"@ | Out-File `
    "$root/MysticOSArchitectCapabilitySelectionContext.ts" `
    -Encoding utf8

Write-Host "[3/5] Create Adaptive Selection Engine"

@"
import type {
    MysticOSArchitectCapabilityId
} from "../capabilities/MysticOSArchitectCapabilityId";

import type {
    MysticOSArchitectCapabilitySelection
} from "./MysticOSArchitectCapabilitySelection";

import type {
    MysticOSArchitectCapabilitySelectionContext
} from "./MysticOSArchitectCapabilitySelectionContext";

export class MysticOSArchitectAdaptiveCapabilitySelector {

    select(
        context:
            MysticOSArchitectCapabilitySelectionContext
    ):MysticOSArchitectCapabilitySelection {

        const selected:
            MysticOSArchitectCapabilityId[] = [

            "WORKSHEET_INGESTION",
            "WORKSHEET_SEMANTIC_INTERPRETATION"

        ];

        const reasoningBasis:string[] = [
            ...context.insight.patterns
        ];

        const recommendations =
            context.insight.recommendations
                .join(" ")
                .toLowerCase();

        if (
            recommendations.includes("gap") ||
            recommendations.includes("capability")
        ){

            selected.push(
                "CAPABILITY_GAP_DETECTION"
            );

        }

        if (
            recommendations.includes("execution") ||
            recommendations.includes("impact") ||
            context.insight.confidence >= 60
        ){

            selected.push(
                "IMPROVEMENT_IMPACT_PREDICTION"
            );

        }

        /*
         * Governance and execution capabilities are deliberately
         * excluded from adaptive selection here.
         *
         * They can only be introduced after the dedicated
         * governance boundary has produced ALLOW.
         */

        if (
            context.governanceDecision ===
            "ALLOW"
        ){

            selected.push(
                "UPGRADE_GOVERNANCE",
                "UPGRADE_EXECUTION_BOUNDARY",
                "UPGRADE_VERIFICATION",
                "REALITY_FEEDBACK"
            );

        }

        return {

            cycleId:
                context.cycleId,

            selectedCapabilities:
                [...new Set(selected)],

            reasoningBasis,

            confidence:
                context.insight.confidence

        };

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectAdaptiveCapabilitySelector.ts" `
    -Encoding utf8

Write-Host "[4/5] Create Selection Adapter"

@"
import {
    MysticOSArchitectAdaptiveCapabilitySelector
} from "./MysticOSArchitectAdaptiveCapabilitySelector";

import type {
    MysticOSArchitectReasoningInsight
} from "../reasoning/MysticOSArchitectReasoningInsight";

export class MysticOSArchitectCapabilitySelectionAdapter {

    private readonly selector:
        MysticOSArchitectAdaptiveCapabilitySelector;

    constructor(){

        this.selector =
            new MysticOSArchitectAdaptiveCapabilitySelector();

    }

    select(
        cycleId:string,
        insight:
            MysticOSArchitectReasoningInsight,
        governanceDecision?:
            "ALLOW" |
            "REVIEW" |
            "BLOCK"
    ){

        return this.selector.select({

            cycleId,

            insight,

            governanceDecision

        });

    }

}
"@ | Out-File `
    "$root/MysticOSArchitectCapabilitySelectionAdapter.ts" `
    -Encoding utf8

Write-Host "[5/5] Create Selection Test"

@"
import {
    MysticOSArchitectAdaptiveCapabilitySelector
} from "../MysticOSArchitectAdaptiveCapabilitySelector";

export function MysticOSArchitectAdaptiveCapabilitySelectionTest(){

    const selector =
        new MysticOSArchitectAdaptiveCapabilitySelector();

    const insight = {

        insightId:
            "insight-001",

        cycleId:
            "cycle-001",

        sourceExperienceIds:[
            "experience-001"
        ],

        patterns:[
            "Previous cycles contain verified successful outcomes.",
            "Previous cycles contain governance or execution halts."
        ],

        recommendations:[
            "Reuse verified execution patterns as candidate evidence.",
            "Inspect historical halt causes before recommending execution."
        ],

        confidence:80,

        timestamp:
            Date.now()

    };

    const review =
        selector.select({

            cycleId:
                "cycle-review",

            insight,

            governanceDecision:
                "REVIEW"

        });

    if (
        review.selectedCapabilities.includes(
            "UPGRADE_EXECUTION_BOUNDARY"
        )
    ){

        throw new Error(
            "REVIEW must not select execution capability"
        );

    }

    if (
        review.selectedCapabilities.includes(
            "UPGRADE_GOVERNANCE"
        )
    ){

        throw new Error(
            "REVIEW must not select governance execution path"
        );

    }

    const blocked =
        selector.select({

            cycleId:
                "cycle-block",

            insight,

            governanceDecision:
                "BLOCK"

        });

    if (
        blocked.selectedCapabilities.includes(
            "UPGRADE_EXECUTION_BOUNDARY"
        )
    ){

        throw new Error(
            "BLOCK must not select execution capability"
        );

    }

    const allowed =
        selector.select({

            cycleId:
                "cycle-allow",

            insight,

            governanceDecision:
                "ALLOW"

        });

    if (
        !allowed.selectedCapabilities.includes(
            "UPGRADE_EXECUTION_BOUNDARY"
        )
    ){

        throw new Error(
            "ALLOW should expose execution capability"
        );

    }

    if (
        !allowed.selectedCapabilities.includes(
            "UPGRADE_VERIFICATION"
        )
    ){

        throw new Error(
            "ALLOW should expose verification capability"
        );

    }

    if (
        !allowed.selectedCapabilities.includes(
            "REALITY_FEEDBACK"
        )
    ){

        throw new Error(
            "ALLOW should expose reality feedback capability"
        );

    }

    if (
        !allowed.selectedCapabilities.includes(
            "CAPABILITY_GAP_DETECTION"
        )
    ){

        throw new Error(
            "Reasoning evidence should select gap detection"
        );

    }

    return
        "MysticOS Architect Adaptive Capability Selection PASS";

}
"@ | Out-File `
    "$root/tests/MysticOSArchitectAdaptiveCapabilitySelection.test.ts" `
    -Encoding utf8

Write-Host ""
Write-Host "[BUILD] TypeScript Validation"

npx tsc --noEmit

if ($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "[FAIL] MCK-OPERATION-ARCHITECT-007 TypeScript validation failed"
    exit $LASTEXITCODE

}

Write-Host ""
Write-Host "[PASS] MCK-OPERATION-ARCHITECT-007 Complete"
Write-Host ""