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
export interface StrategicAwarenessEvolutionReviewContext {

    candidateId:
        string;

    evidence:
        string[];

    governanceStatus:
        "APPROVED" | "REVIEW";

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionReviewContext.ts" `
-Encoding UTF8



@'
export interface StrategicAwarenessEvolutionReviewResult {

    reviewId:
        string;

    reviewStatus:
        "VALID" | "REJECTED";

    authorizationRequired:
        boolean;

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionReviewResult.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessEvolutionReviewContext
}
from "./StrategicAwarenessEvolutionReviewContext";


import type {
    StrategicAwarenessEvolutionReviewResult
}
from "./StrategicAwarenessEvolutionReviewResult";


export interface StrategicAwarenessEvolutionReviewGateContract {


    review(
        context:
            StrategicAwarenessEvolutionReviewContext
    ):
        StrategicAwarenessEvolutionReviewResult;


}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionReviewGateContract.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessEvolutionReviewGateContract
}
from "./StrategicAwarenessEvolutionReviewGateContract";


import type {
    StrategicAwarenessEvolutionReviewContext
}
from "./StrategicAwarenessEvolutionReviewContext";


import type {
    StrategicAwarenessEvolutionReviewResult
}
from "./StrategicAwarenessEvolutionReviewResult";


export class StrategicAwarenessEvolutionReviewGateAdapter
implements StrategicAwarenessEvolutionReviewGateContract {


    review(
        context:
            StrategicAwarenessEvolutionReviewContext
    ):
        StrategicAwarenessEvolutionReviewResult {


        const valid =
            context.candidateId.length > 0
            &&
            context.evidence.length > 0
            &&
            context.governanceStatus === "APPROVED";


        return {

            reviewId:
                "evolution-review-001",

            reviewStatus:
                valid
                    ? "VALID"
                    : "REJECTED",

            authorizationRequired:
                true

        };

    }

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionReviewGateAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessEvolutionReviewGateAdapter
}
from "../StrategicAwarenessEvolutionReviewGateAdapter";


describe(
    "MCK-126.13 Strategic Awareness Evolution Review Gate",
    () => {


        it(
            "should validate candidate without activating evolution",
            () => {


                const adapter =
                    new StrategicAwarenessEvolutionReviewGateAdapter();


                const result =
                    adapter.review({

                        candidateId:
                            "constitutional-evolution-candidate-001",

                        evidence:
                            [
                                "governance-evidence"
                            ],

                        governanceStatus:
                            "APPROVED"

                    });


                expect(
                    result.reviewStatus
                )
                .toBe(
                    "VALID"
                );


                expect(
                    result.authorizationRequired
                )
                .toBe(true);


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/StrategicAwarenessEvolutionReviewGate.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-126.13 EVOLUTION REVIEW GATE CREATED"
Write-Host "======================================================"