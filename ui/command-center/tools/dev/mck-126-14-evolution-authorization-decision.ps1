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
export interface StrategicAwarenessEvolutionAuthorizationContext {

    reviewId:
        string;

    reviewStatus:
        "VALID" | "REJECTED";

    governanceEvidence:
        string[];

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionAuthorizationContext.ts" `
-Encoding UTF8



@'
export interface StrategicAwarenessEvolutionAuthorizationDecision {

    decisionId:
        string;

    status:
        "AUTHORIZED" | "DENIED";

    requiresActivation:
        boolean;

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionAuthorizationDecision.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessEvolutionAuthorizationContext
}
from "./StrategicAwarenessEvolutionAuthorizationContext";


import type {
    StrategicAwarenessEvolutionAuthorizationDecision
}
from "./StrategicAwarenessEvolutionAuthorizationDecision";


export interface StrategicAwarenessEvolutionAuthorizationContract {


    authorize(
        context:
            StrategicAwarenessEvolutionAuthorizationContext
    ):
        StrategicAwarenessEvolutionAuthorizationDecision;


}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionAuthorizationContract.ts" `
-Encoding UTF8



@'
import type {
    StrategicAwarenessEvolutionAuthorizationContract
}
from "./StrategicAwarenessEvolutionAuthorizationContract";


import type {
    StrategicAwarenessEvolutionAuthorizationContext
}
from "./StrategicAwarenessEvolutionAuthorizationContext";


import type {
    StrategicAwarenessEvolutionAuthorizationDecision
}
from "./StrategicAwarenessEvolutionAuthorizationDecision";


export class StrategicAwarenessEvolutionAuthorizationAdapter
implements StrategicAwarenessEvolutionAuthorizationContract {


    authorize(
        context:
            StrategicAwarenessEvolutionAuthorizationContext
    ):
        StrategicAwarenessEvolutionAuthorizationDecision {


        const authorized =

            context.reviewStatus === "VALID"
            &&
            context.governanceEvidence.length > 0;



        return {

            decisionId:
                "evolution-authorization-001",

            status:
                authorized
                    ? "AUTHORIZED"
                    : "DENIED",

            requiresActivation:
                true

        };

    }

}
'@ | Set-Content `
"$root/StrategicAwarenessEvolutionAuthorizationAdapter.ts" `
-Encoding UTF8



@'
import { describe, expect, it } from "vitest";


import {
    StrategicAwarenessEvolutionAuthorizationAdapter
}
from "../StrategicAwarenessEvolutionAuthorizationAdapter";


describe(
    "MCK-126.14 Strategic Awareness Evolution Authorization Decision",
    () => {


        it(
            "should authorize evolution without activating it",
            () => {


                const adapter =
                    new StrategicAwarenessEvolutionAuthorizationAdapter();



                const result =
                    adapter.authorize({

                        reviewId:
                            "evolution-review-001",

                        reviewStatus:
                            "VALID",

                        governanceEvidence:
                            [
                                "review-evidence"
                            ]

                    });



                expect(
                    result.status
                )
                .toBe(
                    "AUTHORIZED"
                );


                expect(
                    result.requiresActivation
                )
                .toBe(true);


            }
        );


    }
);
'@ | Set-Content `
"$testRoot/StrategicAwarenessEvolutionAuthorizationDecision.test.ts" `
-Encoding UTF8



Write-Host ""
Write-Host "======================================================"
Write-Host "MCK-126.14 EVOLUTION AUTHORIZATION DECISION CREATED"
Write-Host "======================================================"