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
export interface StrategicAwarenessCouncilDecisionContext {

    reviewId:
        string;

    recommendation:
        "PROCEED"
        |
        "HOLD"
        |
        "REJECT";

    evidence:
        string[];

    confidence:
        number;

}
'@ | Set-Content `
"$root/StrategicAwarenessCouncilDecisionContext.ts" `
-Encoding UTF8



@'
export interface StrategicAwarenessCouncilDecisionResult {

    decisionId:
        string;

    decisionRecommendation:
        "ACCEPT"
        |
        "DEFER"
        |
        "DECLINE";

    requiresCouncilAuthority:
        boolean;

}
'@ | Set-Content `
"$root/StrategicAwarenessCouncilDecisionResult.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessCouncilDecisionContext
}
from "./StrategicAwarenessCouncilDecisionContext";


import type {
    StrategicAwarenessCouncilDecisionResult
}
from "./StrategicAwarenessCouncilDecisionResult";


export interface StrategicAwarenessCouncilDecisionIntelligenceContract {


    analyzeDecision(
        context:
            StrategicAwarenessCouncilDecisionContext
    ):
        StrategicAwarenessCouncilDecisionResult;


}
'@ | Set-Content `
"$root/StrategicAwarenessCouncilDecisionIntelligenceContract.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessCouncilDecisionIntelligenceContract
}
from "./StrategicAwarenessCouncilDecisionIntelligenceContract";


import type {
    StrategicAwarenessCouncilDecisionContext
}
from "./StrategicAwarenessCouncilDecisionContext";


import type {
    StrategicAwarenessCouncilDecisionResult
}
from "./StrategicAwarenessCouncilDecisionResult";


export class StrategicAwarenessCouncilDecisionIntelligenceAdapter
implements StrategicAwarenessCouncilDecisionIntelligenceContract {


    analyzeDecision(
        context:
            StrategicAwarenessCouncilDecisionContext
    ):
        StrategicAwarenessCouncilDecisionResult {


        const validEvidence =
            context.evidence.length > 0;


        const decisionRecommendation =


            context.recommendation === "PROCEED"
            &&
            context.confidence >= 0.8
            &&
            validEvidence


                ? "ACCEPT"

                :

                context.recommendation === "REJECT"

                    ? "DECLINE"

                    :

                    "DEFER";



        return {

            decisionId:
                "council-decision-intelligence-001",

            decisionRecommendation,

            requiresCouncilAuthority:
                true

        };

    }

}
'@ | Set-Content `
"$root/StrategicAwarenessCouncilDecisionIntelligenceAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessCouncilDecisionIntelligenceAdapter
}
from "../StrategicAwarenessCouncilDecisionIntelligenceAdapter";


describe(
    "MCK-126.19 Council Decision Intelligence",
    () => {


        it(
            "should provide decision intelligence without bypassing council authority",
            () => {


                const adapter =
                    new StrategicAwarenessCouncilDecisionIntelligenceAdapter();



                const result =
                    adapter.analyzeDecision({

                        reviewId:
                            "review-001",

                        recommendation:
                            "PROCEED",

                        evidence:
                            [
                                "governance-review-evidence"
                            ],

                        confidence:
                            0.9

                    });



                expect(
                    result.decisionRecommendation
                )
                .toBe(
                    "ACCEPT"
                );


                expect(
                    result.requiresCouncilAuthority
                )
                .toBe(true);


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/StrategicAwarenessCouncilDecisionIntelligence.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-126.19 COUNCIL DECISION INTELLIGENCE CREATED"
Write-Host "======================================================"