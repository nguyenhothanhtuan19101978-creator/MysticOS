$ErrorActionPreference = "Stop"

$root = "src/core/world/constitution/strategic-awareness"
$testRoot = "$root/tests"

New-Item `
    $root `
    -ItemType Directory `
    -Force | Out-Null

New-Item `
    $testRoot `
    -ItemType Directory `
    -Force | Out-Null


@'
export interface StrategicAwarenessGovernanceReviewContext {

    proposalId:
        string;

    evidence:
        string[];

    confidence:
        number;

    riskLevel:
        "LOW" | "MEDIUM" | "HIGH";

}
'@ | Set-Content `
"$root/StrategicAwarenessGovernanceReviewContext.ts" `
-Encoding UTF8



@'
export interface StrategicAwarenessGovernanceReviewResult {

    reviewId:
        string;

    recommendation:
        "PROCEED"
        |
        "HOLD"
        |
        "REJECT";

    requiresCouncilDecision:
        boolean;

}
'@ | Set-Content `
"$root/StrategicAwarenessGovernanceReviewResult.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessGovernanceReviewContext
}
from "./StrategicAwarenessGovernanceReviewContext";


import type {
    StrategicAwarenessGovernanceReviewResult
}
from "./StrategicAwarenessGovernanceReviewResult";


export interface StrategicAwarenessGovernanceReviewIntelligenceContract {


    analyzeReview(
        context:
            StrategicAwarenessGovernanceReviewContext
    ):
        StrategicAwarenessGovernanceReviewResult;


}
'@ | Set-Content `
"$root/StrategicAwarenessGovernanceReviewIntelligenceContract.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessGovernanceReviewIntelligenceContract
}
from "./StrategicAwarenessGovernanceReviewIntelligenceContract";


import type {
    StrategicAwarenessGovernanceReviewContext
}
from "./StrategicAwarenessGovernanceReviewContext";


import type {
    StrategicAwarenessGovernanceReviewResult
}
from "./StrategicAwarenessGovernanceReviewResult";


export class StrategicAwarenessGovernanceReviewIntelligenceAdapter
implements StrategicAwarenessGovernanceReviewIntelligenceContract {


    analyzeReview(
        context:
            StrategicAwarenessGovernanceReviewContext
    ):
        StrategicAwarenessGovernanceReviewResult {


        const evidenceValid =
            context.evidence.length > 0;


        const recommendation =

            context.confidence >= 0.8
            &&
            evidenceValid
            &&
            context.riskLevel !== "HIGH"

                ? "PROCEED"
                : "HOLD";



        return {

            reviewId:
                "governance-review-001",

            recommendation,

            requiresCouncilDecision:
                true

        };

    }

}
'@ | Set-Content `
"$root/StrategicAwarenessGovernanceReviewIntelligenceAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessGovernanceReviewIntelligenceAdapter
}
from "../StrategicAwarenessGovernanceReviewIntelligenceAdapter";


describe(
    "MCK-126.18 Governance Review Intelligence",
    () => {


        it(
            "should generate review intelligence without bypassing council",
            () => {


                const adapter =
                    new StrategicAwarenessGovernanceReviewIntelligenceAdapter();



                const result =
                    adapter.analyzeReview({

                        proposalId:
                            "proposal-001",

                        evidence:
                            [
                                "execution-evidence"
                            ],

                        confidence:
                            0.9,

                        riskLevel:
                            "LOW"

                    });



                expect(
                    result.recommendation
                )
                .toBe(
                    "PROCEED"
                );


                expect(
                    result.requiresCouncilDecision
                )
                .toBe(true);


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/StrategicAwarenessGovernanceReviewIntelligence.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-126.18 GOVERNANCE REVIEW INTELLIGENCE CREATED"
Write-Host "======================================================"